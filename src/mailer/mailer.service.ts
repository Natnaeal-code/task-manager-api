
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

import type {
  MailerService,
  SendMailInput,
} from './interfaces/mailer.interface.js';

@Injectable()
export class SmtpMailerService implements MailerService {
  private readonly logger = new Logger(SmtpMailerService.name);
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.getOrThrow<string>('SMTP_HOST');
    const port = this.configService.getOrThrow<number>('SMTP_PORT');
    const user = this.configService.getOrThrow<string>('SMTP_USER');
    const pass = this.configService.getOrThrow<string>('SMTP_PASS');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  async send(input: SendMailInput): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.configService.getOrThrow<string>('SMTP_USER'),
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      });

      this.logger.log(`Email sent to ${this.maskEmail(input.to)}`);
    } catch (error) {
      this.logger.error(
        `Failed to send email to ${this.maskEmail(input.to)}`,
        error instanceof Error ? error.stack : undefined,
      );

      throw new Error('Email delivery failed');
    }
  }

  private maskEmail(email: string): string {
    const [name, domain] = email.split('@');

    if (!name || !domain) {
      return '***';
    }

    return `${name.slice(0, 2)}***@${domain}`;
  }
}
