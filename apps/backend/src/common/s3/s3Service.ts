import {
  DeleteObjectCommand,
  GetObjectCommand,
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

export interface UploadBlobPayload {
  readonly blobId: string;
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

  private getBlobKey(userId: string, blobId: string): string {
    return `${this.getUserPrefix(userId)}${blobId}`;
  }

  public async uploadBlob(payload: UploadBlobPayload): Promise<string> {
    const { blobId, userId, data, contentType, attachmentName } = payload;

    const blobKey = this.getBlobKey(userId, blobId);

    const putObjectInput: PutObjectCommandInput = {
      Bucket: this.bucketName,
      Key: blobKey,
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

    const { Location } = await upload.done();

    return Location as string;
  }

  public async getBlobSignedUrl(userId: string, blobId: string): Promise<string> {
    const blobKey = this.getBlobKey(userId, blobId);

    const exists = await this.blobExists(userId, blobId);

    if (!exists) {
      throw new OperationNotValidError({
        reason: 'Resource does not exist in user storage.',
        blobId,
        userId,
      });
    }

    const url = await getSignedUrl(
      this.s3Client,
      new GetObjectCommand({
        Bucket: this.bucketName,
        Key: blobKey,
      }),
      { expiresIn: 86400 },
    );

    return url;
  }

  public async blobExists(userId: string, blobId: string): Promise<boolean> {
    const blobKey = this.getBlobKey(userId, blobId);

    try {
      await this.s3Client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: blobKey,
        }),
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  public async deleteBlob(userId: string, blobId: string): Promise<void> {
    const blobKey = this.getBlobKey(userId, blobId);

    const exists = await this.blobExists(userId, blobId);

    if (!exists) {
      throw new OperationNotValidError({
        reason: 'Resource does not exist in user storage.',
        blobId,
        userId,
      });
    }

    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: blobKey,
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
