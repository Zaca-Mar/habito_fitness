import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { UsuarioActual, UsuarioSesion } from '../common/decorators';
import { ConsultarMovimientosDto, GuardarMovimientoDto } from './dto/movimiento.dto';
import { MovimientosService } from './movimientos.service';

@Controller('movimientos')
export class MovimientosController {
  constructor(private readonly movimientos: MovimientosService) {}

  @Get('caja') caja() { return this.movimientos.caja(); }
  @Get() listar(@Query() q: ConsultarMovimientosDto) {
    if (q.fecha && q.mes) throw new BadRequestException('Selecciona un mes o una fecha, no ambos');
    if (q.fecha) return this.movimientos.listarPorFecha(q.fecha);
    if (q.mes) return this.movimientos.listarPorMes(q.mes);
    throw new BadRequestException('Debes indicar un mes o una fecha');
  }
  @Post() crear(@Body() dto: GuardarMovimientoDto, @UsuarioActual() u: UsuarioSesion) { return this.movimientos.crear(dto, u.id); }
  @Put(':id') actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: GuardarMovimientoDto, @UsuarioActual() u: UsuarioSesion) { return this.movimientos.actualizar(id, dto, u.id); }
  @Delete(':id') eliminar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() u: UsuarioSesion) { return this.movimientos.eliminar(id, u.id); }
}
