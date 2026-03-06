import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // strip properties not in DTO
    transform: true, // transform payloads to DTO instances
  }));
  app.enableCors(); // Enable CORS for frontend access

  const port = parseInt(process.env.PORT ?? '3120', 10);
  await app.listen(port);

  console.log(`
╔════════════════════════════════════════════╗
║     🚀 Vansales Server is Running! 🚀     ║
╚════════════════════════════════════════════╝

  📍 Server: http://localhost:${port}

  📚 API Endpoints:
     • Users:    GET  /users
     • Products: GET  /products

  ✅ Database: Connected (PostgreSQL)
  ✅ CORS: Enabled
  ✅ Validation: Enabled

═══════════════════════════════════════════════
  `);
}
bootstrap();
