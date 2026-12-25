
import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller.js';
import { UploadsService } from './uploads.service.js';
import { JwtSecurityModule } from '../auth/jwt-security/jwt-security.module.js';

@Module({
  imports: [JwtSecurityModule],
  controllers: [UploadsController],
  providers: [UploadsService],
})
export class UploadsModule {}
