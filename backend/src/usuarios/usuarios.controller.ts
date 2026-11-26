import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { Roles, UsuarioActual, UsuarioSesion } from '../common/decorators';
import { Rol } from '../common/enums';
import { ActualizarUsuarioDto, CrearUsuarioDto } from './dto/usuario.dto';
import { UsuariosService } from './usuarios.service';

@Roles(Rol.ADMIN, Rol.STAFF, Rol.PROFE)
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuarios: UsuariosService) {}

  @Get() listar() { return this.usuarios.listar(); }
  @Post() crear(@Body() dto: CrearUsuarioDto, @UsuarioActual() u: UsuarioSesion) { return this.usuarios.crear(dto, u.id); }
  @Put(':id') actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarUsuarioDto, @UsuarioActual() u: UsuarioSesion) { return this.usuarios.actualizar(id, dto, u.id); }
}
