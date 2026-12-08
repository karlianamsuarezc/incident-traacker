// Importa Suspense de React para envolver componentes asíncronos y mostrar un fallback
// mientras se resuelven datos dinámicos, evitando fallos de prerrenderizado en el build.
import { Suspense } from "react";

// Helper que consulta las incidencias al backend (usando la URL interna o pública según el entorno).
import { fetchIncidents } from "@/lib/api";

// Tipos TypeScript que describen la forma de una incidencia.
import { Incident } from "@/types/incident";

// Componente de cliente que recibe los datos iniciales y maneja filtros, 
// creación y resolución.
import IncidentTrackerClient from "@/components/IncidentTrackerClient";

// Componente asíncrono en el servidor encargado de obtener las incidencias iniciales.
async function IncidentsLoader() {
  // Arreglo vacío por defecto en caso de que la consulta falle o no haya registros.
  let initialIncidents: Incident[] = [];

  // Guarda un mensaje legible si ocurre un error al pedir los datos al backend.
  let fetchError: string | null = null;

  try {
    // Ejecuta la petición hacia la API en el servidor.
    initialIncidents = await fetchIncidents();
  } catch (err) {
    // Extrae el mensaje del error si es una instancia de Error; si no, usa un mensaje genérico.
    fetchError =
      err instanceof Error
        ? err.message
        : "Error inesperado al cargar las incidencias.";
  }

  // Si hubo error de red o de la API, renderiza una alerta clara en vez de romper toda la página.
  if (fetchError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {fetchError} Verifica que el backend esté corriendo en{" "}
        <code className="font-mono">http://localhost:4000</code>.
      </div>
    );
  }

  // Si todo salió bien, pasa las incidencias cargadas al Client Component interactivo.
  return <IncidentTrackerClient initialIncidents={initialIncidents} />;
}

// Componente principal de la ruta "/" (Server Component).
export default function HomePage() {
  return (
    // Contenedor principal a pantalla completa con fondo claro y texto oscuro.
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Contenedor centrado con ancho máximo y espaciado responsivo */}
      <div className="mx-auto max-w-4xl px-4 py-10">
        {/* Cabecera estática de la aplicación */}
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

        {/* Suspense aísla la carga asíncrona de IncidentsLoader y muestra el fallback mientras carga */}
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