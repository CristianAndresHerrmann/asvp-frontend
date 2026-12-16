import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Layout } from '../../components/Layout';
import type { ProjectDto, VerificationRunDto } from '../../types/verification';

interface ProjectsShowProps {
  project: ProjectDto;
  runs: VerificationRunDto[];
}

function verdictBadgeClass(verdict: string): string {
  switch (verdict) {
    case 'passed':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    case 'failed':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    case 'blocked':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    default:
      return 'bg-slate-700/60 text-slate-300 border-slate-600';
  }
}

export default function ProjectsShow({ project, runs }: ProjectsShowProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function toggleSelection(runId: string) {
    setSelectedIds((prev) => {
      if (prev.includes(runId)) {
        return prev.filter((id) => id !== runId);
      }
      if (prev.length >= 2) {
        return [...prev.slice(1), runId];
      }
      return [...prev, runId];
    });
  }

  const compareHref =
    selectedIds.length === 2
      ? `/projects/${project.id}/compare?left=${selectedIds[0]}&right=${selectedIds[1]}`
      : `/projects/${project.id}/compare`;

  return (
    <Layout currentPath="/projects">
      <Head title={`${project.name} · ASVP`} />
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-slate-400">Repo: {project.repository_id}</div>
            <h1 className="mt-1 text-2xl font-bold text-white">{project.name}</h1>
            {project.description && (
              <p className="mt-1 text-sm text-slate-300">{project.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {runs.length >= 2 && (
              <Link
                href={compareHref}
                data-testid="compare-runs-link"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                {selectedIds.length === 2
                  ? 'Comparar 2 corridas seleccionadas'
                  : 'Comparar últimas corridas'}
              </Link>
            )}
            <Link
              href={`/projects/${project.id}/runs/create`}
              data-testid="new-verification-link"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              Nueva verificación
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-200">Historial de corridas</h2>
          {runs.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              Este proyecto aún no tiene verificaciones registradas.
            </div>
          ) : (
            <div className="space-y-3">
              {runs.map((run) => (
                <article
                  key={run.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      aria-label={`Seleccionar corrida ${run.id} para comparar`}
                      checked={selectedIds.includes(run.id)}
                      onChange={() => toggleSelection(run.id)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-slate-600 bg-slate-950"
                    />
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-slate-400">{run.id}</div>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {run.criterion_version?.code ?? 'CUP-01'} (rev.{' '}
                        {run.criterion_version?.revision ?? 1}) · Origen:{' '}
                        {run.criterion_version?.source_type === 'document'
                          ? 'Ticket / Documento'
                          : 'Manual'}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-slate-400 break-all">
                        Commit: {run.commit_sha} · Variante: {run.fixture_variant}
                        {run.duration_ms !== null ? ` · ${run.duration_ms} ms` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-xs text-slate-200">
                      Ejecución: {run.execution_status}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-medium ${verdictBadgeClass(run.criterion_verdict)}`}
                    >
                      Veredicto: {run.criterion_verdict}
                    </span>
                    <Link
                      href={
                        run.execution_status === 'draft'
                          ? `/runs/${run.id}/edit`
                          : `/runs/${run.id}`
                      }
                      data-testid={`run-link-${run.id}`}
                      className="rounded bg-slate-800 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700"
                    >
                      {run.execution_status === 'draft' ? 'Editar borrador' : 'Ver informe'}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
