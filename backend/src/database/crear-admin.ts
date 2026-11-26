// Uso: yarn crear-admin "Nombre" email@dominio.com "ClaveLarga123"
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Rol } from '../common/enums';
import { UsuariosService } from '../usuarios/usuarios.service';

async function main() {
  const [nombre, email, password] = process.argv.slice(2);
  if (!nombre || !email || !password) throw new Error('Uso: yarn crear-admin "Nombre" email "contraseña (mín. 10)"');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  await app.get(UsuariosService).crear({ nombre, email, password, rol: Rol.ADMIN });
  console.log('Admin creado');
  await app.close();
}
main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
