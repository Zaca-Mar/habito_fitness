import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditoriaService } from './auditoria.service';
import { Auditoria } from './entities/auditoria.entity';

@Global()
@Module({ imports: [TypeOrmModule.forFeature([Auditoria])], providers: [AuditoriaService], exports: [AuditoriaService] })
export class AuditoriaModule {}
