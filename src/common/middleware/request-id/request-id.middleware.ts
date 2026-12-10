
import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

interface RequestWithId extends Request {
  requestId: string;
}

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    const request = req as RequestWithId;
    const requestId = randomUUID();

    request.requestId = requestId;

    res.setHeader('X-Request-ID', requestId);

    console.log(
      `[${requestId}] ${req.method} ${req.originalUrl}`,
    );

    next();
  }
}
