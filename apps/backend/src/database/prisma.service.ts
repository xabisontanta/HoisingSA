import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@housing-listings/database/generated/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private configService: ConfigService) {
    super({
      datasources: {
        db: {
          url: configService.get('DATABASE_URL'),
        },
      },
      log: configService.get('NODE_ENV') === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('✅ Database connected successfully');
  }

  async onModuleDestroy() {
    await this.$disconnect();
    console.log('🔌 Database disconnected');
  }

  async cleanDatabase() {
    if (this.configService.get('NODE_ENV') === 'production') {
      throw new Error('Cannot clean database in production');
    }

    // Delete in reverse order of dependencies
    await this.$transaction([
      this.auditLog.deleteMany(),
      this.favorite.deleteMany(),
      this.inquiry.deleteMany(),
      this.review.deleteMany(),
      this.mlInspection.deleteMany(),
      this.listingFeature.deleteMany(),
      this.listingPhoto.deleteMany(),
      this.listing.deleteMany(),
      this.payment.deleteMany(),
      this.subscription.deleteMany(),
      this.landlord.deleteMany(),
      this.userSession.deleteMany(),
      this.user.deleteMany(),
    ]);
  }
}
