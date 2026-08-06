import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, RoleKey } from "../src/generated/prisma/client";

const localDatabaseHosts = ["localhost", "127.0.0.1", "::1"];

function getDatabaseUrl() {
  const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DIRECT_URL or DATABASE_URL is required to run the seed.");
  }

  const hostname = new URL(databaseUrl).hostname;
  const isLocalDatabase = localDatabaseHosts.includes(hostname);

  if (isLocalDatabase && process.env.ALLOW_LOCAL_DATABASE_SEED !== "true") {
    throw new Error(
      "Refusing to seed a local database. Set ALLOW_LOCAL_DATABASE_SEED=true if this is intentional."
    );
  }

  return databaseUrl;
}

const databaseUrl = getDatabaseUrl();
const adapter = new PrismaPg({ connectionString: databaseUrl });
const db = new PrismaClient({ adapter });

const roleNames: Record<RoleKey, string> = {
  [RoleKey.RECEPTIONIST]: "Recepcionista",
  [RoleKey.THERAPIST]: "Terapeuta",
  [RoleKey.MANAGER]: "Gerente",
  [RoleKey.ADMIN]: "Administrador"
};

const catalog = [
  {
    name: "Massagens relaxantes",
    sortOrder: 10,
    services: [
      {
        name: "Massagem relaxante",
        description: "Sessao focada em relaxamento muscular e reducao de tensao.",
        durationMinutes: 50,
        priceInCents: 16000
      },
      {
        name: "Massagem com pedras quentes",
        description: "Terapia relaxante com calor superficial e manobras suaves.",
        durationMinutes: 60,
        priceInCents: 21000
      }
    ]
  },
  {
    name: "Massagens terapeuticas",
    sortOrder: 20,
    services: [
      {
        name: "Massagem terapeutica",
        description: "Atendimento para alivio de dores e pontos de tensao.",
        durationMinutes: 50,
        priceInCents: 19000
      },
      {
        name: "Drenagem linfatica",
        description: "Tecnica manual com movimentos leves e ritmados.",
        durationMinutes: 50,
        priceInCents: 18000
      }
    ]
  }
];

const addons = [
  { name: "Aromaterapia", priceInCents: 2500 },
  { name: "Escalda-pes", priceInCents: 3500 },
  { name: "Tempo adicional de 15 minutos", priceInCents: 5000 }
];

async function main() {
  const company = await db.company.upsert({
    where: { slug: "gorette-demo" },
    update: {
      name: "Gorette Massoterapia Demo",
      document: null
    },
    create: {
      name: "Gorette Massoterapia Demo",
      slug: "gorette-demo",
      document: null
    }
  });

  const branch = await db.branch.upsert({
    where: {
      companyId_slug: {
        companyId: company.id,
        slug: "matriz"
      }
    },
    update: {
      name: "Unidade Matriz"
    },
    create: {
      companyId: company.id,
      name: "Unidade Matriz",
      slug: "matriz"
    }
  });

  await Promise.all(
    Object.entries(roleNames).map(([key, name]) =>
      db.role.upsert({
        where: {
          companyId_key: {
            companyId: company.id,
            key: key as RoleKey
          }
        },
        update: { name },
        create: {
          companyId: company.id,
          key: key as RoleKey,
          name
        }
      })
    )
  );

  for (const categoryData of catalog) {
    const category = await db.serviceCategory.upsert({
      where: {
        companyId_name: {
          companyId: company.id,
          name: categoryData.name
        }
      },
      update: {
        active: true,
        sortOrder: categoryData.sortOrder
      },
      create: {
        companyId: company.id,
        active: true,
        name: categoryData.name,
        sortOrder: categoryData.sortOrder
      }
    });

    await Promise.all(
      categoryData.services.map((service) =>
        db.service.upsert({
          where: {
            companyId_name: {
              companyId: company.id,
              name: service.name
            }
          },
          update: {
            active: true,
            categoryId: category.id,
            description: service.description,
            durationMinutes: service.durationMinutes,
            priceInCents: service.priceInCents
          },
          create: {
            companyId: company.id,
            categoryId: category.id,
            active: true,
            ...service
          }
        })
      )
    );
  }

  await Promise.all(
    addons.map((addon) =>
      db.addon.upsert({
        where: {
          companyId_name: {
            companyId: company.id,
            name: addon.name
          }
        },
        update: {
          active: true,
          priceInCents: addon.priceInCents
        },
        create: {
          companyId: company.id,
          active: true,
          ...addon
        }
      })
    )
  );

  await Promise.all(
    ["Sala 1", "Sala 2"].map((name) =>
      db.room.upsert({
        where: {
          branchId_name: {
            branchId: branch.id,
            name
          }
        },
        update: { active: true },
        create: {
          companyId: company.id,
          branchId: branch.id,
          name,
          active: true
        }
      })
    )
  );

  await Promise.all(
    ["KIT-001", "KIT-002", "KIT-003"].map((code) =>
      db.kit.upsert({
        where: {
          branchId_code: {
            branchId: branch.id,
            code
          }
        },
        update: { active: true },
        create: {
          companyId: company.id,
          branchId: branch.id,
          code,
          active: true
        }
      })
    )
  );

  console.info("Seed completed:", {
    company: company.slug,
    branch: branch.slug
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
