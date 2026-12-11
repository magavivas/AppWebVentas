import { Global, Module } from '@nestjs/common';
import { AdminGuard } from './admin.guard.js';
import { tokenKeysProvider } from './token-keys.js';

@Global()
@Module({
  providers: [tokenKeysProvider, AdminGuard],
  exports: [tokenKeysProvider, AdminGuard],
})
export class AuthModule {}
