import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

/** Guard global: todo requiere JWT salvo lo marcado con @Publica(). */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly jwt: JwtService) {}

  canActivate(ctx: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>('publica', [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest();
    const cabecera: string = req.headers.authorization ?? '';
    if (!cabecera.startsWith('Bearer ')) throw new UnauthorizedException('No autenticado');
    try {
      const p = this.jwt.verify(cabecera.slice(7));
      req.usuario = { id: Number(p.sub), rol: p.rol };
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o vencido');
    }
  }
}
