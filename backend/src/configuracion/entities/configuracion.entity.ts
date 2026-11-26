import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('configuracion')
export class Configuracion {
  @PrimaryColumn({ length: 50 }) clave: string;
  @Column({ length: 255 }) valor: string;
}
