
import { Module } from '@nestjs/common';
import { SmtpMailerService } from './mailer.service.js';

export const MAILER = Symbol('MAILER');

@Module({
  providers: [
    SmtpMailerService,
    {
      provide: MAILER,
      useExisting: SmtpMailerService,
    },
  ],
  exports: [MAILER],
})
export class MailerModule {}
