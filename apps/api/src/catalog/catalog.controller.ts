import { BadRequestException, Controller, Get, Param } from "@nestjs/common";
import { z } from "zod";
import { CatalogService } from "./catalog.service";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

function parseSlug(value: string, label: string) {
  const result = slugSchema.safeParse(value);

  if (!result.success) {
    throw new BadRequestException(`${label} invalido.`);
  }

  return result.data;
}

@Controller("public/catalog")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get(":companySlug/:branchSlug")
  getCatalog(@Param("companySlug") companySlug: string, @Param("branchSlug") branchSlug: string) {
    return this.catalogService.getPublicCatalog(
      parseSlug(companySlug, "companySlug"),
      parseSlug(branchSlug, "branchSlug")
    );
  }
}
