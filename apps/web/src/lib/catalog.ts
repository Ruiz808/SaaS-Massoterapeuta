export type CatalogServiceItem = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceInCents: number;
};

export type CatalogCategory = {
  id: string;
  name: string;
  sortOrder: number;
  services: CatalogServiceItem[];
};

export type CatalogAddon = {
  id: string;
  name: string;
  priceInCents: number;
};

export type PublicCatalog = {
  company: {
    name: string;
    slug: string;
  };
  branch: {
    name: string;
    slug: string;
  };
  currency: "BRL";
  categories: CatalogCategory[];
  addons: CatalogAddon[];
};

export class CatalogNotFoundError extends Error {
  constructor() {
    super("Catalog not found.");
  }
}

export async function fetchPublicCatalog(
  companySlug: string,
  branchSlug: string
): Promise<PublicCatalog> {
  const apiUrl = process.env.API_URL ?? "http://127.0.0.1:4000";
  const url = new URL(
    `/v1/public/catalog/${encodeURIComponent(companySlug)}/${encodeURIComponent(branchSlug)}`,
    apiUrl
  );

  const response = await fetch(url, {
    cache: "no-store"
  });

  if (response.status === 404) {
    throw new CatalogNotFoundError();
  }

  if (!response.ok) {
    throw new Error(`Catalog API request failed with status ${response.status}.`);
  }

  return response.json() as Promise<PublicCatalog>;
}

export function formatMoney(valueInCents: number, currency: string) {
  return new Intl.NumberFormat("pt-BR", {
    currency,
    style: "currency"
  }).format(valueInCents / 100);
}
