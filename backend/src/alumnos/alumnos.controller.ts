import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { UsuarioActual, UsuarioSesion } from '../common/decorators';
import { AlumnosService } from './alumnos.service';
import { ActualizarAlumnoDto, CrearAlumnoDto, ListarAlumnosDto } from './dto/alumno.dto';

@Controller('alumnos')
export class AlumnosController {
  constructor(private readonly alumnos: AlumnosService) {}

  @Get() listar(@Query() q: ListarAlumnosDto) { return this.alumnos.listar(q.q, q.pagina, q.limite); }
  @Get(':id') obtener(@Param('id', ParseIntPipe) id: number) { return this.alumnos.obtener(id); }
  @Post() crear(@Body() dto: CrearAlumnoDto, @UsuarioActual() u: UsuarioSesion) { return this.alumnos.crear(dto, u.id); }
  @Put(':id') actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarAlumnoDto, @UsuarioActual() u: UsuarioSesion) { return this.alumnos.actualizar(id, dto, u.id); }
  @Delete(':id') eliminar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() u: UsuarioSesion) { return this.alumnos.eliminar(id, u.id); }
}
