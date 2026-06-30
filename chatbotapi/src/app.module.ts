import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  appConfig,
  jwtConfig,
  cookieConfig,
  postgresConfig,
  mssqlConfig,
  mongoConfig,
  geminiConfig,
} from './config/configuration';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChatbotModule } from './chatbot/chatbot.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
      load: [
        appConfig,
        jwtConfig,
        cookieConfig,
        postgresConfig,
        mssqlConfig,
        mongoConfig,
        geminiConfig,
      ],
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    ChatbotModule,
  ],
})
export class AppModule {}
