import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { FormEvent } from 'react';
import { Layout } from '../../components/Layout';
import type { EvidenceIntegrityDto } from '../../types/asvp';
import type { RunEvidenceDto, VerificationRunDto } from '../../types/verification';

interface RunsShowProps {
  run: VerificationRunDto;
  evidenceIntegrityById: Record<string, EvidenceIntegrityDto>;
  flash?: { status?: string | null; warning?: string | null };
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
    case 'blocked':
      return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    case 'failed':
      return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    default:
      return 'bg-slate-700/60 text-slate-300 border-slate-600';
  }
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

function coverageBadgeClass(coverage: string): string {
  switch (coverage) {
    case 'covered':
      return 'border-sky-500/40 bg-sky-500/15 text-sky-300';
    case 'blocked':
      return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
    default:
      return 'border-slate-700 bg-slate-800 text-slate-300';
  }
}

const CONTROL_ORDER = ['coupon_sequential', 'technical_suite', 'authorization', 'dependencies'];

function controlTitle(controlKey: string): string {
  switch (controlKey) {
    case 'coupon_sequential':
      return 'Funcional y robustez ante reintento secuencial';
    case 'technical_suite':
      return 'Suite técnica';
    case 'authorization':
      return 'Autorización';
    case 'dependencies':
      return 'Dependencias';
    default:
      return controlKey;
  }
}

