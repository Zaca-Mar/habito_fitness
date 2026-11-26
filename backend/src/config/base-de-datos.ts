import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const baseDeDatos = (c: ConfigService): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: c.get('DB_HOST', 'localhost'),
  port: Number(c.get('DB_PORT', 3306)),
  username: c.get('DB_USER', 'root'),
  password: c.get('DB_PASSWORD', ''),
  database: c.get('DB_NAME', 'habito_fitness_v2'),
  autoLoadEntities: true,
  synchronize: c.get('DB_SYNC', 'true') === 'true',
  timezone: 'local',
});
