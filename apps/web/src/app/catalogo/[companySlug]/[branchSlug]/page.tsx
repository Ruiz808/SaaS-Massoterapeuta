import { Clock, MapPin, PlusCircle, ShoppingBag } from "lucide-react";
import { notFound } from "next/navigation";
import {
  CatalogNotFoundError,
  fetchPublicCatalog,
  formatMoney,
  type PublicCatalog
} from "../../../../lib/catalog";

export const dynamic = "force-dynamic";

type CatalogPageProps = {
  params: Promise<{
    companySlug: string;
    branchSlug: string;
  }>;
};

export default async function CatalogPage({ params }: CatalogPageProps) {
  const { companySlug, branchSlug } = await params;

  try {
    const catalog = await fetchPublicCatalog(companySlug, branchSlug);

    return <CatalogView catalog={catalog} />;
  } catch (error) {
    if (error instanceof CatalogNotFoundError) {
      notFound();
    }

    return <CatalogUnavailable />;
  }
}

function CatalogView({ catalog }: Readonly<{ catalog: PublicCatalog }>) {
  const serviceCount = catalog.categories.reduce(
    (total, category) => total + category.services.length,
    0
  );

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--line)] bg-[var(--panel)]">
        <div className="mx-auto grid max-w-3xl gap-4 px-5 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--muted)]">Cardapio digital</p>
              <h1 className="mt-1 text-2xl font-semibold">{catalog.company.name}</h1>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-[var(--accent)] text-white">
              <ShoppingBag size={22} aria-hidden="true" />
            </div>
          </div>

          <div className="grid gap-2 text-sm text-[var(--muted)] sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <MapPin size={17} aria-hidden="true" />
              {catalog.branch.name}
            </p>
            <p>{serviceCount} servicos disponiveis</p>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-3xl gap-5 px-5 py-5">
        {catalog.categories.map((category) => (
          <section key={category.id}>
            <h2 className="mb-3 text-lg font-semibold">{category.name}</h2>
            <div className="grid gap-3">
              {category.services.map((service) => (
                <article
                  className="rounded-md border border-[var(--line)] bg-[var(--panel)] p-4"
                  key={service.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{service.name}</h3>
                      {service.description ? (
                        <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
                          {service.description}
                        </p>
                      ) : null}
                    </div>
                    <strong className="whitespace-nowrap text-sm">
                      {formatMoney(service.priceInCents, catalog.currency)}
                    </strong>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]">
                    <Clock size={16} aria-hidden="true" />
                    {service.durationMinutes} min
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </section>

      {catalog.addons.length > 0 ? (
        <section className="mx-auto max-w-3xl px-5 pb-8">
          <div className="rounded-md border border-[var(--line)] bg-[var(--panel)] p-4">
            <h2 className="text-lg font-semibold">Adicionais</h2>
            <div className="mt-3 grid gap-2">
              {catalog.addons.map((addon) => (
                <div
                  className="flex items-center justify-between gap-4 rounded-md bg-[var(--panel-strong)] px-3 py-3 text-sm"
                  key={addon.id}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <PlusCircle size={16} aria-hidden="true" />
                    {addon.name}
                  </span>
                  <strong>{formatMoney(addon.priceInCents, catalog.currency)}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}

function CatalogUnavailable() {
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <section className="w-full max-w-md rounded-md border border-[var(--line)] bg-[var(--panel)] p-5">
        <p className="text-sm font-semibold text-[var(--muted)]">Cardapio indisponivel</p>
        <h1 className="mt-2 text-xl font-semibold">Tente novamente em instantes</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          A unidade ainda nao conseguiu carregar os servicos. A recepcao pode ajudar com o pedido.
        </p>
      </section>
    </main>
  );
}
