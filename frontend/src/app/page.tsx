import { fetchIncidents } from "@/lib/api";
import { Incident } from "@/types/incident";

function SeverityBadge({ severity }: { severity: Incident["severity"] }) {
  const styles: Record<Incident["severity"], string> = {
    HIGH: "bg-red-100 text-red-800 border-red-200",
    MEDIUM: "bg-amber-100 text-amber-800 border-amber-200",
    LOW: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };

  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}

export default async function HomePage() {
  let initialIncidents: Incident[] = [];
  let fetchError: string | null = null;

  try {
    initialIncidents = await fetchIncidents();
  } catch (err) {
    fetchError =
      err instanceof Error
        ? err.message
        : "Error inesperado al cargar las incidencias.";
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Server Component · Carga inicial SSR
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          Incident Tracker
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Gestión de incidencias técnicas (API Express + Next.js App Router).
        </p>
      </header>

      {fetchError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {fetchError} Verifica que el backend esté corriendo en{" "}
          <code className="font-mono">http://localhost:4000</code>.
        </div>
      ) : initialIncidents.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
          No hay incidencias registradas todavía.
        </div>
      ) : (
        <ul className="space-y-3">
          {initialIncidents.map((incident) => (
            <li
              key={incident.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    {incident.title}
                  </h2>
                  {incident.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {incident.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <SeverityBadge severity={incident.severity} />
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                    {incident.status}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}