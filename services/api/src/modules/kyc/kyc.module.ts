import { Module } from '@nestjs/common';
import { KycController } from './kyc.controller';
import { KycService } from './kyc.service';
import { KycProvider } from './providers/kyc.provider';
import { PersonaProvider } from './providers/persona.provider';
import { MockKycProvider } from './providers/mock.provider';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [KycController],
  providers: [
    KycService,
    {
      provide: KycProvider,
      useFactory: () => {
        return process.env.NODE_ENV === 'production'
          ? new PersonaProvider()
          : new MockKycProvider();
      },
    },
  ],
  exports: [KycService],
})
export class KycModule {}