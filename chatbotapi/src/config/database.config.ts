import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';

export const getPostgresConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('postgres.host'),
  port: configService.get<number>('postgres.port'),
  username: configService.get<string>('postgres.username'),
  password: configService.get<string>('postgres.password'),
  database: configService.get<string>('postgres.database'),
  entities: [User, RefreshToken],
  synchronize: configService.get<string>('app.nodeEnv') !== 'production',
  ssl: configService.get<boolean>('postgres.ssl')
    ? { rejectUnauthorized: false }
    : false,
  logging: configService.get<string>('app.nodeEnv') === 'development',
});

export const getMssqlConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mssql',
  host: configService.get<string>('mssql.host'),
  port: configService.get<number>('mssql.port'),
  username: configService.get<string>('mssql.username'),
  password: configService.get<string>('mssql.password'),
  database: configService.get<string>('mssql.database'),
  entities: [],
  synchronize: configService.get<string>('app.nodeEnv') !== 'production',
  options: {
    encrypt: configService.get<boolean>('mssql.encrypt'),
    trustServerCertificate: true,
  },
  logging: configService.get<string>('app.nodeEnv') === 'development',
});
