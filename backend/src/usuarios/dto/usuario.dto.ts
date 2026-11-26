import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { Rol } from '../../common/enums';

const recortar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const CLAVE = 'La contraseña debe tener al menos 10 caracteres';

export class CrearUsuarioDto {
  @Transform(recortar) @IsString() @MinLength(1) nombre: string;
  @Transform(recortar) @IsEmail() email: string;
  @IsString() @MinLength(10, { message: CLAVE }) password: string;
  @IsOptional() @IsEnum(Rol) rol?: Rol;
}

export class ActualizarUsuarioDto {
  @IsOptional() @Transform(recortar) @IsString() @MinLength(1) nombre?: string;
  @IsOptional() @IsBoolean() activo?: boolean;
  @IsOptional() @IsString() @MinLength(10, { message: CLAVE }) password?: string;
}
