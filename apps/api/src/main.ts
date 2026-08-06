import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";
import type { AppEnv } from "./config/env";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: true
    })
  );

  const config = app.get<ConfigService<AppEnv, true>>(ConfigService);
  const corsOrigin = config.get("CORS_ORIGIN", { infer: true });

  app.setGlobalPrefix("v1");
  app.enableCors({
    credentials: true,
    origin: corsOrigin ? corsOrigin.split(",").map((origin) => origin.trim()) : true
  });
  app.enableShutdownHooks();

  const host = config.get("HOST", { infer: true });
  const port = config.get("PORT", { infer: true });

  await app.listen(port, host);
  Logger.log(`API listening on http://${host}:${port}`, "Bootstrap");
}

void bootstrap();
