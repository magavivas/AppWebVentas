import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

export const IMAGE_BUCKET = 'product-images';

// The only place that talks to Supabase Storage. Uses the secret key.
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(private readonly config: ConfigService) {}

  // One-time URL to upload a new file at this path. It cannot replace a file.
  async createUploadUrl(path: string): Promise<string> {
    const { data, error } = await this.bucket().createSignedUploadUrl(path);
    if (error) {
      this.fail(error.message);
    }
    return data.signedUrl;
  }

  private bucket() {
    const url = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_SECRET_KEY');
    if (!url || !key) {
      throw new ServiceUnavailableException('Image storage is not configured');
    }
    return createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    }).storage.from(IMAGE_BUCKET);
  }

  private fail(reason: string): never {
    this.logger.error(`Storage request failed: ${reason}`);
    throw new ServiceUnavailableException('Image storage is not available');
  }
}
