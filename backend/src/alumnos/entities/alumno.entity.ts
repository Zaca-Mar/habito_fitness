import { Column, Entity, Index } from 'typeorm';
import { BaseEntidad } from '../../common/entities/base.entity';

@Entity('alumnos')
export class Alumno extends BaseEntidad {
  @Index() @Column({ length: 15 }) dni: string;
  @Column({ length: 80 }) nombre: string;
  @Column({ length: 80 }) apellido: string;
  @Column({ default: true }) activo: boolean;
}
