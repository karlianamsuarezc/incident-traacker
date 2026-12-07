import { Suspense } from "react";
import { fetchIncidents } from "@/lib/api";
import { Incident } from "@/types/incident";
import IncidentTrackerClient from "@/components/IncidentTrackerClient";

async function IncidentsLoader() {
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

  if (fetchError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {fetchError} Verifica que el backend esté corriendo en{" "}
        <code className="font-mono">http://localhost:4000</code>.
      </div>
    );
  }

  return <IncidentTrackerClient initialIncidents={initialIncidents} />;
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Next.js App Router · Server + Client Components
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Incident Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Carga inicial en servidor con interactividad en cliente sin recargar la página.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
              Cargando incidencias...
            </div>
          }
        >
          <IncidentsLoader />
        </Suspense>
      </div>
    </main>
  );
}