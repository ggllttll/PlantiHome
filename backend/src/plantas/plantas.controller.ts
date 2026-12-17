import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { PlantasService } from './plantas.service.js';
import { CreatePlantaDto } from './dto/create-planta.dto.js';
import { UpdatePlantaDto } from './dto/update-planta.dto.js';
@ApiTags('Plantas')
@Controller('plantas')
export class PlantasController {
  constructor(private service: PlantasService) {}
  @Get() listar(@Query('incluirInactivas') incluir?: string) {
    return this.service.listar(incluir === 'true');
  }
  @Get(':id') obtener(@Param('id', ParseIntPipe) id: number) {
    return this.service.obtener(id);
  }
  @Post() @UseGuards(AuthGuard, RolesGuard) @Roles('admin') crear(
    @Body() dto: CreatePlantaDto,
  ) {
    return this.service.crear(dto);
  }
  @Patch(':id') @UseGuards(AuthGuard, RolesGuard) @Roles('admin') actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePlantaDto,
  ) {
    return this.service.actualizar(id, dto);
  }
  @Delete(':id') @UseGuards(AuthGuard, RolesGuard) @Roles('admin') eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.eliminarLogico(id);
  }
}
