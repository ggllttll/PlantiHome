import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Planta } from './entities/planta.entity.js';
import { Categoria } from '../categorias/entities/categoria.entity.js';
import { GuiaCuidado } from '../cuidados/entities/guia-cuidado.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
import { CreatePlantaDto } from './dto/create-planta.dto.js';
import { UpdatePlantaDto } from './dto/update-planta.dto.js';
@Injectable()
export class PlantasService {
  constructor(
    @InjectRepository(Planta) private repo: Repository<Planta>,
    @InjectRepository(Categoria) private categorias: Repository<Categoria>,
    @InjectRepository(GuiaCuidado) private guias: Repository<GuiaCuidado>,
    @InjectRepository(Inventario) private inventarios: Repository<Inventario>,
  ) {}
  private salida(p: Planta) {
    return {
      id: p.id,
      nombre: p.nombre,
      precio: Number(p.precio),
      imagen: p.imagen || '',
      descripcion: p.descripcion,
      categoria: p.categoria?.nombre || '',
      categoriaId: p.idCategoria,
      stock: p.inventario?.cantidadDisponible ?? 0,
      riego: p.guiaCuidado?.riego || '',
      iluminacion: p.guiaCuidado?.iluminacion || '',
      ubicacion: p.guiaCuidado?.ubicacion || '',
      frecuencia: p.guiaCuidado?.frecuencia || '',
      recomendaciones: p.guiaCuidado?.recomendaciones || '',
      activo: p.activo,
    };
  }
  async listar(incluirInactivas = false) {
    const rows = await this.repo.find({
      where: incluirInactivas ? {} : { activo: true },
      relations: { guiaCuidado: true, inventario: true },
      order: { id: 'DESC' },
    });
    return rows.map((p) => this.salida(p));
  }
  async obtener(id: number) {
    const p = await this.repo.findOne({
      where: { id },
      relations: { guiaCuidado: true, inventario: true },
    });
    if (!p) throw new NotFoundException('Planta no encontrada');
    return this.salida(p);
  }
  async crear(dto: CreatePlantaDto) {
    const c = await this.categorias.findOneBy({
      id: dto.categoriaId,
      activo: true,
    });
    if (!c) throw new NotFoundException('Categoría no encontrada');
    const p = await this.repo.save(
      this.repo.create({
        idCategoria: c.id,
        nombre: dto.nombre,
        precio: dto.precio,
        imagen: dto.imagen,
        descripcion: dto.descripcion,
        activo: true,
      }),
    );
    await this.inventarios.save(
      this.inventarios.create({
        idPlanta: p.id,
        cantidadDisponible: dto.stock,
        stockMinimo: 5,
      }),
    );
    await this.guias.save(
      this.guias.create({
        idPlanta: p.id,
        riego: dto.riego,
        iluminacion: dto.iluminacion,
        ubicacion: dto.ubicacion,
        frecuencia: dto.frecuencia,
        recomendaciones: dto.recomendaciones,
      }),
    );
    return this.obtener(p.id);
  }
  async actualizar(id: number, dto: UpdatePlantaDto) {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException('Planta no encontrada');
    if (dto.categoriaId) {
      const c = await this.categorias.findOneBy({ id: dto.categoriaId });
      if (!c) throw new NotFoundException('Categoría no encontrada');
      p.idCategoria = c.id;
    }
    Object.assign(p, {
      nombre: dto.nombre ?? p.nombre,
      precio: dto.precio ?? p.precio,
      imagen: dto.imagen ?? p.imagen,
      descripcion: dto.descripcion ?? p.descripcion,
      activo: dto.activo ?? p.activo,
    });
    await this.repo.save(p);
    let inv = await this.inventarios.findOneBy({ idPlanta: id });
    if (!inv)
      inv = this.inventarios.create({
        idPlanta: id,
        cantidadDisponible: 0,
        stockMinimo: 5,
      });
    if (dto.stock !== undefined) inv.cantidadDisponible = dto.stock;
    await this.inventarios.save(inv);
    let g = await this.guias.findOneBy({ idPlanta: id });
    if (!g) g = this.guias.create({ idPlanta: id });
    Object.assign(g, {
      riego: dto.riego ?? g.riego,
      iluminacion: dto.iluminacion ?? g.iluminacion,
      ubicacion: dto.ubicacion ?? g.ubicacion,
      frecuencia: dto.frecuencia ?? g.frecuencia,
      recomendaciones: dto.recomendaciones ?? g.recomendaciones,
    });
    await this.guias.save(g);
    return this.obtener(id);
  }
  async eliminarLogico(id: number) {
    const p = await this.repo.findOneBy({ id });
    if (!p) throw new NotFoundException('Planta no encontrada');
    p.activo = false;
    await this.repo.save(p);
    return this.obtener(id);
  }
}
