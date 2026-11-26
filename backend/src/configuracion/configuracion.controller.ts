import { Body, Controller, Get, Put } from '@nestjs/common';
import { Roles, UsuarioActual, UsuarioSesion } from '../common/decorators';
import { Rol } from '../common/enums';
import { ConfiguracionService } from './configuracion.service';
import { ActualizarCuotaDto } from './dto/actualizar-cuota.dto';

@Roles(Rol.ADMIN, Rol.STAFF, Rol.PROFE)
@Controller('configuracion')
export class ConfiguracionController {
  constructor(private readonly config: ConfiguracionService) {}

  @Get() async obtener() { return { cuotaMonto: await this.config.cuotaMonto() }; }
  @Put() fijar(@Body() dto: ActualizarCuotaDto, @UsuarioActual() u: UsuarioSesion) { return this.config.fijarCuotaMonto(dto.cuotaMonto, u.id); }
}
