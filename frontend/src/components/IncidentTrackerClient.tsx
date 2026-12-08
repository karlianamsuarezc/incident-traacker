// Directiva de Next.js App Router: indica que este componente se ejecuta en el navegador
// (Client Component), habilitando hooks como useState y manejadores de eventos DOM.
"use client";

// Hooks y tipos de React para manejar estado local y tipar el evento de envío del formulario.
import { useState, FormEvent } from "react";

// Tipos de dominio compartidos para asegurar consistencia entre UI y llamadas al API.
import { Incident, IncidentStatus, Severity } from "@/types/incident";

// Funciones encapsuladas de comunicación HTTP con el backend.
import {
  createIncidentApi,
  fetchIncidents,
  resolveIncidentApi,
} from "@/lib/api";

// Contrato de props esperado desde el Server Component padre (page.tsx).
interface IncidentTrackerClientProps {
  // Lista inicial obtenida en el servidor para mostrar contenido rápido en la primera carga.
  initialIncidents: Incident[];
}

// Mapa de estilos Tailwind por nivel de severidad: centraliza colores de badge, punto indicador
// y etiqueta para mantener el JSX limpio y fácil de mantener.
const SEVERITY_STYLES: Record<
  Severity,
  { badge: string; dot: string; label: string }
> = {
  HIGH: {
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    label: "HIGH",
  },
  MEDIUM: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    label: "MEDIUM",
  },
  LOW: {
    badge: "border-sky-200 bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
    label: "LOW",
  },
};

// Diccionario de etiquetas en español para los botones de filtro sin alterar los valores internos
// ("ALL", "OPEN", "RESOLVED") usados en el estado y en la consulta al backend.
const FILTER_LABELS: Record<"ALL" | IncidentStatus, string> = {
  ALL: "Todas",
  OPEN: "Abiertas",
  RESOLVED: "Resueltas",
};

