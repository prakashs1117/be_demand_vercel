import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { config } from '@config/environment';
import logger from '@shared/utils/logger';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import multer from 'multer';
import { BadRequestError } from '@shared/errors/AppError';

class UploadService {
  private s3Client: S3Client | null = null;

  constructor() {
    if (config.upload.useS3) {
      this.s3Client = new S3Client({
        region: config.aws.region,
        credentials: {
          accessKeyId: config.aws.accessKeyId || '',
          secretAccessKey: config.aws.secretAccessKey || '',
        },
      });
    }
  }

  /**
   * Configure multer for file uploads
   */
  public getMulterConfig() {
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        const uploadPath = config.upload.dir;
        if (!fs.existsSync(uploadPath)) {
          fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
      },
      filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
      },
    });

    return multer({
      storage,
      limits: {
        fileSize: config.upload.maxFileSize,
      },
      fileFilter: (req, file, cb) => {
        // Add file type validation here if needed
        const allowedMimeTypes = [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];

        if (allowedMimeTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new BadRequestError('Invalid file type'));
        }
      },
    });
  }

  /**
   * Upload file to S3
   */
  public async uploadToS3(
    file: Express.Multer.File,
    folder: string = 'uploads'
  ): Promise<string> {
    if (!this.s3Client) {
      throw new Error('S3 client not initialized');
    }

    try {
      const fileKey = `${folder}/${uuidv4()}${path.extname(file.originalname)}`;
      const fileBuffer = fs.readFileSync(file.path);

      const command = new PutObjectCommand({
        Bucket: config.aws.s3Bucket,
        Key: fileKey,
        Body: fileBuffer,
        ContentType: file.mimetype,
      });

      await this.s3Client.send(command);

      // Delete local file after upload
      fs.unlinkSync(file.path);

      const fileUrl = `https://${config.aws.s3Bucket}.s3.${config.aws.region}.amazonaws.com/${fileKey}`;
      logger.info(`File uploaded to S3: ${fileUrl}`);

      return fileUrl;
    } catch (error) {
      logger.error('Failed to upload file to S3:', error);
      throw new Error('File upload failed');
    }
  }

  /**
   * Delete file from S3
   */
  public async deleteFromS3(fileKey: string): Promise<void> {
    if (!this.s3Client) {
      throw new Error('S3 client not initialized');
    }

    try {
      const command = new DeleteObjectCommand({
        Bucket: config.aws.s3Bucket,
        Key: fileKey,
      });

      await this.s3Client.send(command);
      logger.info(`File deleted from S3: ${fileKey}`);
    } catch (error) {
      logger.error('Failed to delete file from S3:', error);
      throw new Error('File deletion failed');
    }
  }

  /**
   * Upload file (S3 or local based on configuration)
   */
  public async uploadFile(file: Express.Multer.File, folder: string = 'uploads'): Promise<string> {
    if (config.upload.useS3) {
      return await this.uploadToS3(file, folder);
    } else {
      // Return local file path
      return `/uploads/${file.filename}`;
    }
  }

  /**
   * Delete local file
   */
  public deleteLocalFile(filePath: string): void {
    try {
      const fullPath = path.join(config.upload.dir, path.basename(filePath));
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
        logger.info(`Local file deleted: ${fullPath}`);
      }
    } catch (error) {
      logger.error('Failed to delete local file:', error);
    }
  }

  /**
   * Get file size in human-readable format
   */
  public formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export default new UploadService();
