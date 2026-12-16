import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Layout } from '../../components/Layout';
import type { ObligationSpecDto, ProjectDto, VerificationRunDto } from '../../types/verification';

interface RunDefaults {
  criterion_code: string;
  statement_text: string;
  obligations_spec: ObligationSpecDto[];
  document_template: {
    code: string;
    source_reference: string;
    source_revision: string;
    source_excerpt: string;
    statement_text: string;
    obligations_spec: ObligationSpecDto[];
  };
  environment_profile: string;
  fixture_variant: string;
}

interface RunsCreateProps {
  project: ProjectDto;
  run: VerificationRunDto | null;
  clonedFrom: VerificationRunDto | null;
  defaults: RunDefaults;
  flash?: { status?: string | null; warning?: string | null };
}

export default function RunsCreate({ project, run, clonedFrom, defaults, flash }: RunsCreateProps) {
  const seedRun = run ?? clonedFrom;
  const seedCriterion = seedRun?.criterion_version;

  const { data, setData, post, put, processing, errors, transform } = useForm({
    action: 'launch' as 'draft' | 'launch',
    repository_id: seedRun?.repository_id ?? project.repository_id,
    commit_sha: seedRun?.commit_sha ?? '',
    environment_profile: seedRun?.environment_profile ?? defaults.environment_profile,
    fixture_variant: seedRun?.fixture_variant ?? defaults.fixture_variant,
    criterion_code: seedCriterion?.code ?? defaults.criterion_code,
    source_type: (seedCriterion?.source_type ?? 'manual') as 'manual' | 'document',
    source_reference: seedCriterion?.source_reference ?? '',
    source_revision: seedCriterion?.source_revision ?? '',
    source_excerpt: seedCriterion?.source_excerpt ?? '',
    statement_text: seedCriterion?.statement_text ?? defaults.statement_text,
    confirmed_by: seedCriterion?.confirmed_by ?? '',
    obligations_spec: seedCriterion?.obligations_spec ?? defaults.obligations_spec,
  });

  function submitWithAction(targetAction: 'draft' | 'launch') {
    transform((current) => ({
      ...current,
      action: targetAction,
    }));

    if (run !== null) {
      put(`/runs/${run.id}`);
    } else {
      post(`/projects/${project.id}/runs`);
    }
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    submitWithAction('launch');
  }

  function loadDemoTicketTemplate() {
    setData((prev) => ({
      ...prev,
      source_type: 'document',
      criterion_code: defaults.document_template.code,
      source_reference: defaults.document_template.source_reference,
      source_revision: defaults.document_template.source_revision,
      source_excerpt: defaults.document_template.source_excerpt,
      statement_text: defaults.document_template.statement_text,
      obligations_spec: defaults.document_template.obligations_spec,
    }));
  }

  function toggleObligationAuthorized(index: number) {
    setData(
      'obligations_spec',
      data.obligations_spec.map((item, idx) =>
        idx === index ? { ...item, authorized: !item.authorized } : item,
      ),
    );
  }

  function updateExpectedDisplay(index: number, value: string) {
    setData(
      'obligations_spec',
      data.obligations_spec.map((item, idx) =>
        idx === index ? { ...item, expected_display: value } : item,
      ),
    );
  }

  return (
    <Layout currentPath="/projects">
      <Head title={`Nueva verificación · ${project.name}`} />
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">Proyecto: {project.name}</div>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {run !== null ? 'Editar borrador de verificación' : 'Nueva verificación'}
            </h1>
          </div>
          <Link
            href={`/projects/${project.id}`}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Volver al proyecto
          </Link>
        </div>

        {flash?.status && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            {flash.status}
          </div>
        )}

        {clonedFrom && (
          <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-xs text-sky-200">
            Configuración precargada desde la corrida{' '}
            <span className="font-mono">{clonedFrom.id}</span>. Al ejecutar se creará una nueva
            corrida independiente.
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-6">
          {/* 1. Origen del criterio */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-white">
                1. Origen y procedencia del criterio
              </h2>
              <button
                type="button"
                onClick={loadDemoTicketTemplate}
                data-testid="load-demo-ticket-btn"
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Cargar ticket demo CUP-01 (rev. 1)
              </button>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                <input
                  type="radio"
                  name="source_type"
                  value="manual"
                  checked={data.source_type === 'manual'}
                  onChange={() => setData('source_type', 'manual')}
                  data-testid="source-type-manual"
                />
                Entrada manual
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
                <input
                  type="radio"
                  name="source_type"
                  value="document"
                  checked={data.source_type === 'document'}
                  onChange={() => setData('source_type', 'document')}
                  data-testid="source-type-document"
                />
                Ticket o documento
              </label>
            </div>

            {data.source_type === 'document' && (
              <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
                <div>
                  <label
                    htmlFor="source_reference"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Referencia de ticket / documento
                  </label>
                  <input
                    id="source_reference"
                    type="text"
                    value={data.source_reference}
                    onChange={(e) => setData('source_reference', e.target.value)}
                    placeholder="docs/iterations/I1-01_PLAN_DE_VERIFICACION.md"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  {errors.source_reference && (
                    <p className="mt-1 text-xs text-rose-400">{errors.source_reference}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="source_revision"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Revisión de la fuente
                  </label>
                  <input
                    id="source_revision"
                    type="text"
                    value={data.source_revision}
                    onChange={(e) => setData('source_revision', e.target.value)}
                    placeholder="rev-1"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  {errors.source_revision && (
                    <p className="mt-1 text-xs text-rose-400">{errors.source_revision}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="source_excerpt"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Fragmento autorizado de la fuente
                  </label>
                  <textarea
                    id="source_excerpt"
                    rows={2}
                    value={data.source_excerpt}
                    onChange={(e) => setData('source_excerpt', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  {errors.source_excerpt && (
                    <p className="mt-1 text-xs text-rose-400">{errors.source_excerpt}</p>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="criterion_code"
                  className="block text-xs font-medium text-slate-300"
                >
                  Código del criterio
                </label>
                <input
                  id="criterion_code"
                  type="text"
                  required
                  value={data.criterion_code}
                  onChange={(e) => setData('criterion_code', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="confirmed_by" className="block text-xs font-medium text-slate-300">
                  Revisor que confirma el criterio
                </label>
                <input
                  id="confirmed_by"
                  type="text"
                  value={data.confirmed_by}
                  onChange={(e) => setData('confirmed_by', e.target.value)}
                  placeholder="Nombre del revisor (requerido para ejecutar)"
                  data-testid="confirmed-by-input"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                {errors.confirmed_by && (
                  <p className="mt-1 text-xs text-rose-400" data-testid="error-confirmed-by">
                    {errors.confirmed_by}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="statement_text" className="block text-xs font-medium text-slate-300">
                Enunciado del criterio confirmado
              </label>
              <textarea
                id="statement_text"
                rows={3}
                required
                value={data.statement_text}
                onChange={(e) => setData('statement_text', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          {/* 2. Obligaciones verificables */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white">2. Obligaciones verificables</h2>
            {errors.obligations_spec && (
              <div
                data-testid="error-obligations-spec"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-300"
              >
                {errors.obligations_spec}
              </div>
            )}

            <div className="space-y-2">
              {data.obligations_spec.map((ob, idx) => (
                <div
                  key={ob.code}
                  className="grid gap-3 sm:grid-cols-12 items-center rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs"
                >
                  <div className="sm:col-span-4">
                    <div className="font-mono font-semibold text-white">{ob.code}</div>
                    <div className="text-slate-300">{ob.label}</div>
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-slate-400 mb-1">Esperado</label>
                    <input
                      type="text"
                      value={ob.expected_display}
                      onChange={(e) => updateExpectedDisplay(idx, e.target.value)}
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-center justify-end gap-2">
                    <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ob.authorized}
                        onChange={() => toggleObligationAuthorized(idx)}
                        data-testid={`obligation-auth-${ob.code}`}
                      />
                      Autorizada
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Revisión y entorno */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            <h2 className="text-sm font-semibold text-white">3. Revisión de software y entorno</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="repository_id" className="block text-xs font-medium text-slate-300">
                  Repositorio del fixture
                </label>
                <input
                  id="repository_id"
                  type="text"
                  required
                  value={data.repository_id}
                  onChange={(e) => setData('repository_id', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="commit_sha" className="block text-xs font-medium text-slate-300">
                  Commit exacto (40 hex minúscula)
                </label>
                <input
                  id="commit_sha"
                  type="text"
                  required
                  value={data.commit_sha}
                  onChange={(e) => setData('commit_sha', e.target.value)}
                  placeholder="0123456789abcdef0123456789abcdef01234567"
                  data-testid="commit-sha-input"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
                {errors.commit_sha && (
                  <p className="mt-1 text-xs text-rose-400" data-testid="error-commit-sha">
                    {errors.commit_sha}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="fixture_variant"
                  className="block text-xs font-medium text-slate-300"
                >
                  Variante del fixture local (CUP-01)
                </label>
                <select
                  id="fixture_variant"
                  value={data.fixture_variant}
                  onChange={(e) => setData('fixture_variant', e.target.value)}
                  data-testid="fixture-variant-select"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="control_ok">control_ok (conserva ARS 9.000)</option>
                  <option value="defect_side_effect">
                    defect_side_effect (2do uso rechazado pero baja a ARS 8.000)
                  </option>
                  <option value="missing_final_read">
                    missing_final_read (falta lectura final)
                  </option>
                  <option value="first_apply_rejected">
                    first_apply_rejected (1er uso rechazado, bloquea dependientes)
                  </option>
                  <option value="unavailable">unavailable (fixture indisponible)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="environment_profile"
                  className="block text-xs font-medium text-slate-300"
                >
                  Perfil de entorno
                </label>
                <input
                  id="environment_profile"
                  type="text"
                  readOnly
                  value={data.environment_profile}
                  className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 font-mono text-sm text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* 4. Controles del alcance */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-2">
            <h2 className="text-sm font-semibold text-white">
              4. Controles y alcance de la revisión
            </h2>
            <p className="text-xs text-slate-300">
              Se ejecutará <strong>Cupón secuencial (CUP-01)</strong>.{' '}
              <strong>Suite técnica</strong> quedará disponible para importación en el informe;{' '}
              <strong>Autorización</strong> y <strong>Dependencias</strong> quedan registrados como
              pendientes (I2).
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => submitWithAction('draft')}
              data-testid="save-draft-btn"
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
            >
              Guardar borrador
            </button>
            <button
              type="submit"
              disabled={processing}
              data-testid="launch-verification-btn"
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              Ejecutar verificación
            </button>
          </div>
        </form>
      </section>
    </Layout>
  );
}
