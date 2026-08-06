import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { CatalogModule } from "./catalog/catalog.module";
import { validateEnv } from "./config/env";
import { HealthController } from "./health/health.controller";

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [".env", "../../.env"],
      isGlobal: true,
      validate: validateEnv
    }),
    CatalogModule
  ],
  controllers: [AppController, HealthController]
})
export class AppModule {}
