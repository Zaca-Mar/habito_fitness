import { CreateDateColumn, DeleteDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/** Base de todas las entidades. `eliminadoEn` implementa el borrado lógico (softDelete). */
export abstract class BaseEntidad {
  @PrimaryGeneratedColumn() id: number;
  @CreateDateColumn() creadoEn: Date;
  @UpdateDateColumn() actualizadoEn: Date;
  @DeleteDateColumn() eliminadoEn: Date | null;
}
