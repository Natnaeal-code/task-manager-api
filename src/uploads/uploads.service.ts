
import { Injectable } from '@nestjs/common';

@Injectable()
export class UploadsService {
  uploadFile(file: Express.Multer.File) {
    return {
      message: 'File uploaded successfully.',
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}
