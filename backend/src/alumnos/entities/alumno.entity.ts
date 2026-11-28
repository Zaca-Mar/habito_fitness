import { Column, Entity, Index } from 'typeorm';
import { BaseEntidad } from '../../common/entities/base.entity';

@Entity('alumnos')
export class Alumno extends BaseEntidad {
  @Index() @Column({ type: 'varchar', length: 15, nullable: true }) dni: string | null; // ya no se usa
  @Column({ type: 'varchar', length: 80 }) nombre: string;
  @Column({ type: 'varchar', length: 80 }) apellido: string;
  @Column({ type: 'varchar', length: 30, nullable: true }) telefono: string | null;
  @Column({ type: 'date', nullable: true }) fechaIngreso: string | null;
  @Column({ type: 'tinyint', unsigned: true, nullable: true }) edad: number | null;
  @Column({ type: 'boolean', default: true }) activo: boolean;
}
