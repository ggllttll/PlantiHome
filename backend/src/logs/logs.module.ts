import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { LogsController } from './logs.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [LogsController],
})
export class LogsModule {}
