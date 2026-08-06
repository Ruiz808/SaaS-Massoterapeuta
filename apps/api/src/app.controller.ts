import { Controller, Get } from "@nestjs/common";

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      name: "SaaS Gorette API",
      status: "running"
    };
  }
}
