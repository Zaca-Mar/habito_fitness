import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../common/decorators';
import { MesDto } from '../common/dto/periodo.dto';
import { Rol } from '../common/enums';
import { ReportesService } from './reportes.service';

@Roles(Rol.ADMIN, Rol.STAFF, Rol.PROFE)
@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportes: ReportesService) {}

  @Get('mensual') mensual(@Query() q: MesDto) { return this.reportes.mensual(q.mes); }
}
