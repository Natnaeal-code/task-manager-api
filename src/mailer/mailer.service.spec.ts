
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMailMock } = vi.hoisted(() => ({
  sendMailMock: vi.fn(),
}));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: vi.fn(() => ({
      sendMail: sendMailMock,
    })),
  },
}));

import { SmtpMailerService } from './mailer.service.js';

describe('SmtpMailerService', () => {
  let service: SmtpMailerService;

  const mockConfig = {
    SMTP_HOST: 'sandbox.smtp.mailtrap.io',
    SMTP_PORT: 2525,
    SMTP_USER: 'test-user',
    SMTP_PASS: 'test-password',
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    sendMailMock.mockResolvedValue({ messageId: 'test-message-id' });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SmtpMailerService,
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: vi.fn(
              (key: string) =>
                mockConfig[key as keyof typeof mockConfig],
            ),
          },
        },
      ],
    }).compile();

    service = module.get<SmtpMailerService>(SmtpMailerService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send an email through Nodemailer', async () => {
    await service.send({
      to: 'test@example.com',
      subject: 'Welcome',
      html: '<h1>Welcome</h1>',
      text: 'Welcome',
    });

    expect(sendMailMock).toHaveBeenCalledWith({
      from: 'test-user',
      to: 'test@example.com',
      subject: 'Welcome',
      text: 'Welcome',
      html: '<h1>Welcome</h1>',
    });
  });

  it('should throw a generic error when email delivery fails', async () => {
    sendMailMock.mockRejectedValueOnce(
      new Error('SMTP authentication failed'),
    );

    await expect(
      service.send({
        to: 'test@example.com',
        subject: 'Welcome',
        html: '<h1>Welcome</h1>',
        text: 'Welcome',
      }),
    ).rejects.toThrow('Email delivery failed');
  });
});
