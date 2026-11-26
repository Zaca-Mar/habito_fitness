import { IsEnum, Matches } from 'class-validator';
import { MedioPago } from '../../common/enums';

export class GenerarCuotasDto { @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'Período inválido (AAAA-MM)' }) periodo: string; }
export class PagarCuotaDto { @IsEnum(MedioPago) medioPago: MedioPago; }
