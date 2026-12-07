"use client";

import { useState, FormEvent } from "react";
import { Incident, IncidentStatus, Severity } from "@/types/incident";
import {
  createIncidentApi,
  fetchIncidents,
  resolveIncidentApi,
} from "@/lib/api";

interface IncidentTrackerClientProps {
  initialIncidents: Incident[];
}

export default function IncidentTrackerClient({
  initialIncidents,
}: IncidentTrackerClientProps) {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [filter, setFilter] = useState<"ALL" | IncidentStatus>("ALL");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<Severity>("MEDIUM");

  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  async function handleFilterChange(nextFilter: "ALL" | IncidentStatus) {
    setFilter(nextFilter);
    setActionError(null);
    try {
      const data = await fetchIncidents(
        nextFilter === "ALL" ? undefined : nextFilter
      );
      setIncidents(data);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Error al filtrar incidencias."
      );
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 5) {
      setFormError("El título debe tener al menos 5 caracteres.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createIncidentApi({
        title: trimmedTitle,
        description: description.trim() || undefined,
        severity,
      });

      if (filter === "ALL" || filter === created.status) {
        setIncidents((prev) => [created, ...prev]);
      }

      setTitle("");
      setDescription("");
      setSeverity("MEDIUM");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "No se pudo guardar la incidencia."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResolve(id: string) {
    setActionError(null);
    setResolvingId(id);
    try {
      const updated = await resolveIncidentApi(id);
      setIncidents((prev) => {
        const mapped = prev.map((item) => (item.id === id ? updated : item));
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
      setResolvingId(null);
    }
  }

  return (
    <div className="space-y-8">
      {/* Formulario de creación */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
      >
        <h2 className="text-base font-semibold text-slate-900">
          Nueva incidencia
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="title"
              className="block text-sm font-medium text-slate-700"
            >
              Título (mín. 5 caracteres) *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Caída de worker de notificaciones"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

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
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-700"
          >
            Descripción (opcional)
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contexto breve o impacto observado"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
          />
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Creando..." : "Crear incidencia"}
        </button>
      </form>

      {/* Filtros y listado */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(["ALL", "OPEN", "RESOLVED"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleFilterChange(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === tab
                    ? "bg-slate-900 text-white"
                    : "bg-slate-200/70 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500">
            Mostrando {incidents.length} incidencia(s)
          </span>
        </div>

        {actionError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {actionError}
          </p>
        )}

        {incidents.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
            No hay incidencias para el filtro seleccionado.
          </div>
        ) : (
          <ul className="space-y-3">
            {incidents.map((incident) => (
              <li
                key={incident.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {incident.title}
                    </h3>
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {incident.severity}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                        incident.status === "OPEN"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {incident.status}
                    </span>
                  </div>
                  {incident.description && (
                    <p className="mt-1 text-sm text-slate-600">
                      {incident.description}
                    </p>
                  )}
                </div>

                {incident.status === "OPEN" && (
                  <button
                    type="button"
                    disabled={resolvingId === incident.id}
                    onClick={() => handleResolve(incident.id)}
                    className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {resolvingId === incident.id
                      ? "Resolviendo..."
                      : "Marcar como RESOLVED"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}