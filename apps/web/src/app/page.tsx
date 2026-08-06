import {
  Activity,
  CircleDollarSign,
  ClipboardCheck,
  ExternalLink,
  QrCode,
  ShieldCheck
} from "lucide-react";
import { orderStatuses } from "@saas-gorette/domain";
import Link from "next/link";

const workflow = [
  "QR Code",
  "Anamnese",
  "Consentimento",
  "Pagamento",
  "Fila",
  "Sessao",
  "Limpeza",
  "Assinatura"
];

const queue = [
  {
    code: "GRT-1024",
    customer: "Cliente balcão",
    service: "Massagem relaxante 30 min",
    status: "WAITING_THERAPIST"
  },
  {
    code: "GRT-1025",
    customer: "Cliente QR",
    service: "Massoterapia 60 min",
    status: "ANAMNESIS_PENDING"
  },
  {
    code: "GRT-1026",
    customer: "Cliente sala 2",
    service: "Drenagem 45 min",
    status: "CLEANING_PENDING"
  }
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-[var(--line)] bg-[var(--panel)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="text-sm font-medium text-[var(--muted)]">Operação</p>
            <h1 className="text-2xl font-semibold">SaaS Gorette</h1>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-[var(--line)] px-3 py-2 text-sm">
            <ShieldCheck size={18} aria-hidden="true" />
            MVP seguro
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 lg:grid-cols-[1.8fr_1fr]">
        <div className="rounded-md border border-[var(--line)] bg-[var(--panel)]">
          <div className="border-b border-[var(--line)] px-5 py-4">
            <h2 className="text-lg font-semibold">Fila operacional</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Pedidos pagos, anamneses pendentes e limpeza aparecem no mesmo quadro de controle.
            </p>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {queue.map((item) => (
              <article
                className="grid gap-3 px-5 py-4 md:grid-cols-[110px_1fr_190px] md:items-center"
                key={item.code}
              >
                <strong className="text-sm">{item.code}</strong>
                <div>
                  <p className="font-medium">{item.customer}</p>
                  <p className="text-sm text-[var(--muted)]">{item.service}</p>
                </div>
                <span className="rounded-md bg-[var(--panel-strong)] px-3 py-2 text-center text-xs font-semibold">
                  {item.status}
                </span>
              </article>
            ))}
          </div>
        </div>

        <aside className="rounded-md border border-[var(--line)] bg-[var(--panel)]">
          <div className="border-b border-[var(--line)] px-5 py-4">
            <h2 className="text-lg font-semibold">MVP</h2>
          </div>
          <div className="grid gap-4 p-5">
            <Metric icon={<QrCode size={20} />} label="Entrada" value="QR Code" />
            <Metric icon={<CircleDollarSign size={20} />} label="Gateway" value="Pagar.me" />
            <Metric
              icon={<ClipboardCheck size={20} />}
              label="Anamnese"
              value="Antes do checkout"
            />
            <Metric
              icon={<Activity size={20} />}
              label="Estados"
              value={`${orderStatuses.length} do pedido`}
            />
            <Link
              className="flex items-center justify-between gap-3 rounded-md border border-[var(--line)] bg-[var(--panel-strong)] p-3 text-sm font-semibold"
              href="/catalogo/gorette-demo/matriz"
            >
              Abrir catalogo demo
              <ExternalLink size={17} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-8">
        <div className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-5 py-4">
          <h2 className="text-lg font-semibold">Fluxo principal</h2>
          <div className="mt-4 grid gap-2 md:grid-cols-4 lg:grid-cols-8">
            {workflow.map((step) => (
              <div
                className="min-h-20 rounded-md border border-[var(--line)] bg-[var(--panel-strong)] p-3 text-sm font-medium"
                key={step}
              >
                {step}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Metric({
  icon,
  label,
  value
}: Readonly<{
  icon: React.ReactNode;
  label: string;
  value: string;
}>) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-[var(--line)] p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent)] text-white">
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase text-[var(--muted)]">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
