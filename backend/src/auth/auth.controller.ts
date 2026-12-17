import {  Body,  Controller,  Headers,  Ip,  Post,  Req,  UseGuards,} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RegistroDto } from './dto/registro.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RecuperarDto } from './dto/recuperar.dto.js';
import { ResetDto } from './dto/reset.dto.js';
@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}
  @Post('registro') registro(@Body() dto: RegistroDto) {
    return this.service.registrar(dto);
  }
  @Post('login') login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Headers('user-agent') browser: string,
  ) {
    return this.service.login(dto, { ip, browser: browser || 'Desconocido' });
  }
  @Post('logout') @UseGuards(AuthGuard) @ApiBearerAuth() logout(
    @Req() req: any,
    @Ip() ip: string,
    @Headers('user-agent') browser: string,
  ) {
    return this.service.logout(Number(req.user.sub), {
      ip,
      browser: browser || 'Desconocido',
    });
  }
  @Post('recuperar') recuperar(@Body() dto: RecuperarDto) {
    return this.service.solicitarRecuperacion(dto.email);
  }
  @Post('restablecer') restablecer(@Body() dto: ResetDto) {
    return this.service.restablecer(dto.token, dto.password);
  }
}