// Componente principal interactivo del tablero de incidencias.
export default function IncidentTrackerClient({
  initialIncidents,
}: IncidentTrackerClientProps) {
  // Lista de incidencias renderizada actualmente y pestaña de filtro activa.
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [filter, setFilter] = useState<"ALL" | IncidentStatus>("ALL");

  // Estados controlados de los campos del formulario para crear una incidencia.
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>("MEDIUM");

  // Mensajes de feedback (error/éxito) y estados de carga para evitar envíos duplicados
  // o múltiples clics simultáneos al resolver una incidencia.
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Contadores calculados de forma derivada a partir de las incidencias actualmente en estado.
  const openCount = incidents.filter((item) => item.status === "OPEN").length;
  const resolvedCount = incidents.filter(
    (item) => item.status === "RESOLVED"
  ).length;

  // Maneja el cambio entre "ALL", "OPEN" y "RESOLVED", sincronizando el filtro con el backend.
  async function handleFilterChange(nextFilter: "ALL" | IncidentStatus) {
    setFilter(nextFilter);
    setActionError(null);
    try {
      // Si el filtro es "ALL", no envía parámetro de estado para traer todas las incidencias.
      const data = await fetchIncidents(
        nextFilter === "ALL" ? undefined : nextFilter
      );
      setIncidents(data);
    } catch (err) {
      // Captura errores de red o HTTP y expone un mensaje legible en la interfaz.
      setActionError(
        err instanceof Error ? err.message : "Error al filtrar incidencias."
      );
    }
  }

  // Valida y envía el formulario para crear una nueva incidencia.
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    // Evita el comportamiento por defecto del navegador de recargar la página al hacer submit.
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // Elimina espacios en los extremos y exige al menos 5 caracteres para el título.
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 5) {
      setFormError("El título debe tener al menos 5 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Envía los datos normalizados al backend; si description queda vacía, pasa undefined.
      const created = await createIncidentApi({
        title: trimmedTitle,
        description: description.trim() || undefined,
        severity,
      });

      // Agrega la incidencia creada al inicio de la lista solo si encaja con el filtro activo.
      if (filter === "ALL" || filter === created.status) {
        setIncidents((prev) => [created, ...prev]);
      }

      // Limpia el formulario y muestra confirmación de registro exitoso.
      setTitle("");
      setDescription("");
      setSeverity("MEDIUM");
      setFormSuccess("Incidencia registrada correctamente.");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "No se pudo guardar la incidencia."
      );
    } finally {
      // Restablece el estado de envío sin importar si la petición tuvo éxito o falló.
      setIsSubmitting(false);
    }
  }

  // Marca una incidencia como RESOLVED en el servidor y actualiza la lista en pantalla.
  async function handleResolve(id: string) {
    setActionError(null);
    // Guarda el ID en curso para deshabilitar y mostrar "Resolviendo..." solo en ese botón.
    setResolvingId(id);
    try {
      const updated = await resolveIncidentApi(id);
      setIncidents((prev) => {
        // Reemplaza la incidencia antigua por la versión actualizada devuelta por el backend.
        const mapped = prev.map((item) => (item.id === id ? updated : item));
        // Si el usuario está viendo solo incidencias "OPEN", quita la que ya pasó a "RESOLVED".
        if (filter === "OPEN") {
          return mapped.filter((item) => item.status === "OPEN");
        }
        return mapped;
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Error al resolver la incidencia."
      );
    } finally {
      // Libera el bloqueo del botón al terminar la operación.
      setResolvingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Tarjetas de resumen: muestran cantidad en vista, abiertas y resueltas */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
          <p className="text-xs font-medium text-slate-500">En vista</p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
            {incidents.length}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200/80 bg-white px-4 py-3 shadow-xs">
          <p className="text-xs font-medium text-amber-800">Abiertas</p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight text-amber-900">
            {openCount}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-white px-4 py-3 shadow-xs">
          <p className="text-xs font-medium text-emerald-800">Resueltas</p>
          <p className="mt-0.5 text-2xl font-bold tracking-tight text-emerald-900">
            {resolvedCount}
          </p>
        </div>
      </div>

      {/* Formulario de creación de incidencias */}
      <form
        onSubmit={handleSubmit}
        // Desactiva la validación nativa del navegador para controlar y estilizar los mensajes en React.
        noValidate
        className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Reportar nueva incidencia
            </h2>
            <p className="text-xs text-slate-500">
              Registra fallos, alertas o bloqueos con su nivel de severidad.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {/* Campo de título (ocupa 2 columnas en pantallas sm+) */}
          <div className="sm:col-span-2">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-slate-700"
            >
              Título (mín. 5 caracteres) <span className="text-rose-600">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                // Limpia el mensaje de éxito anterior cuando el usuario empieza a escribir otra incidencia.
                if (formSuccess) setFormSuccess(null);
              }}
              placeholder="Ej. Caída de worker de notificaciones"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          {/* Selector de severidad tipado con Severity */}
          <div>
            <label
              htmlFor="severity"
              className="block text-sm font-medium text-slate-700"
            >
              Severidad
            </label>
            <select
              id="severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
        </div>

        {/* Campo opcional de descripción */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-700"
          >
            Descripción{" "}
            <span className="text-xs font-normal text-slate-400">(opcional)</span>
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contexto breve, servicio afectado o impacto observado"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
          />
        </div>

        {/* Alerta de error de validación o envío con rol semántico para accesibilidad */}
        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {formError}
          </p>
        )}

        {/* Mensaje de confirmación cuando la incidencia se crea correctamente */}
        {formSuccess && (
          <p
            role="status"
            className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
          >
            {formSuccess}
          </p>
        )}

        {/* Botón de envío con estado deshabilitado durante la petición */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/30 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Creando incidencia..." : "Crear incidencia"}
          </button>
        </div>
      </form>

      {/* Sección de filtros y listado de incidencias */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Barra de pestañas para filtrar incidencias por estado */}
          <div
            role="tablist"
            aria-label="Filtrar incidencias por estado"
            className="inline-flex rounded-xl border border-slate-200/90 bg-slate-100/90 p-1"
          >
            {(["ALL", "OPEN", "RESOLVED"] as const).map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {FILTER_LABELS[tab]}
                </button>
              );
            })}
          </div>

          {/* Contador textual con pluralización simple */}
          <span className="text-xs font-medium text-slate-500">
            Mostrando {incidents.length}{" "}
            {incidents.length === 1 ? "incidencia" : "incidencias"}
          </span>
        </div>

        {/* Error general al filtrar o resolver una incidencia */}
        {actionError && (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {actionError}
          </p>
        )}

        {/* Estado vacío cuando no hay coincidencias para el filtro actual */}
        {incidents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              No hay incidencias para mostrar
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cambia el filtro de estado o crea una nueva incidencia arriba.
            </p>
          </div>
        ) : (
          // Listado de tarjetas de incidencias
          <ul className="space-y-3">
            {incidents.map((incident) => {
              const sevStyle = SEVERITY_STYLES[incident.severity];
              const isOpen = incident.status === "OPEN";

              return (
                <li
                  key={incident.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-4 sm:p-5 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center ${
                    isOpen ? "border-slate-200/90" : "border-slate-200/70 opacity-90"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Tacha sutilmente el título si la incidencia ya está resuelta */}
                      <h3
                        className={`font-semibold text-slate-900 ${
                          !isOpen
                            ? "line-through decoration-slate-400/70 text-slate-700"
                            : ""
                        }`}
                      >
                        {incident.title}
                      </h3>

                      {/* Badge de severidad con punto de color */}
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sevStyle.badge}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${sevStyle.dot}`}
                        />
                        {sevStyle.label}
                      </span>

                      {/* Badge de estado (OPEN / RESOLVED) */}
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                          isOpen
                            ? "bg-amber-100/90 text-amber-900"
                            : "bg-emerald-100/90 text-emerald-900"
                        }`}
                      >
                        {incident.status}
                      </span>
                    </div>

                    {/* Renderiza la descripción solo si existe */}
                    {incident.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {incident.description}
                      </p>
                    )}
                  </div>

                  {/* El botón para resolver solo aparece mientras la incidencia siga abierta */}
                  {isOpen && (
                    <button
                      type="button"
                      disabled={resolvingId === incident.id}
                      onClick={() => handleResolve(incident.id)}
                      className="shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {resolvingId === incident.id
                        ? "Resolviendo..."
                        : "Marcar como RESOLVED"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}