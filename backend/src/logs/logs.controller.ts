import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { LogsService } from './logs.service.js';
import { FiltroLogAccesoDto } from './dto/filtro-log-acceso.dto.js';

@ApiTags('Logs de acceso')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
@Controller('logs')
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  listar(@Query() filtro: FiltroLogAccesoDto) {
    return this.logsService.findAll(filtro);
  }
}
