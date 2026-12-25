
import { Inject, Injectable, Logger } from '@nestjs/common';
import { MAILER } from '../mailer/mailer.module.js';
import type {
  MailerService,
  SendMailInput,
} from '../mailer/interfaces/mailer.interface.js';
import { welcomeTemplate } from '../mailer/templates/welcome.template.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @Inject(MAILER)
    private readonly mailer: MailerService,
  ) {}

  async welcomeUser(user: {
    name: string;
    email: string;
  }): Promise<void> {
    // Get the email content from the reusable template
    const template = welcomeTemplate(user.name);

    const email: SendMailInput = {
      to: user.email,
      subject: 'Welcome to Task Manager!',
      html: template.html,
      text: template.text,
      idempotencyKey: `welcome-user:${user.email}`,
    };

    try {
      await this.mailer.send(email);

      this.logger.log(
        `Welcome notification requested for ${user.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send welcome notification for ${user.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
