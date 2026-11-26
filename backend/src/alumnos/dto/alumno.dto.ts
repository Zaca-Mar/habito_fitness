import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from 'class-validator';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CrearAlumnoDto {
  @Transform(recortar) @Matches(/^\d{6,10}$/, { message: 'DNI inválido (solo números)' }) dni: string;
  @Transform(recortar) @IsString() @MinLength(1) @MaxLength(80) nombre: string;
  @Transform(recortar) @IsString() @MinLength(1) @MaxLength(80) apellido: string;
}

export class ActualizarAlumnoDto extends CrearAlumnoDto {
  @IsOptional() @IsBoolean() activo?: boolean;
}

export class ListarAlumnosDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) pagina?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(200) limite?: number;
}
