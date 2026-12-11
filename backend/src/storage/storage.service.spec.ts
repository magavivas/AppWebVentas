import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service.js';

describe('StorageService', () => {
  it('answers 503 when the storage is not configured', async () => {
    const service = new StorageService({
      get: () => undefined,
    } as unknown as ConfigService);

    await expect(service.createUploadUrl('a.jpg')).rejects.toMatchObject({
      status: 503,
    });
  });
});
