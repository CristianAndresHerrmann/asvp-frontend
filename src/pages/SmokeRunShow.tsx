import { Head, Link } from '@inertiajs/react';
import { Layout } from '../components/Layout';
import type { EvidenceIntegrityDto, TechnicalSmokeRunDto } from '../types/asvp';

interface SmokeRunShowProps {
  run: TechnicalSmokeRunDto;
  evidenceIntegrity: EvidenceIntegrityDto;
}

export default function SmokeRunShow({ run, evidenceIntegrity }: SmokeRunShowProps) {
  return (
    <Layout currentPath="/smoke-runs">
      <Head title={`Corrida ${run.id} · ASVP`} />
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-xs text-slate-400">ID de corrida: {run.id}</div>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {run.criterion_code} · Revisión {run.criterion_revision}
            </h1>
          </div>
          <Link
            href="/smoke-runs"
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Volver al listado
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-200">Estado técnico vs Veredicto</h2>
            <div className="text-sm" data-testid="run-execution-status">
              Estado técnico del job: <strong className="font-mono">{run.execution_status}</strong>
            </div>
            <div className="text-sm" data-testid="run-criterion-verdict">
              Cumplimiento del criterio:{' '}
              <strong className="font-mono">{run.criterion_verdict}</strong>
            </div>
            {run.verdict_reason && (
              <p className="text-xs text-slate-300">Detalle: {run.verdict_reason}</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-200">Revisión y fixture</h2>
            <div className="text-xs text-slate-300">Repositorio: {run.repository_id}</div>
            <div className="font-mono text-xs text-slate-300 break-all">
              Commit: {run.commit_sha}
            </div>
            <div className="text-xs text-slate-400">
              Fixture v{run.fixture_version} · Datos {run.fixture_data_version} · Variante{' '}
              {run.fixture_variant}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Evidencia persistente</h2>
            <span
              data-testid="evidence-integrity-badge"
              className={`rounded px-2.5 py-0.5 text-xs font-medium ${
                evidenceIntegrity.exists && evidenceIntegrity.matches_stored_hash
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-rose-500/20 text-rose-300'
              }`}
            >
              {evidenceIntegrity.exists && evidenceIntegrity.matches_stored_hash
                ? 'Integridad verificada'
                : 'Integridad inválida o faltante'}
            </span>
          </div>
          <div className="font-mono text-xs text-slate-300">
            Disco: {run.evidence_disk} · Ruta: {run.evidence_path ?? 'N/A'}
          </div>
          <div className="font-mono text-xs text-slate-400 break-all">
            SHA-256 guardado: {evidenceIntegrity.stored_sha256 ?? 'N/A'}
          </div>
          <div className="font-mono text-xs text-slate-400 break-all">
            SHA-256 recalculado: {evidenceIntegrity.computed_sha256 ?? 'N/A'}
          </div>
          <div className="text-xs text-slate-400">
            Tamaño: {evidenceIntegrity.computed_size_bytes ?? 0} bytes
          </div>
        </div>
      </section>
    </Layout>
  );
}
