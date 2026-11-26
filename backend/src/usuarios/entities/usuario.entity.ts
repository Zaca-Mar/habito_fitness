import { Column, Entity, Index } from 'typeorm';
import { BaseEntidad } from '../../common/entities/base.entity';
import { Rol } from '../../common/enums';

@Entity('usuarios')
export class Usuario extends BaseEntidad {
  @Column({ length: 100 }) nombre: string;
  @Index({ unique: true }) @Column({ length: 150 }) email: string;
  @Column({ select: false }) passwordHash: string;
  @Column({ type: 'enum', enum: Rol, default: Rol.STAFF }) rol: Rol;
  @Column({ default: true }) activo: boolean;
}
