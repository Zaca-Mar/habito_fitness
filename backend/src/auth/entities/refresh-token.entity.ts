import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Relation } from 'typeorm';
import { Usuario } from '../../usuarios/entities/usuario.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn() id: number;
  @Index({ unique: true }) @Column({ length: 64 }) tokenHash: string;
  @Column() usuarioId: number;
  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'usuarioId' }) usuario: Relation<Usuario>;
  @Column({ type: 'datetime' }) expiraEn: Date;
  @Column({ default: false }) revocado: boolean;
  @CreateDateColumn() creadoEn: Date;
}
