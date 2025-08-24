import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import path from 'path';
import { expect, describe, it, beforeEach, afterEach } from 'vitest';

import { createConfig } from '../../core/config.ts';
import { OperationNotValidError } from '../errors/operationNotValidError.ts';

import { S3ClientFactory } from './s3ClientFactory.ts';
import { S3Service } from './s3Service.ts';
import { S3TestUtils } from './tests/s3TestUtils.ts';

describe('S3Service', () => {
  let s3Service: S3Service;
  let s3TestUtils: S3TestUtils;

  const config = createConfig();
  const samplefilePath = path.join(path.resolve(__dirname, '../../../../../resources'), 'sample_image.jpg');
  const fileId = randomUUID();
  const userId1 = randomUUID();
  const userId2 = randomUUID();

  beforeEach(async () => {
    const s3Client = S3ClientFactory.create(config.aws);

    s3Service = new S3Service(s3Client, config.aws.bucketName);
    s3TestUtils = new S3TestUtils(s3Client);

    await s3TestUtils.deleteBucket(config.aws.bucketName);
    await s3TestUtils.createBucket(config.aws.bucketName);
  });

  afterEach(async () => {
    await s3TestUtils.deleteBucket(config.aws.bucketName);
  });

  describe('uploadFile', () => {
    it('uploads file with user-specific prefix and generates file ID', async () => {
      const url = await s3Service.uploadFile({
        fileId: fileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      expect(url).toBeDefined();
      expect(url).toContain(`users/${userId1}/${fileId}`);

      const exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId1}/${fileId}`);
      expect(exists).toBe(true);
    });

    it('isolates files between different users', async () => {
      const fileId1 = randomUUID();
      const fileId2 = randomUUID();

      await s3Service.uploadFile({
        fileId: fileId1,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadFile({
        fileId: fileId2,
        userId: userId2,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      const user1Exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId1}/${fileId1}`);
      const user2Exists = await s3TestUtils.objectExists(config.aws.bucketName, `users/${userId2}/${fileId2}`);

      expect(user1Exists).toBe(true);
      expect(user2Exists).toBe(true);
      expect(fileId1).not.toBe(fileId2);
    });
  });

  describe('fileExists', () => {
    it('returns true when user file exists', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      const exists = await s3Service.fileExists(userId1, testFileId);

      expect(exists).toBe(true);
    });

    it('returns false for different user trying to access file', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      const exists = await s3Service.fileExists(userId2, testFileId);

      expect(exists).toBe(false);
    });
  });

  describe('deleteFile', () => {
    it('deletes user specific file', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      const existsBefore = await s3Service.fileExists(userId1, testFileId);
      expect(existsBefore).toBe(true);

      await s3Service.deleteFile(userId1, testFileId);

      const existsAfter = await s3Service.fileExists(userId1, testFileId);
      expect(existsAfter).toBe(false);
    });

    it('cannot delete other user files', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await expect(s3Service.deleteFile(userId2, testFileId)).rejects.toThrow(OperationNotValidError);

      const exists = await s3Service.fileExists(userId1, testFileId);
      expect(exists).toBe(true);
    });
  });

  describe('getFileSignedUrl', () => {
    it('generates signed URL for user file', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      const url = await s3Service.getFileSignedUrl(userId1, testFileId);

      expect(url).toBeDefined();
      expect(typeof url).toBe('string');
      expect(url).toContain(`users/${userId1}/${testFileId}`);
    });

    it('cannot generate URL for other user file', async () => {
      const testFileId = randomUUID();

      await s3Service.uploadFile({
        fileId: testFileId,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await expect(s3Service.getFileSignedUrl(userId2, testFileId)).rejects.toThrow(OperationNotValidError);
    });
  });

  describe('deleteAllUserFiles', () => {
    it('deletes all files for specific user', async () => {
      const fileId1 = randomUUID();
      const fileId2 = randomUUID();
      const fileId3 = randomUUID();

      await s3Service.uploadFile({
        fileId: fileId1,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadFile({
        fileId: fileId2,
        userId: userId1,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await s3Service.uploadFile({
        fileId: fileId3,
        userId: userId2,
        data: createReadStream(samplefilePath),
        contentType: 'image/jpg',
      });

      await s3Service.deleteAllUserFiles(userId1);

      const user1File1Exists = await s3Service.fileExists(userId1, fileId1);
      const user1File2Exists = await s3Service.fileExists(userId1, fileId2);
      expect(user1File1Exists).toBe(false);
      expect(user1File2Exists).toBe(false);

      const user2FileExists = await s3Service.fileExists(userId2, fileId3);
      expect(user2FileExists).toBe(true);
    });
  });
});
