import { Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { getPrismaClient } from "@saas-gorette/database";

type CatalogServiceItem = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceInCents: number;
};

type CatalogCategory = {
  id: string;
  name: string;
  sortOrder: number;
  services: CatalogServiceItem[];
};

@Injectable()
export class CatalogService {
  async getPublicCatalog(companySlug: string, branchSlug: string) {
    const db = this.getDb();

    const company = await db.company.findUnique({
      where: { slug: companySlug },
      select: {
        id: true,
        name: true,
        slug: true
      }
    });

    if (!company) {
      throw new NotFoundException("Catalog not found.");
    }

    const branch = await db.branch.findFirst({
      where: {
        companyId: company.id,
        slug: branchSlug
      },
      select: {
        id: true,
        name: true,
        slug: true
      }
    });

    if (!branch) {
      throw new NotFoundException("Catalog not found.");
    }

    const [categories, uncategorizedServices, addons] = await db.$transaction([
      db.serviceCategory.findMany({
        where: {
          companyId: company.id,
          active: true
        },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          sortOrder: true,
          services: {
            where: { active: true },
            orderBy: [{ durationMinutes: "asc" }, { name: "asc" }],
            select: {
              id: true,
              name: true,
              description: true,
              durationMinutes: true,
              priceInCents: true
            }
          }
        }
      }),
      db.service.findMany({
        where: {
          companyId: company.id,
          active: true,
          categoryId: null
        },
        orderBy: [{ durationMinutes: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          description: true,
          durationMinutes: true,
          priceInCents: true
        }
      }),
      db.addon.findMany({
        where: {
          companyId: company.id,
          active: true
        },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          priceInCents: true
        }
      })
    ]);

    const catalogCategories: CatalogCategory[] = categories
      .map((category) => ({
        id: category.id,
        name: category.name,
        sortOrder: category.sortOrder,
        services: category.services
      }))
      .filter((category) => category.services.length > 0);

    if (uncategorizedServices.length > 0) {
      catalogCategories.push({
        id: "uncategorized",
        name: "Outros",
        sortOrder: 9999,
        services: uncategorizedServices
      });
    }

    return {
      company: {
        name: company.name,
        slug: company.slug
      },
      branch: {
        name: branch.name,
        slug: branch.slug
      },
      currency: "BRL",
      categories: catalogCategories,
      addons
    };
  }

  private getDb() {
    try {
      return getPrismaClient();
    } catch (error) {
      if (error instanceof Error && error.message.includes("DATABASE_URL")) {
        throw new ServiceUnavailableException("Database is not configured.");
      }

      throw error;
    }
  }
}
