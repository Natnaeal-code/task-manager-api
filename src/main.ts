
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';

import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter.js';
import { UsersService } from './users/users.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global exception handling
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global request validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const configService = app.get(ConfigService);

  // Initialize development staff account
  if (configService.get<string>('NODE_ENV') !== 'production') {
    const staffEmail = configService
      .get<string>('STAFF_EMAIL')
      ?.trim()
      .toLowerCase();

    const staffPassword = configService.get<string>('STAFF_PASSWORD');

    if (staffEmail && staffPassword) {
      const usersService = app.get(UsersService);
      const existingStaff = usersService.findByEmail(staffEmail);

      if (!existingStaff) {
        const passwordHash = await bcrypt.hash(staffPassword, 12);

        usersService.create({
          id: randomUUID(),
          name: 'Staff',
          email: staffEmail,
          passwordHash,
          role: 'staff',
        });

        console.log('Development staff account initialized.');
      }
    }
  }

  const port = configService.get<number>('PORT') ?? 3000;

  await app.listen(port);
}

await bootstrap();
