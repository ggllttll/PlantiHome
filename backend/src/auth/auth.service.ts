import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'crypto';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { LogsService } from '../logs/logs.service.js';
import { Rol } from '../roles/entities/rol.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { RecuperacionContrasena } from '../recuperacion/entities/recuperacion.entity.js';
type Captcha = { respuesta: string; expira: number };
@Injectable()
export class AuthService {
  private captchas = new Map<string, Captcha>();
  constructor(
    @InjectRepository(Usuario) private users: Repository<Usuario>,
    private logs: LogsService,
    @InjectRepository(Rol) private roles: Repository<Rol>,
    @InjectRepository(Cliente) private clientes: Repository<Cliente>,
    @InjectRepository(RecuperacionContrasena)
    private recuperaciones: Repository<RecuperacionContrasena>,
    private jwt: JwtService,
  ) {}
  crearCaptcha() {
    for (const [id, captcha] of this.captchas)
      if (captcha.expira < Date.now()) this.captchas.delete(id);
    const caracteres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const respuesta = Array.from(
      { length: 5 },
      () => caracteres[Math.floor(Math.random() * caracteres.length)],
    ).join('');
    const id = randomBytes(16).toString('hex');
    this.captchas.set(id, { respuesta, expira: Date.now() + 300000 });
    const colores = ['#14532d', '#166534', '#064e3b', '#365314', '#1e3a8a'];
    const textos = respuesta
      .split('')
      .map(
        (letra, i) =>
          `<text x="${25 + i * 34}" y="${38 + (i % 2 ? 5 : -3)}" transform="rotate(${(i % 2 ? 1 : -1) * (8 + (i % 3) * 5)} ${25 + i * 34} 32)" fill="${colores[i % colores.length]}" font-size="27" font-family="Georgia,serif" font-weight="bold">${letra}</text>`,
      )
      .join('');
    const lineas = Array.from(
      { length: 7 },
      (_, i) =>
        `<path d="M${i * 27} ${8 + ((i * 13) % 48)} Q${45 + i * 9} ${55 - ((i * 7) % 35)} ${210 - i * 11} ${12 + ((i * 9) % 42)}" stroke="${colores[i % colores.length]}" stroke-opacity=".35" stroke-width="${i % 2 ? 2 : 1}" fill="none"/>`,
    ).join('');
    const puntos = Array.from(
      { length: 38 },
      (_, i) =>
        `<circle cx="${(i * 47) % 210}" cy="${(i * 19) % 60}" r="1.2" fill="#64748b" opacity=".45"/>`,
    ).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="64" viewBox="0 0 210 64"><defs><linearGradient id="f" x2="1" y2="1"><stop stop-color="#ecfccb"/><stop offset=".5" stop-color="#d1fae5"/><stop offset="1" stop-color="#dcfce7"/></linearGradient><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 0.2 0 0 0 0 0.4 0 0 0 0 0.2 0 0 0 .08 0"/></filter></defs><rect width="210" height="64" rx="9" fill="url(#f)"/><rect width="210" height="64" rx="9" filter="url(#n)" opacity=".22"/>${lineas}${puntos}${textos}</svg>`;
    return {
      captchaId: id,
      imagen: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    };
  }
  passwordStrength(p: string) {
    let n = 0;
    if (p.length >= 8) n++;
    if (/[A-Z]/.test(p)) n++;
    if (/[a-z]/.test(p)) n++;
    if (/[0-9]/.test(p)) n++;
    if (/[^A-Za-z0-9]/.test(p)) n++;
    return n >= 4 ? 'Fuerte' : n >= 3 ? 'Intermedia' : 'Débil';
  }
  async registrar(dto: {
    nombre: string;
    apellidos: string;
    username: string;
    correo?: string;
    email?: string;
    password: string;
    telefono?: string;
    direccion?: string;
  }) {
    const correo = (dto.correo || dto.email || '').toLowerCase();
    if (!correo) throw new BadRequestException('Correo requerido');
    if (await this.users.findOneBy({ correo }))
      throw new BadRequestException('El correo ya está registrado');
    if (await this.users.findOneBy({ username: dto.username }))
      throw new BadRequestException('El nombre de usuario ya está registrado');
    const strength = this.passwordStrength(dto.password);
    if (strength === 'Débil')
      throw new BadRequestException(
        'La contraseña debe ser intermedia o fuerte',
      );
    let rol = await this.roles.findOneBy({ nombre: 'cliente' });
    if (!rol) {
      rol = await this.roles.save(
        this.roles.create({
          nombre: 'cliente',
          descripcion: 'Cliente del sistema',
        }),
      );
    }
    const u = await this.users.save(
      this.users.create({
        nombre: dto.nombre,
        apellidos: dto.apellidos,
        username: dto.username,
        correo,
        passwordHash: await bcrypt.hash(dto.password, 12),
        idRol: rol.id,
      }),
    );
    await this.clientes.save(
      this.clientes.create({
        idUsuario: u.id,
        telefono: dto.telefono || null,
        direccion: dto.direccion || null,
      }),
    );
    return {
      id: u.id,
      nombre: u.nombre,
      email: u.correo,
      rol: rol.nombre,
      fortaleza: strength,
    };
  }
  async login(
    dto: {
      email: string;
      password: string;
      captchaId: string;
      captchaRespuesta: string;
    },
    meta: { ip: string; browser: string },
  ) {
    const cap = this.captchas.get(dto.captchaId);
    this.captchas.delete(dto.captchaId);
    if (
      !cap ||
      cap.expira < Date.now() ||
      cap.respuesta !==
        String(dto.captchaRespuesta || '')
          .trim()
          .toUpperCase()
    )
      throw new UnauthorizedException('CAPTCHA incorrecto o vencido');
    const u = await this.users
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.rol', 'rol')
      .leftJoinAndSelect('u.cliente', 'cliente')
      .addSelect('u.passwordHash')
      .where('u.correo=:correo', { correo: dto.email.toLowerCase() })
      .getOne();
    if (!u || !u.activo)
      throw new UnauthorizedException('Credenciales incorrectas');
    if (u.bloqueadoHasta && u.bloqueadoHasta.getTime() > Date.now())
      throw new HttpException(
        'Cuenta bloqueada temporalmente',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    if (!(await bcrypt.compare(dto.password, u.passwordHash))) {
      u.intentosFallidos++;
      if (u.intentosFallidos >= 3) {
        u.intentosFallidos = 0;
        u.bloqueadoHasta = new Date(Date.now() + 15 * 60 * 1000);
      }
      await this.users.save(u);
      await this.log(u.id, meta, 'INTENTO_FALLIDO');
      throw new UnauthorizedException(`Correo o contraseña incorrectos. Tiene ${3-u.intentosFallidos} intento(s) mas`);
    }
    u.intentosFallidos = 0;
    u.bloqueadoHasta = null;
    await this.users.save(u);
    const token = await this.jwt.signAsync({
      sub: u.id,
      email: u.correo,
      rol: u.rol.nombre,
      clienteId: u.cliente?.id,
    });
    await this.log(u.id, meta, 'INGRESO');
    return {
      access_token: token,
      usuario: {
        id: u.id,
        nombre: u.nombre,
        apellidos: u.apellidos,
        username: u.username,
        email: u.correo,
        rol: u.rol.nombre,
        clienteId: u.cliente?.id,
        telefono: u.cliente?.telefono || '',
      },
    };
  }
  async logout(userId: number, meta: { ip: string; browser: string }) {
    await this.log(userId, meta, 'SALIDA');
    return { mensaje: 'Salida registrada' };
  }
  private log(
    idUsuario: number,
    meta: { ip: string; browser: string },
    evento: string,
  ) {
    return this.logs.registrar(idUsuario, evento, meta.ip, meta.browser);
  }
  async solicitarRecuperacion(email: string) {
    const u = await this.users.findOneBy({ correo: email.toLowerCase() });
    if (u) {
      const raw = randomBytes(24).toString('hex');
      const r = this.recuperaciones.create({
        idUsuario: u.id,
        tokenHash: createHash('sha256').update(raw).digest('hex'),
        fechaExpiracion: new Date(Date.now() + 20 * 60 * 1000),
      });
      await this.recuperaciones.save(r);
      const enviado = await this.enviarCorreoRecuperacion(email, raw);
      if (!enviado && process.env.NODE_ENV !== 'production') {
        console.log(`[PlantiHome DEV] Token recuperación para ${email}: ${raw}`);
      }
    }
    const correoConfigurado = Boolean(
      process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL,
    );
    return {
      mensaje: correoConfigurado
        ? 'Si el correo está registrado y el servicio de correo está configurado correctamente, recibirás el token en tu bandeja de entrada.'
        : 'Si el correo está registrado, se generó un token',
    };
  }
  private async enviarCorreoRecuperacion(email: string, token: string): Promise<boolean> {
    const apiKey = process.env.BREVO_API_KEY;
    const remitente = process.env.BREVO_SENDER_EMAIL;
    if (!apiKey || !remitente) return false;

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    try {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'PlantiHome', email: remitente },
        to: [{ email }],
        subject: 'Recuperación de contraseña - PlantiHome',
        htmlContent: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#183329">
            <h2 style="color:#087443">Recupera tu cuenta de PlantiHome</h2>
            <p>Recibimos una solicitud para restablecer tu contraseña.</p>
            <p>Introduce este token en la ventana de recuperación de PlantiHome:</p>
            <p style="padding:14px;background:#eef8f0;border-radius:8px;font-size:18px;font-weight:bold;letter-spacing:2px;word-break:break-all">${token}</p>
            <p>El token es de un solo uso y vence en 20 minutos.</p>
            <p><a href="${frontendUrl}" style="color:#087443">Volver a PlantiHome</a></p>
            <p>Si no solicitaste este cambio, ignora este mensaje.</p>
          </div>`,
      }),
    });
      if (!response.ok) {
        const detalle = await response.text();
        console.error('[PlantiHome] No se pudo enviar el correo de recuperación:', detalle);
        return false;
      }
      return true;
    } catch (error) {
      console.error('[PlantiHome] Error al conectar con el servicio de correo:', error);
      return false;
    }
  }

  async restablecer(token: string, password: string) {
    if (this.passwordStrength(password) === 'Débil')
      throw new BadRequestException(
        'La contraseña debe ser intermedia o fuerte',
      );
    const hash = createHash('sha256').update(token).digest('hex');
    const r = await this.recuperaciones.findOne({
      where: { tokenHash: hash, utilizado: false },
      order: { id: 'DESC' },
    });
    if (!r || r.fechaExpiracion.getTime() < Date.now())
      throw new BadRequestException('Token inválido o vencido');
    const u = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.id=:id', { id: r.idUsuario })
      .getOne();
    if (!u) throw new BadRequestException('Usuario no encontrado');
    u.passwordHash = await bcrypt.hash(password, 12);
    await this.users.save(u);
    r.utilizado = true;
    await this.recuperaciones.save(r);
    return { mensaje: 'Contraseña actualizada' };
  }
}
