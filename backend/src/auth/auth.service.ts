import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { MoreThan, Repository } from 'typeorm';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import { RefreshToken } from './entities/refresh-token.entity';

export const REFRESH_DIAS = 7;
const sha = (t: string) => createHash('sha256').update(t).digest('hex');
// Hash falso: se compara igual cuando el email no existe, para no revelar qué emails están registrados
const HASH_FALSO = bcrypt.hashSync('contraseña-falsa', 12);

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly jwt: JwtService,
    private readonly auditoria: AuditoriaService,
    @InjectRepository(RefreshToken) private readonly tokens: Repository<RefreshToken>,
  ) {}

  async login(dto: LoginDto) {
    const u = await this.usuarios.buscarActivoConClave(dto.email);
    const ok = await bcrypt.compare(dto.password, u?.passwordHash ?? HASH_FALSO);
    if (!u || !ok) throw new UnauthorizedException('Email o contraseña incorrectos');
    await this.auditoria.registrar({ usuarioId: u.id, accion: 'login', entidad: 'usuario', entidadId: u.id });
    return this.emitir(u);
  }

  /** Rotación: cada refresh token sirve una sola vez. */
  async refrescar(tokenPlano?: string) {
    if (!tokenPlano) throw new UnauthorizedException('Sin sesión');
    const rt = await this.tokens.findOne({ where: { tokenHash: sha(tokenPlano), revocado: false, expiraEn: MoreThan(new Date()) }, relations: { usuario: true } });
    if (!rt || !rt.usuario.activo) throw new UnauthorizedException('Sesión vencida');
    await this.tokens.update(rt.id, { revocado: true });
    return this.emitir(rt.usuario);
  }

  async cerrarSesion(tokenPlano?: string) {
    if (tokenPlano) await this.tokens.update({ tokenHash: sha(tokenPlano) }, { revocado: true });
  }

  private async emitir(u: Usuario) {
    const refreshToken = randomBytes(48).toString('hex');
    await this.tokens.save(this.tokens.create({ tokenHash: sha(refreshToken), usuarioId: u.id, expiraEn: new Date(Date.now() + REFRESH_DIAS * 86400000) }));
    return {
      refreshToken,
      accessToken: this.jwt.sign({ rol: u.rol }, { subject: String(u.id) }),
      user: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol },
    };
  }
}
