import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auditoria } from './entities/auditoria.entity';

interface Registro { usuarioId?: number | null; accion: string; entidad?: string; entidadId?: number | null; detalle?: unknown }

@Injectable()
export class AuditoriaService {
  constructor(@InjectRepository(Auditoria) private readonly repo: Repository<Auditoria>) {}

  registrar(r: Registro) {
    return this.repo.save(this.repo.create({ usuarioId: r.usuarioId ?? null, accion: r.accion, entidad: r.entidad ?? null, entidadId: r.entidadId ?? null, detalle: r.detalle ?? null }));
  }
}
