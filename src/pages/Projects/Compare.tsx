import { Head, Link } from '@inertiajs/react';
import { Layout } from '../../components/Layout';
import type { ProjectDto, RunComparisonDto, VerificationRunDto } from '../../types/verification';

interface ProjectsCompareProps {
  project: ProjectDto;
  availableRuns: VerificationRunDto[];
  leftRun: VerificationRunDto | null;
  rightRun: VerificationRunDto | null;
  comparison: RunComparisonDto | null;
}

export default function ProjectsCompare({
  project,
  leftRun,
  rightRun,
  comparison,
}: ProjectsCompareProps) {
  return (
    <Layout currentPath="/projects">
      <Head title={`Comparar corridas · ${project.name}`} />
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">Proyecto: {project.name}</div>
            <h1 className="mt-1 text-2xl font-bold text-white">Comparación de corridas</h1>
          </div>
          <Link
            href={`/projects/${project.id}`}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Volver al proyecto
          </Link>
        </div>

        {!leftRun || !rightRun || !comparison ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-300">
            Se necesitan al menos dos corridas en el proyecto para compararlas.
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs uppercase tracking-wider text-slate-400">Corrida A</div>
                <div className="font-mono text-xs text-slate-300">{leftRun.id}</div>
                <div className="text-sm font-semibold text-white">
                  Origen:{' '}
                  <span data-testid="compare-left-source">
                    {leftRun.criterion_version?.source_type === 'document'
                      ? 'Ticket / Documento'
                      : 'Manual'}
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-400">Commit: {leftRun.commit_sha}</div>
                <div className="text-xs text-slate-300">
                  Veredicto: <strong>{leftRun.criterion_verdict}</strong> · Duración:{' '}
                  {leftRun.duration_ms ?? 0} ms
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-2">
                <div className="text-xs uppercase tracking-wider text-slate-400">Corrida B</div>
                <div className="font-mono text-xs text-slate-300">{rightRun.id}</div>
                <div className="text-sm font-semibold text-white">
                  Origen:{' '}
                  <span data-testid="compare-right-source">
                    {rightRun.criterion_version?.source_type === 'document'
                      ? 'Ticket / Documento'
                      : 'Manual'}
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-400">
                  Commit: {rightRun.commit_sha}
                </div>
                <div className="text-xs text-slate-300">
                  Veredicto: <strong>{rightRun.criterion_verdict}</strong> · Duración:{' '}
                  {rightRun.duration_ms ?? 0} ms
                </div>
              </div>
            </div>

            <div
              data-testid="comparison-equivalence-banner"
              className={`rounded-xl border px-5 py-4 text-sm font-medium ${
                comparison.equivalent_outcomes
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              {comparison.equivalent_outcomes
                ? 'Veredictos y observaciones equivalentes entre ambas corridas, conservando la procedencia de cada entrada.'
                : 'Existen diferencias en expectativas, observaciones o veredictos entre las corridas comparadas.'}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/50">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Obligación</th>
                    <th className="px-4 py-3">Esperado A / B</th>
                    <th className="px-4 py-3">Observado A</th>
                    <th className="px-4 py-3">Observado B</th>
                    <th className="px-4 py-3">Veredicto A / B</th>
                    <th className="px-4 py-3">Coincidencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200">
                  {comparison.rows.map((row) => (
                    <tr key={row.obligation_code}>
                      <td className="px-4 py-3 font-medium">
                        <div className="font-mono">{row.obligation_code}</div>
                        <div className="text-slate-400">{row.label}</div>
                      </td>
                      <td className="px-4 py-3">{row.left_expected ?? '—'}</td>
                      <td className="px-4 py-3">{row.left_observed ?? '—'}</td>
                      <td className="px-4 py-3">{row.right_observed ?? '—'}</td>
                      <td className="px-4 py-3 font-mono">
                        {row.left_verdict ?? '—'} / {row.right_verdict ?? '—'}
                      </td>
                      <td className="px-4 py-3">{row.matches ? 'Equivalente' : 'Difiere'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </Layout>
  );
}
