import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getPostgresConfig, getMssqlConfig } from '../config/database.config';

@Module({
  imports: [
    // PostgreSQL (Neon Cloud) - Primary DB for users and auth
    TypeOrmModule.forRootAsync({
      name: 'postgres',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getPostgresConfig(configService),
    }),

    // SQL Server - Secondary DB for audit logs / analytics
    TypeOrmModule.forRootAsync({
      name: 'mssql',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        getMssqlConfig(configService),
    }),

    // MongoDB - Chat history / conversation storage
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('mongo.uri'),
      }),
    }),
  ],
})
export class DatabaseModule {}