export default function RunsShow({ run, evidenceIntegrityById, flash }: RunsShowProps) {
  const isInFlight = run.execution_status === 'queued' || run.execution_status === 'running';

  useEffect(() => {
    if (!isInFlight) {
      return;
    }

    const timer = window.setInterval(() => {
      router.reload({ only: ['run', 'evidenceIntegrityById'] });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [isInFlight]);

  const importForm = useForm<{ report_json: string; report_file: File | null }>({
    report_json: '',
    report_file: null,
  });

  function handleImportSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    importForm.post(`/runs/${run.id}/evidences/import`, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => importForm.reset('report_json', 'report_file'),
    });
  }

  const evidencesById: Record<string, RunEvidenceDto> = {};
  for (const ev of run.evidences ?? []) {
    evidencesById[ev.id] = ev;
  }

  const obligations = run.obligation_results ?? [];
  const passedObligations = obligations.filter((o) => o.verdict === 'passed').length;
  const summaryLine = `${passedObligations} de ${obligations.length} obligaciones aprobadas.`;
  const showSeparateCount =
    obligations.length > 0 &&
    (!run.verdict_reason || !run.verdict_reason.startsWith(summaryLine.slice(0, -1)));

  const orderedControls = [...(run.controls ?? [])].sort((a, b) => {
    const idxA = CONTROL_ORDER.indexOf(a.control_key);
    const idxB = CONTROL_ORDER.indexOf(b.control_key);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  const showTopStatusFlash =
    Boolean(flash?.status) &&
    (isInFlight || flash?.status !== 'Verificación encolada para ejecución en worker.');

  const isImportFlashStatus =
    Boolean(flash?.status) && flash?.status?.toLowerCase().includes('reporte de suite');
  const isImportFlashWarning =
    Boolean(flash?.warning) && flash?.warning?.toLowerCase().includes('discrepancia');

  return (
    <Layout currentPath="/projects">
      <Head title={`Informe ${run.id} · ASVP`} />
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-mono text-xs text-slate-400">
              Proyecto: {run.project?.name ?? run.project_id} · Corrida: {run.id}
            </div>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {run.criterion_version?.code ?? 'CUP-01'} · Revisión{' '}
              {run.criterion_version?.revision ?? 1}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/runs/${run.id}/manifest`}
              data-testid="download-manifest-link"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Descargar manifiesto JSON
            </a>
            <Link
              href={`/projects/${run.project_id}/runs/create?clone_from=${run.id}`}
              data-testid="clone-run-link"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Preparar nueva corrida con esta configuración
            </Link>
            <Link
              href={`/projects/${run.project_id}`}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Volver al proyecto
            </Link>
          </div>
        </div>

        {showTopStatusFlash && flash?.status && (
          <div
            data-testid="flash-status"
            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            {flash.status}
          </div>
        )}

        {flash?.warning && (
          <div
            data-testid="flash-warning"
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
          >
            {flash.warning}
          </div>
        )}

        {isInFlight && (
          <div
            data-testid="run-in-flight-banner"
            className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-sm text-sky-200"
          >
            Ejecución en curso en el worker ({run.execution_status}). Actualizando
            automáticamente...
          </div>
        )}

        {/* Cabecera: Estado vs Veredicto y Revisión */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-200">
              Estado de ejecución vs Veredicto funcional
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <span
                data-testid="run-execution-status"
                className={`rounded border px-2.5 py-1 text-xs font-medium ${statusBadgeClass(run.execution_status)}`}
              >
                Ejecución: {run.execution_status}
              </span>
              <span
                data-testid="run-criterion-verdict"
                className={`rounded border px-2.5 py-1 text-xs font-medium ${verdictBadgeClass(run.criterion_verdict)}`}
              >
                Criterio: {run.criterion_verdict}
              </span>
            </div>
            {showSeparateCount && <div className="text-xs text-slate-300">{summaryLine}</div>}
            {run.verdict_reason && (
              <p className="text-xs text-slate-300" data-testid="run-verdict-reason">
                {run.verdict_reason}
              </p>
            )}
            <div className="text-xs text-slate-400" data-testid="run-metrics">
              Duración: {run.duration_ms ?? 0} ms · Evidencia: {run.evidence_total_bytes} bytes ·
              Gasto externo: USD {run.external_cost_usd}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-200">
              Revisión, entorno y procedencia
            </h2>
            <div className="text-xs text-slate-300">Repositorio: {run.repository_id}</div>
            <div
              className="font-mono text-xs text-slate-300 break-all"
              data-testid="run-commit-sha"
            >
              Commit: {run.commit_sha}
            </div>
            <div className="text-xs text-slate-400">
              Perfil: {run.environment_profile} · Fixture v{run.fixture_version} · Datos{' '}
              {run.fixture_data_version} · Variante {run.fixture_variant}
            </div>
            {run.criterion_version && (
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 space-y-1">
                <div data-testid="criterion-source-type">
                  Origen del criterio:{' '}
                  <strong>
                    {run.criterion_version.source_type === 'document'
                      ? 'Ticket / Documento'
                      : 'Manual'}
                  </strong>{' '}
                  · Confirmado por: {run.criterion_version.confirmed_by ?? 'Sin confirmar'}
                </div>
                {run.criterion_version.source_reference && (
                  <div className="text-slate-400">
                    Fuente: {run.criterion_version.source_reference} (
                    {run.criterion_version.source_revision ?? 'sin revisión'})
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tabla de obligaciones */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="border-b border-slate-800 px-5 py-3">
            <h2 className="text-sm font-semibold text-white">Obligaciones verificadas</h2>
          </div>
          {obligations.length === 0 ? (
            <div className="p-5 text-xs text-slate-400">
              Aún no hay resultados por obligación registrados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Obligación</th>
                    <th className="px-4 py-3">Esperado</th>
                    <th className="px-4 py-3">Observado</th>
                    <th className="px-4 py-3">Veredicto</th>
                    <th className="px-4 py-3">Evidencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-200">
                  {obligations.map((ob) => (
                    <tr key={ob.id} data-testid={`obligation-row-${ob.obligation_code}`}>
                      <td className="px-4 py-3">
                        <div className="font-mono font-semibold text-white">
                          {ob.obligation_code}
                        </div>
                        <div className="text-slate-400">{ob.label}</div>
                      </td>
                      <td className="px-4 py-3">{ob.expected_spec.expected_display}</td>
                      <td className="px-4 py-3">
                        {ob.observed_value?.display ?? 'Sin observación'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[11px] ${verdictBadgeClass(ob.verdict)}`}
                        >
                          {ob.verdict}
                        </span>
                        {ob.reason && (
                          <div className="mt-1 text-[11px] text-slate-400">{ob.reason}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ob.evidence_ids.map((evId) => {
                            const ev = evidencesById[evId];
                            if (!ev) {
                              return null;
                            }
                            return (
                              <a
                                key={evId}
                                href={`#evidence-${ev.evidence_code}`}
                                className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-emerald-300 hover:bg-slate-700"
                              >
                                {ev.evidence_code}
                              </a>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cobertura por dimensión */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Cobertura de la revisión</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {orderedControls.map((control) => (
              <div
                key={control.id}
                data-testid={`coverage-control-${control.control_key}`}
                className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">
                    {controlTitle(control.control_key)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] ${coverageBadgeClass(control.coverage_status)}`}
                    >
                      {control.coverage_status}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] ${verdictBadgeClass(control.control_verdict)}`}
                    >
                      {control.control_verdict}
                    </span>
                  </div>
                </div>
                {control.summary && <p className="text-slate-400">{control.summary}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Importar evidencia de suite técnica */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Importar evidencia de suite técnica
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Adjuntá o pegá un reporte JSON de suite técnica. Si el{' '}
              <span className="font-mono">commit_sha</span> difiere del evaluado en esta corrida, se
              registrará la discrepancia y la cobertura de suite técnica seguirá pendiente.
            </p>
          </div>

          <form onSubmit={handleImportSubmit} className="space-y-3">
            <div>
              <label htmlFor="report_json" className="block text-xs font-medium text-slate-300">
                Contenido JSON del reporte
              </label>
              <textarea
                id="report_json"
                rows={4}
                value={importForm.data.report_json}
                onChange={(e) => importForm.setData('report_json', e.target.value)}
                data-testid="import-report-json-input"
                placeholder='{"schema_version":"1.0.0","tool":"fixture-phpunit","scope":"coupon-suite","commit_sha":"...","status":"passed","summary":{"total":5,"passed":5,"failed":0}}'
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              />
              {importForm.errors.report_json && (
                <p className="mt-1 text-xs text-rose-400">{importForm.errors.report_json}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => importForm.setData('report_file', e.target.files?.[0] ?? null)}
                className="text-xs text-slate-300"
              />
              <button
                type="submit"
                disabled={importForm.processing}
                data-testid="import-report-submit"
                className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50"
              >
                Importar evidencia
              </button>
            </div>

            {isImportFlashStatus && flash?.status && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                {flash.status}
              </div>
            )}
            {isImportFlashWarning && flash?.warning && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {flash.warning}
              </div>
            )}
          </form>
        </div>

        {/* Evidencias capturadas e integridad */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">Evidencias e integridad SHA-256</h2>
          {(run.evidences ?? []).length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 text-xs text-slate-400">
              No hay artefactos de evidencia persistidos todavía.
            </div>
          ) : (
            <div className="space-y-3">
              {(run.evidences ?? []).map((ev) => {
                const integrity = evidenceIntegrityById[ev.id];
                const integrityOk = Boolean(integrity?.exists && integrity?.matches_stored_hash);
                const summaryText =
                  typeof ev.observation_summary.summary_text === 'string'
                    ? ev.observation_summary.summary_text
                    : JSON.stringify(ev.observation_summary);

                return (
                  <article
                    key={ev.id}
                    id={`evidence-${ev.evidence_code}`}
                    data-testid={`evidence-card-${ev.evidence_code}`}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-white">
                        <span className="font-mono text-emerald-300">{ev.evidence_code}</span> ·{' '}
                        {ev.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          data-testid={`evidence-compat-${ev.evidence_code}`}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                            ev.revision_compatibility === 'compatible'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {ev.revision_compatibility === 'compatible'
                            ? 'Commit compatible'
                            : 'Commit incompatible'}
                        </span>
                        <span
                          data-testid={`evidence-integrity-${ev.evidence_code}`}
                          className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                            integrityOk
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {integrityOk ? 'Integridad verificada' : 'Integridad faltante'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-200">{summaryText}</p>
                    {ev.incompatibility_reason && (
                      <p className="text-xs text-amber-300">{ev.incompatibility_reason}</p>
                    )}

                    <div className="font-mono text-[11px] text-slate-400 break-all">
                      Commit reportado: {ev.reported_commit_sha} · Ruta: {ev.storage_path} ·{' '}
                      {ev.size_bytes} bytes · SHA-256: {ev.sha256}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
