import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Layout } from '../components/Layout';
import type { CriterionVerdict, ExecutionStatus, TechnicalSmokeRunDto } from '../types/asvp';

interface SmokeRunsProps {
  runs: TechnicalSmokeRunDto[];
}

function statusBadgeClass(status: ExecutionStatus): string {
  switch (status) {
    case 'completed':
      return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    case 'failed':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    default:
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
  }
}

function verdictBadgeClass(verdict: CriterionVerdict): string {
  switch (verdict) {
    case 'passed':
      return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    case 'failed':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    default:
      return 'bg-slate-700/60 text-slate-300 border-slate-600';
  }
}

export default function SmokeRuns({ runs }: SmokeRunsProps) {
  const [onlyFailedCriteria, setOnlyFailedCriteria] = useState(false);

  const visibleRuns = onlyFailedCriteria
    ? runs.filter((run) => run.criterion_verdict === 'failed')
    : runs;

  return (
    <Layout currentPath="/smoke-runs">
      <Head title="Smoke técnico · ASVP" />
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Corridas técnicas de smoke
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Cada corrida separa el estado técnico del job del cumplimiento del criterio evaluado.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOnlyFailedCriteria((prev) => !prev)}
            aria-pressed={onlyFailedCriteria}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            {onlyFailedCriteria ? 'Mostrar todas las corridas' : 'Filtrar criterio fallido'}
          </button>
        </div>

        {visibleRuns.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-300">
            No hay corridas que coincidan con el filtro actual.
          </div>
        ) : (
          <div className="space-y-3">
            {visibleRuns.map((run) => (
              <article
                key={run.id}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-slate-400">{run.id}</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {run.criterion_code} (rev. {run.criterion_revision}) · {run.repository_id}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-400">
                      Commit: {run.commit_sha} · Variante: {run.fixture_variant}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-medium ${statusBadgeClass(run.execution_status)}`}
                    >
                      Job: {run.execution_status}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-medium ${verdictBadgeClass(run.criterion_verdict)}`}
                    >
                      Criterio: {run.criterion_verdict}
                    </span>
                    <Link
                      href={`/smoke-runs/${run.id}`}
                      data-testid="smoke-run-detail-link"
                      className="rounded bg-slate-800 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700"
                    >
                      Ver evidencia
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
