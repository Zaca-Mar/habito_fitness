import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { UsuarioActual, UsuarioSesion } from '../common/decorators';
import { PeriodoDto } from '../common/dto/periodo.dto';
import { CuotasService } from './cuotas.service';
import { GenerarCuotasDto, PagarCuotaDto } from './dto/cuota.dto';

@Controller('cuotas')
export class CuotasController {
  constructor(private readonly cuotas: CuotasService) {}

  @Get() listar(@Query() q: PeriodoDto) { return this.cuotas.listarPorPeriodo(q.periodo); }
  @Post('generar') @HttpCode(200) generar(@Body() dto: GenerarCuotasDto, @UsuarioActual() u: UsuarioSesion) { return this.cuotas.generar(dto.periodo, u.id); }
  @Post(':id/pagar') @HttpCode(200) pagar(@Param('id', ParseIntPipe) id: number, @Body() dto: PagarCuotaDto, @UsuarioActual() u: UsuarioSesion) { return this.cuotas.pagar(id, dto.medioPago, u.id); }
  @Post(':id/anular-pago') @HttpCode(200) anularPago(@Param('id', ParseIntPipe) id: number, @UsuarioActual() u: UsuarioSesion) { return this.cuotas.anularPago(id, u.id); }
  @Delete(':id') eliminar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() u: UsuarioSesion) { return this.cuotas.eliminar(id, u.id); }
    @Post('generar/:alumnoId') @HttpCode(200) generarUna(@Param('alumnoId', ParseIntPipe) alumnoId: number, @Body() dto: GenerarCuotasDto, @UsuarioActual() u: UsuarioSesion) { return this.cuotas.generarParaAlumno(alumnoId, dto.periodo, u.id); }
}
