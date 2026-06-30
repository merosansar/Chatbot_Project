import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Configures Swagger / OpenAPI documentation.
 * UI served at GET /api/docs
 * Raw JSON spec served at GET /api/docs-json
 *
 * Note: cookie-based auth (access_token / refresh_token) cannot be
 * "tried out" directly from Swagger UI for httpOnly cookies set by the
 * browser during normal login — Swagger's "Try it out" runs through the
 * browser's fetch, so logging in via POST /api/auth/login from within
 * Swagger UI will still set the cookies correctly (same-origin/CORS
 * credentials allow it), letting you exercise protected endpoints
 * directly afterward.
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('ChatBot API')
    .setDescription(
      'REST API for authentication (cookie-based JWT, access + refresh tokens), ' +
        'user management, and an AI chatbot powered by Google Gemini. ' +
        'Backed by PostgreSQL (Neon), SQL Server, and MongoDB.',
    )
    .setVersion('2.0.0')
    .setContact('API Support', '', '')
    .addServer('/', 'Current environment')
    .addCookieAuth(
      'access_token',
      {
        type: 'apiKey',
        in: 'cookie',
        name: 'access_token',
        description:
          'httpOnly access token cookie, set automatically by POST /auth/login. ' +
          'Short-lived (15 min). Renew via POST /auth/refresh.',
      },
      'access_token',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Alternative to cookie auth: paste a raw access token here ' +
          '(useful for testing tools that cannot store cookies, e.g. Postman or curl).',
      },
      'bearer',
    )
    .addTag('Auth', 'Registration, login, logout, token refresh, current user')
    .addTag('Users', 'User profile management and admin user operations')
    .addTag('Chatbot', 'AI-powered conversations using Google Gemini')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    deepScanRoutes: true,
  });

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      filter: true,
    },
    customSiteTitle: 'ChatBot API Docs',
  });
}
