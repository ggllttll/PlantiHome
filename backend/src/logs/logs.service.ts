import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { AccessLog } from './entities/access-log.entity.js';
import { FiltroLogAccesoDto } from './dto/filtro-log-acceso.dto.js';
import { detectarNavegador, limpiarIp } from './utils/acceso.utils.js';

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(AccessLog)
    private readonly logsRepository: Repository<AccessLog>,
  ) {}

  async registrar(idUsuario: number | null, evento: string, ip?: string, userAgent?: string) {
    const log = this.logsRepository.create({
      idUsuario,
      evento,
      ip: limpiarIp(ip),
      navegador: detectarNavegador(userAgent),
      userAgent: userAgent ?? null,
    });
    return this.logsRepository.save(log);
  }

  async findAll(filtro: FiltroLogAccesoDto = {}) {
    const where: FindOptionsWhere<AccessLog> = {};
    if (filtro.idUsuario) where.idUsuario = filtro.idUsuario;
    if (filtro.evento) where.evento = In([filtro.evento, filtro.evento.toLowerCase()]);

    if (filtro.desde && filtro.hasta) {
      where.fechaHora = Between(new Date(filtro.desde), new Date(filtro.hasta));
    } else if (filtro.desde) {
      where.fechaHora = MoreThanOrEqual(new Date(filtro.desde));
    } else if (filtro.hasta) {
      where.fechaHora = LessThanOrEqual(new Date(filtro.hasta));
    }

    return this.logsRepository.find({
      where,
      relations: { usuario: true },
      order: { fechaHora: 'DESC' },
      take: 200,
    });
  }
}
