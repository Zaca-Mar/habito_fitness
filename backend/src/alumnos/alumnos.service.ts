import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { ActualizarAlumnoDto, CrearAlumnoDto } from './dto/alumno.dto';
import { Alumno } from './entities/alumno.entity';

@Injectable()
export class AlumnosService {
  constructor(@InjectRepository(Alumno) private readonly repo: Repository<Alumno>, private readonly auditoria: AuditoriaService) {}

  listar(q = '', pagina = 1, limite = 50) {
    const busqueda = q.trim();
    return this.repo.find({
      where: [{ nombre: Like(`%${busqueda}%`) }, { apellido: Like(`%${busqueda}%`) }],
      order: { apellido: 'ASC', nombre: 'ASC' },
      take: limite,
      skip: (pagina - 1) * limite,
    });
  }

  async obtener(id: number) {
    const a = await this.repo.findOneBy({ id });
    if (!a) throw new NotFoundException('Alumno no encontrado');
    return a;
  }

  async crear(dto: CrearAlumnoDto, actorId: number) {
    const a = await this.repo.save(this.repo.create(dto));
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'crear', entidad: 'alumno', entidadId: a.id, detalle: dto });
    return a;
  }

  async actualizar(id: number, dto: ActualizarAlumnoDto, actorId: number) {
    const antes = { ...(await this.obtener(id)) };
    const despues = await this.repo.save({ ...antes, ...dto });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'editar', entidad: 'alumno', entidadId: id, detalle: { antes, despues: dto } });
    return despues;
  }

  /** Borrado lógico: el registro queda en la base marcado como eliminado. */
  async eliminar(id: number, actorId: number) {
    const antes = await this.obtener(id);
    await this.repo.softDelete(id);
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'eliminar', entidad: 'alumno', entidadId: id, detalle: antes });
    return { ok: true };
  }

}
