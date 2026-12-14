import { Controller, Get } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ApiTags } from '@nestjs/swagger';
import { Repository } from 'typeorm';
import { GuiaCuidado } from './entities/guia-cuidado.entity.js';
@ApiTags('Guía de cuidados')
@Controller('cuidados')
export class CuidadosController {
  constructor(
    @InjectRepository(GuiaCuidado) private repo: Repository<GuiaCuidado>,
  ) {}
  @Get() listar() {
    return this.repo.find({
      relations: { planta: true },
      order: { id: 'DESC' },
    });
  }
}
