import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol } from '../enums';

export interface UsuarioSesion { id: number; rol: Rol }

export const Publica = () => SetMetadata('publica', true);
export const Roles = (...roles: Rol[]) => SetMetadata('roles', roles);
export const UsuarioActual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioSesion => ctx.switchToHttp().getRequest().usuario,
);
