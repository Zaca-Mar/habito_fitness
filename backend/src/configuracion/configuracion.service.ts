import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { Configuracion } from './entities/configuracion.entity';

const CUOTA = 'cuota_monto';

@Injectable()
export class ConfiguracionService {
  constructor(@InjectRepository(Configuracion) private readonly repo: Repository<Configuracion>, private readonly auditoria: AuditoriaService) {}

  async cuotaMonto(): Promise<number> {
    const c = await this.repo.findOneBy({ clave: CUOTA });
    return c ? Number(c.valor) : 0;
  }

  async fijarCuotaMonto(monto: number, actorId: number) {
    await this.repo.save({ clave: CUOTA, valor: String(monto) });
    await this.auditoria.registrar({ usuarioId: actorId, accion: 'cambiar_cuota', entidad: 'configuracion', detalle: { monto } });
    return { cuotaMonto: monto };
  }
}
