import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('auditoria')
export class Auditoria {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'int', nullable: true }) usuarioId: number | null;
  @Column({ length: 60 }) accion: string;
  @Column({ type: 'varchar', length: 30, nullable: true }) entidad: string | null;
  @Column({ type: 'int', nullable: true }) entidadId: number | null;
  @Column({ type: 'json', nullable: true }) detalle: unknown;
  @CreateDateColumn() creadoEn: Date;
}
