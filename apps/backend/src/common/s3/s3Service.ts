import {
  DeleteObjectCommand,
  GetObjectCommand,
  type GetObjectCommandInput,
  HeadObjectCommand,
  ListObjectsV2Command,
  type ListObjectsV2CommandOutput,
  type PutObjectCommandInput,
  type S3Client,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { type Readable } from 'node:stream';

import { OperationNotValidError } from '../errors/operationNotValidError.ts';

export interface UploadFilePayload {
  readonly fileId: string;
  readonly userId: string;
  readonly data: Readable;
  readonly contentType: string;
  readonly attachmentName?: string;
}

export class S3Service {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;

  public constructor(s3Client: S3Client, bucketName: string) {
    this.s3Client = s3Client;
    this.bucketName = bucketName;
  }

  private getUserPrefix(userId: string): string {
    return `users/${userId}/`;
  }

  private getFileKey(userId: string, fileId: string): string {
    return `${this.getUserPrefix(userId)}${fileId}`;
  }

  public async uploadFile(payload: UploadFilePayload): Promise<string> {
    const { fileId, userId, data, contentType, attachmentName } = payload;

    const fileKey = this.getFileKey(userId, fileId);

    const putObjectInput: PutObjectCommandInput = {
      Bucket: this.bucketName,
      Key: fileKey,
      Body: data,
      ContentType: contentType,
    };

    if (attachmentName) {
      putObjectInput.ContentDisposition = `attachment; filename=${attachmentName}`;
    }

    const upload = new Upload({
      client: this.s3Client,
      params: putObjectInput,
    });

    // TODO: return upload signed url
    const { Location } = await upload.done();

    return Location as string;
  }

  public async getFileSignedUrl(userId: string, fileId: string, forPreview: boolean = false): Promise<string> {
    const fileKey = this.getFileKey(userId, fileId);

    const exists = await this.fileExists(userId, fileId);

    if (!exists) {
      throw new OperationNotValidError({
        reason: 'Resource does not exist in user storage.',
        fileId,
        userId,
      });
    }

    const commandInput: GetObjectCommandInput = {
      Bucket: this.bucketName,
      Key: fileKey,
    };

    if (forPreview) {
      commandInput.ResponseContentDisposition = 'inline';
    }

    const url = await getSignedUrl(this.s3Client, new GetObjectCommand(commandInput), { expiresIn: 120 });

    return url;
  }

  public async fileExists(userId: string, fileId: string): Promise<boolean> {
    const fileKey = this.getFileKey(userId, fileId);

    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: fileKey,
        }),
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  public async deleteFile(userId: string, fileId: string): Promise<void> {
    const fileKey = this.getFileKey(userId, fileId);

    const exists = await this.fileExists(userId, fileId);

    if (!exists) {
      throw new OperationNotValidError({
        reason: 'Resource does not exist in user storage.',
        fileId,
        userId,
      });
    }

    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: fileKey,
    });

    await this.s3Client.send(command);
  }

  public async deleteAllUserFiles(userId: string): Promise<void> {
    const userPrefix = this.getUserPrefix(userId);

    let continuationToken: string | undefined = undefined;

    do {
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: userPrefix,
        ContinuationToken: continuationToken,
      });

      const listResult: ListObjectsV2CommandOutput = await this.s3Client.send(listCommand);

      if (listResult.Contents && listResult.Contents.length > 0) {
        for (const object of listResult.Contents) {
          if (object.Key) {
            const deleteCommand = new DeleteObjectCommand({
              Bucket: this.bucketName,
              Key: object.Key,
            });

            await this.s3Client.send(deleteCommand);
          }
        }
      }

      continuationToken = listResult.NextContinuationToken;
    } while (continuationToken);
  }
}
