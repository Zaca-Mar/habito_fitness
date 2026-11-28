import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AlumnosModule } from './alumnos/alumnos.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { baseDeDatos } from './config/base-de-datos';
import { ConfiguracionModule } from './configuracion/configuracion.module';
import { CuotasModule } from './cuotas/cuotas.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { ReportesModule } from './reportes/reportes.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({ inject: [ConfigService], useFactory: baseDeDatos }),
    ScheduleModule.forRoot(),
    AuditoriaModule, ConfiguracionModule, UsuariosModule, AuthModule,
    AlumnosModule, MovimientosModule, CuotasModule, ReportesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard }, // 1º: autenticación
    { provide: APP_GUARD, useClass: RolesGuard },   // 2º: roles
  ],
})
export class AppModule {}
