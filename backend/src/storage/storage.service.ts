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

  async exists(path: string): Promise<boolean> {
    const slash = path.lastIndexOf('/');
    const name = path.slice(slash + 1);
    const { data, error } = await this.bucket().list(path.slice(0, slash), {
      search: name,
    });
    if (error) {
      this.fail(error.message);
    }
    return data.some((file) => file.name === name);
  }

  async remove(paths: string[]): Promise<void> {
    const { error } = await this.bucket().remove(paths);
    if (error) {
      this.fail(error.message);
    }
  }

  // Also removes files that were uploaded but never registered
  async removeFolder(folder: string): Promise<void> {
    const { data, error } = await this.bucket().list(folder, { limit: 1000 });
    if (error) {
      this.fail(error.message);
    }
    if (data.length > 0) {
      await this.remove(data.map((file) => `${folder}/${file.name}`));
    }
  }

  // Address anyone can use to see the file: the bucket is public for reading
  publicUrl(path: string): string {
    const url = this.config.get<string>('SUPABASE_URL') ?? '';
    return `${url}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`;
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
