import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { Rol } from '../common/enums';
import { ActualizarUsuarioDto, CrearUsuarioDto } from './dto/usuario.dto';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuariosService {
  constructor(@InjectRepository(Usuario) private readonly repo: Repository<Usuario>, private readonly auditoria: AuditoriaService) {}

  listar() { return this.repo.find({ order: { id: 'ASC' } }); }

  buscarPorId(id: number) { return this.repo.findOneBy({ id }); }

  /** Único lugar donde se lee el hash de la contraseña (para el login). */
  buscarActivoConClave(email: string) {
    return this.repo.createQueryBuilder('u').addSelect('u.passwordHash').where('u.email = :email AND u.activo = 1', { email }).getOne();
  }

  async crear(dto: CrearUsuarioDto, actorId?: number) {
    if (await this.repo.findOneBy({ email: dto.email })) throw new ConflictException('Ese email ya existe');
    const u = await this.repo.save(this.repo.create({ nombre: dto.nombre, email: dto.email, rol: dto.rol ?? Rol.STAFF, passwordHash: await bcrypt.hash(dto.password, 12) }));
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'crear', entidad: 'usuario', entidadId: u.id, detalle: { email: u.email, rol: u.rol } });
    return { id: u.id };
  }

  async actualizar(id: number, dto: ActualizarUsuarioDto, actorId: number) {
    if (id === actorId && dto.activo === false) throw new BadRequestException('No podés desactivarte a vos mismo');
    const u = await this.buscarPorId(id);
    if (!u) throw new NotFoundException('Usuario no encontrado');
    if (dto.nombre !== undefined) u.nombre = dto.nombre;
    if (dto.activo !== undefined) u.activo = dto.activo;
    if (dto.password) u.passwordHash = await bcrypt.hash(dto.password, 12);
    await this.repo.save(u);
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'editar', entidad: 'usuario', entidadId: id, detalle: { ...dto, password: dto.password ? '***' : undefined } });
    return { ok: true };
  }
}
