import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alumno } from '../alumnos/entities/alumno.entity';
import { ConfiguracionModule } from '../configuracion/configuracion.module';
import { MovimientosModule } from '../movimientos/movimientos.module';
import { CuotasController } from './cuotas.controller';
import { CuotasService } from './cuotas.service';
import { Cuota } from './entities/cuota.entity';

@Module({ imports: [TypeOrmModule.forFeature([Cuota, Alumno]), ConfiguracionModule, MovimientosModule], controllers: [CuotasController], providers: [CuotasService] })
export class CuotasModule {}
