import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { PlantasModule } from './plantas/plantas.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';
import { PedidosModule } from './pedidos/pedidos.module.js';
import { ReportesModule } from './reportes/reportes.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { LogsModule } from './logs/logs.module.js';
import { ClientesModule } from './clientes/clientes.module.js';
import { CuidadosModule } from './cuidados/cuidados.module.js';
import { InventarioModule } from './inventario/inventario.module.js';
import { CarritoModule } from './carrito/carrito.module.js';
import { VentasModule } from './ventas/ventas.module.js';
import { RolesModule } from './roles/roles.module.js';
import { RecuperacionModule } from './recuperacion/recuperacion.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => {
        const databaseUrl = c.get<string>('DATABASE_URL');
        const synchronize = c.get<string>('DB_SYNC', 'false') === 'true';

        if (databaseUrl) {
          return {
            type: 'postgres' as const,
            url: databaseUrl,
            ssl: { rejectUnauthorized: false },
            autoLoadEntities: true,
            synchronize,
          };
        }

        return {
          type: 'postgres' as const,
          host: c.get<string>('DB_HOST', 'localhost'),
          port: Number(c.get<string>('DB_PORT', '5432')),
          username: c.get<string>('DB_USER', 'postgres'),
          password: c.get<string>('DB_PASSWORD', '123456'),
          database: c.get<string>('DB_NAME', 'plantihome'),
          autoLoadEntities: true,
          synchronize,
        };
      },
    }),
    AuthModule,
    RolesModule,
    PlantasModule,
    CategoriasModule,
    PedidosModule,
    ReportesModule,
    DashboardModule,
    UsuariosModule,
    LogsModule,
    ClientesModule,
    CuidadosModule,
    InventarioModule,
    CarritoModule,
    VentasModule,
    RecuperacionModule,
  ],
})
export class AppModule {}
