import { Transform, Type } from 'class-transformer';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsPositive, IsString, Matches, Max, MaxLength, MinLength } from 'class-validator';
import { MedioPago, TipoMovimiento } from '../../common/enums';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class GuardarMovimientoDto {
  @IsEnum(TipoMovimiento) tipo: TipoMovimiento;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @IsPositive() @Max(999_999_999) monto: number;
  @IsEnum(MedioPago) medioPago: MedioPago;
  @Transform(recortar) @IsString() @MinLength(1) @MaxLength(60) categoria: string;
  @IsOptional() @Transform(recortar) @IsString() @MaxLength(255) descripcion?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Fecha inválida (AAAA-MM-DD)' }) fecha?: string;
}

export class ConsultarMovimientosDto {
  @IsOptional() @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'Mes inválido (AAAA-MM)' }) mes?: string;
  @IsOptional() @IsDateString({ strict: true }, { message: 'Fecha inválida (AAAA-MM-DD)' }) fecha?: string;
}
