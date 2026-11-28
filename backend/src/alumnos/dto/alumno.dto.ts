import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CrearAlumnoDto {
  @Transform(recortar) @IsString() @MinLength(1) @MaxLength(80) nombre: string;
  @Transform(recortar) @IsString() @MinLength(1) @MaxLength(80) apellido: string;
  @Transform(recortar) @Matches(/^[\d\s+()-]{6,30}$/, { message: 'Teléfono inválido' }) telefono: string;
  @IsDateString({ strict: true }, { message: 'Fecha de ingreso inválida (AAAA-MM-DD)' }) fechaIngreso: string;
  @Type(() => Number) @IsInt() @Min(1) @Max(120) edad: number;
}

export class ActualizarAlumnoDto extends CrearAlumnoDto {
  @IsOptional() @IsBoolean() activo?: boolean;
}

export class ListarAlumnosDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) pagina?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(200) limite?: number;
}
