import { Column, Entity, Index, JoinColumn, ManyToOne, Relation } from 'typeorm';
import { BaseEntidad } from '../../common/entities/base.entity';
import { MedioPago, TipoMovimiento } from '../../common/enums';
import { decimal } from '../../common/transformers/decimal.transformer';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('movimientos')
export class Movimiento extends BaseEntidad {
  @Column({ type: 'enum', enum: TipoMovimiento }) tipo: TipoMovimiento;
  @Column({ type: 'decimal', precision: 12, scale: 2, transformer: decimal }) monto: number;
  @Column({ type: 'enum', enum: MedioPago }) medioPago: MedioPago;
  @Column({ length: 60 }) categoria: string;
  @Column({ type: 'varchar', length: 255, nullable: true }) descripcion: string | null;
  @Index() @Column({ type: 'datetime' }) fecha: Date;
  @Column({ type: 'int', nullable: true }) cuotaId: number | null;
  @Column() usuarioId: number;
  @ManyToOne(() => Usuario) @JoinColumn({ name: 'usuarioId' }) usuario: Relation<Usuario>;
}
