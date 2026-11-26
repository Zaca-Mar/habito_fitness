import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alumno } from '../alumnos/entities/alumno.entity';
import { Cuota } from '../cuotas/entities/cuota.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({ imports: [TypeOrmModule.forFeature([Movimiento, Alumno, Cuota])], controllers: [ReportesController], providers: [ReportesService] })
export class ReportesModule {}
