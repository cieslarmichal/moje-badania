import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import path from 'path';
import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import { createConfig } from '../../core/config.ts';
import { OperationNotValidError } from '../errors/operationNotValidError.ts';
import { awsRegions } from '../types/awsRegion.ts';

import { S3ClientFactory } from './s3ClientFactory.ts';
import { S3Service } from './s3Service.ts';
import { S3TestUtils } from './tests/s3TestUtils.ts';

describe('S3Service', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;

  const config = createConfig();
  const resourcesDirectory = path.resolve(__dirname, '../../../../../resources');
  const sampleFileName = 'sample_image.jpg';
  const blobId = randomUUID();
  const userId1 = randomUUID();
  const userId2 = randomUUID();

  beforeEach(async () => {
    const s3Client = S3ClientFactory.create({
      accessKeyId: 'test',
      secretAccessKey: 'test',
      region: awsRegions.euCentral1,
      endpoint: 'http://127.0.0.1:4566',
    });

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('uploadBlob', () => {
    it('uploads file with user-specific prefix and generates blob ID', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);

      const url = await s3Service.uploadBlob({
        blobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      expect(url).toBeDefined();
      expect(url).toContain(`users/${userId1}/${blobId}`);

      const exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId1}/${blobId}`);
      expect(exists).toBe(true);
    });

    it('isolates files between different users', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const blobId1 = randomUUID();
      const blobId2 = randomUUID();

      await s3Service.uploadBlob({
        blobId: blobId1,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadBlob({
        blobId: blobId2,
        userId: userId2,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      const user1Exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId1}/${blobId1}`);
      const user2Exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId2}/${blobId2}`);

      expect(user1Exists).toBe(true);
      expect(user2Exists).toBe(true);
      expect(blobId1).not.toBe(blobId2);
    });
  });

  describe('blobExists', () => {
    it('returns true when user file exists', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      const exists = await s3Service.blobExists(userId1, testBlobId);

      expect(exists).toBe(true);
    });

    it('returns false for different user trying to access file', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      const exists = await s3Service.blobExists(userId2, testBlobId);

      expect(exists).toBe(false);
    });
  });

  describe('deleteBlob', () => {
    it('deletes user specific file', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      const existsBefore = await s3Service.blobExists(userId1, testBlobId);
      expect(existsBefore).toBe(true);

      await s3Service.deleteBlob(userId1, testBlobId);

      const existsAfter = await s3Service.blobExists(userId1, testBlobId);
      expect(existsAfter).toBe(false);
    });

    it('cannot delete other user files', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await expect(s3Service.deleteBlob(userId2, testBlobId)).rejects.toThrow(OperationNotValidError);

      const exists = await s3Service.blobExists(userId1, testBlobId);
      expect(exists).toBe(true);
    });
  });

  describe('getBlobSignedUrl', () => {
    it('generates signed URL for user file', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      const url = await s3Service.getBlobSignedUrl(userId1, testBlobId);

      expect(url).toBeDefined();
      expect(typeof url).toBe('string');
      expect(url).toContain(`users/${userId1}/${testBlobId}`);
    });

    it('cannot generate URL for other user file', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const testBlobId = randomUUID();

      await s3Service.uploadBlob({
        blobId: testBlobId,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await expect(s3Service.getBlobSignedUrl(userId2, testBlobId)).rejects.toThrow(OperationNotValidError);
    });
  });

  describe('deleteAllUserFiles', () => {
    it('deletes all files for specific user', async () => {
      const filePath = path.join(resourcesDirectory, sampleFileName);
      const blobId1 = randomUUID();
      const blobId2 = randomUUID();
      const blobId3 = randomUUID();

      await s3Service.uploadBlob({
        blobId: blobId1,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadBlob({
        blobId: blobId2,
        userId: userId1,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadBlob({
        blobId: blobId3,
        userId: userId2,
        data: createReadStream(filePath),
        contentType: 'image/jpg',
      });

      await s3Service.deleteAllUserFiles(userId1);

      const user1File1Exists = await s3Service.blobExists(userId1, blobId1);
      const user1File2Exists = await s3Service.blobExists(userId1, blobId2);
      expect(user1File1Exists).toBe(false);
      expect(user1File2Exists).toBe(false);

      const user2FileExists = await s3Service.blobExists(userId2, blobId3);
      expect(user2FileExists).toBe(true);
    });
  });
});
