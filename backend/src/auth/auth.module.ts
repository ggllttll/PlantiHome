import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { AccessLog } from '../logs/entities/access-log.entity.js';
import { LogsService } from '../logs/logs.service.js';
import { Rol } from '../roles/entities/rol.entity.js';
import { Cliente } from '../clientes/entities/cliente.entity.js';
import { RecuperacionContrasena } from '../recuperacion/entities/recuperacion.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '../common/auth.guard.js';
import { RolesGuard } from '../common/roles.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, AccessLog, Rol, Cliente, RecuperacionContrasena]),
    JwtModule.registerAsync({
      global: true, // <-- Agrega esta línea
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        secret: c.get('JWT_SECRET') || 'CAMBIAR_ESTA_CLAVE',
        signOptions: { expiresIn: '8h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, RolesGuard, LogsService],
  exports: [JwtModule, AuthGuard, RolesGuard, LogsService],
})
export class AuthModule {}

/*import { Module } from '@nestjs/common'; 
import { JwtModule } from '@nestjs/jwt'; import { ConfigModule, ConfigService } from '@nestjs/config'; import { TypeOrmModule } from '@nestjs/typeorm'; import { Usuario } from '../usuarios/entities/usuario.entity.js'; import { AccessLog } from '../logs/entities/access-log.entity.js';
import { LogsService } from '../logs/logs.service.js'; import { Rol } from '../roles/entities/rol.entity.js'; import { Cliente } from '../clientes/entities/cliente.entity.js'; import { RecuperacionContrasena } from '../recuperacion/entities/recuperacion.entity.js'; import { AuthController } from './auth.controller.js'; import { AuthService } from './auth.service.js'; import { AuthGuard } from '../common/auth.guard.js'; import { RolesGuard } from '../common/roles.guard.js'; @Module({imports:[TypeOrmModule.forFeature([Usuario,AccessLog,Rol,Cliente,RecuperacionContrasena]),JwtModule.registerAsync({imports:[ConfigModule],inject:[ConfigService],useFactory:(c:ConfigService)=>({secret:c.get('JWT_SECRET')||'CAMBIAR_ESTA_CLAVE',signOptions:{expiresIn:'8h'}})})],controllers:[AuthController],providers:[AuthService,AuthGuard,RolesGuard],exports:[JwtModule,AuthGuard,RolesGuard]}) export class AuthModule {}
*/