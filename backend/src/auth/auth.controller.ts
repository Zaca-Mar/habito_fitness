import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { Publica, UsuarioActual, UsuarioSesion } from '../common/decorators';
import { UsuariosService } from '../usuarios/usuarios.service';
import { AuthService, REFRESH_DIAS } from './auth.service';
import { LoginDto } from './dto/login.dto';

const RUTA_COOKIE = '/api/auth';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly usuarios: UsuariosService) {}

  @Publica() @UseGuards(ThrottlerGuard) @Throttle({ default: { limit: 10, ttl: 15 * 60 * 1000 } })
  @Post('login') @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    return this.responder(res, await this.auth.login(dto));
  }

  @Publica() @Post('refresh') @HttpCode(200)
  async refrescar(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.responder(res, await this.auth.refrescar(req.cookies?.refresh));
  }

  @Publica() @Post('logout') @HttpCode(200)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.cerrarSesion(req.cookies?.refresh);
    res.clearCookie('refresh', { path: RUTA_COOKIE });
    return { ok: true };
  }

  @Get('yo') yo(@UsuarioActual() u: UsuarioSesion) { return this.usuarios.buscarPorId(u.id); }

  private responder(res: Response, { refreshToken, ...sesion }: { refreshToken: string; accessToken: string; user: unknown }) {
    res.cookie('refresh', refreshToken, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: REFRESH_DIAS * 86400000, path: RUTA_COOKIE });
    return sesion;
  }
}
