import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Planta } from './entities/planta.entity.js';
import { Categoria } from '../categorias/entities/categoria.entity.js';
import { GuiaCuidado } from '../cuidados/entities/guia-cuidado.entity.js';
import { Inventario } from '../inventario/entities/inventario.entity.js';
import { PlantasService } from './plantas.service.js';
import { PlantasController } from './plantas.controller.js';
@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([Planta, Categoria, GuiaCuidado, Inventario]),
  ],
  controllers: [PlantasController],
  providers: [PlantasService],
  exports: [PlantasService],
})
export class PlantasModule {}
