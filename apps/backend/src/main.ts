import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import helmet from "helmet";
import * as compression from "compression";
import * as cookieParser from "cookie-parser";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security middleware
  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());

  // CORS configuration
  app.enableCors({
    origin: [
      "http://localhost:3000", // Frontend dev server
      configService.get("FRONTEND_URL", "http://localhost:3000"),
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // API prefix
  app.setGlobalPrefix("api/v1");

  // Swagger documentation
  if (configService.get("NODE_ENV") !== "production") {
    const config = new DocumentBuilder()
      .setTitle("Housing Listings API")
      .setDescription("South African Housing Listings Platform API")
      .setVersion("1.0")
      .addBearerAuth()
      .addTag("auth", "Authentication endpoints")
      .addTag("users", "User management")
      .addTag("landlords", "Landlord management")
      .addTag("listings", "Property listings")
      .addTag("photos", "Photo management")
      .addTag("subscriptions", "Subscription management")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    // With global prefix 'api/v1', this is available at '/api/v1/docs'
    SwaggerModule.setup("docs", app, document);
  }

  const port = configService.get("PORT", 4000);
  const host = configService.get("HOST", "0.0.0.0");
  await app.listen(port, host);

  console.log(`Housing Listings API running: http://${host}:${port}`);
  console.log(`Swagger docs: http://${host}:${port}/api/v1/docs`);
}

bootstrap();
