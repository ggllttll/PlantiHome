import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from './entities/categoria.entity.js';
@Injectable()
export class CategoriasService {
  constructor(
    @InjectRepository(Categoria) private repo: Repository<Categoria>,
  ) {}
  listar(incluirInactivas = false) {
    return this.repo.find({
      where: incluirInactivas ? {} : { activo: true },
      order: { nombre: 'ASC' },
    });
  }
  crear(dto: { nombre: string; descripcion?: string }) {
    return this.repo.save(this.repo.create(dto));
  }
  async actualizar(id: number, dto: Partial<Categoria>) {
    const c = await this.repo.findOneBy({ id });
    if (!c) throw new NotFoundException('Categoría no encontrada');
    Object.assign(c, dto);
    return this.repo.save(c);
  }
  async eliminar(id: number) {
    const c = await this.repo.findOneBy({ id });
    if (!c) throw new NotFoundException('Categoría no encontrada');
    c.activo = false;
    c.eliminadoEn = new Date();
    return this.repo.save(c);
  }
}
