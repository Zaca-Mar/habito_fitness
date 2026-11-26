import { Column, Entity, Index, JoinColumn, ManyToOne, Relation } from 'typeorm';
import { Alumno } from '../../alumnos/entities/alumno.entity';
import { BaseEntidad } from '../../common/entities/base.entity';
import { EstadoCuota } from '../../common/enums';
import { decimal } from '../../common/transformers/decimal.transformer';

@Entity('cuotas')
@Index(['alumnoId', 'periodo'])
export class Cuota extends BaseEntidad {
  @Column() alumnoId: number;
  @ManyToOne(() => Alumno) @JoinColumn({ name: 'alumnoId' }) alumno: Relation<Alumno>;
  /** Mes al que corresponde, formato AAAA-MM. */
  @Column({ length: 7 }) periodo: string;
  /** Monto congelado al generarse: cambiar el precio no altera cuotas anteriores. */
  @Column({ type: 'decimal', precision: 12, scale: 2, transformer: decimal }) monto: number;
  @Column({ type: 'enum', enum: EstadoCuota, default: EstadoCuota.PENDIENTE }) estado: EstadoCuota;
  @Column({ type: 'datetime', nullable: true }) fechaPago: Date | null;
}
