import { Matches } from 'class-validator';

const MES = /^\d{4}-(0[1-9]|1[0-2])$/;
export class PeriodoDto { @Matches(MES, { message: 'Período inválido (AAAA-MM)' }) periodo: string; }
export class MesDto { @Matches(MES, { message: 'Mes inválido (AAAA-MM)' }) mes: string; }
