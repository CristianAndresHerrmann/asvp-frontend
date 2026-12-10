import { Head, Link } from '@inertiajs/react';
import { Layout } from '../components/Layout';
import type { EnvironmentInfo } from '../types/asvp';

interface HomeProps {
  environmentInfo: EnvironmentInfo;
}

export default function Home({ environmentInfo }: HomeProps) {
  return (
    <Layout currentPath="/">
      <Head title="Inicio · ASVP" />
      <section className="space-y-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            ASVP · Entorno base reproducible (I1-03)
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Monolito modular Laravel + Inertia + React sobre PostgreSQL 18 y Docker Compose. El
            flujo de producto del cupón (I1-04) y la revisión de demo (I1-05) permanecen pendientes.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">Aplicación</div>
            <div className="mt-1 font-mono text-sm text-white">{environmentInfo.appName}</div>
            <div className="mt-1 text-xs text-slate-400">Entorno: {environmentInfo.appEnv}</div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">Runtime</div>
            <div className="mt-1 font-mono text-sm text-white" data-testid="env-php-version">
              PHP {environmentInfo.phpVersion}
            </div>
            <div
              className="mt-1 font-mono text-xs text-slate-300"
              data-testid="env-laravel-version"
            >
              Laravel {environmentInfo.laravelVersion}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Persistencia y cola
            </div>
            <div className="mt-1 font-mono text-sm text-white">
              DB: {environmentInfo.dbConnection} · Cola: {environmentInfo.queueConnection}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Disco de evidencia: {environmentInfo.evidenceDisk} ({environmentInfo.recentRunCount}{' '}
              corridas registradas)
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/smoke-runs"
            className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
          >
            Ver corridas de smoke técnico
          </Link>
        </div>
      </section>
    </Layout>
  );
}
