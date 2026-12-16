import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { Layout } from '../../components/Layout';
import type { ProjectDto } from '../../types/verification';

interface ProjectsIndexProps {
  projects: ProjectDto[];
}

export default function ProjectsIndex({ projects }: ProjectsIndexProps) {
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    repository_id: 'asvp-coupon-fixture',
    description: '',
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    post('/projects', {
      onSuccess: () => reset('name', 'description'),
    });
  }

  return (
    <Layout currentPath="/projects">
      <Head title="Proyectos · ASVP" />
      <section className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Proyectos de verificación
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Creá o seleccioná un proyecto para registrar criterios, fijar commits y lanzar
            verificaciones reproducibles.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-white">Nuevo proyecto</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-name" className="block text-xs font-medium text-slate-300">
                Nombre del proyecto
              </label>
              <input
                id="project-name"
                type="text"
                required
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                placeholder="Comercio de prueba"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="project-repo" className="block text-xs font-medium text-slate-300">
                Repositorio identificado
              </label>
              <input
                id="project-repo"
                type="text"
                required
                value={data.repository_id}
                onChange={(e) => setData('repository_id', e.target.value)}
                placeholder="asvp-coupon-fixture"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {errors.repository_id && (
                <p className="mt-1 text-xs text-rose-400">{errors.repository_id}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="project-desc" className="block text-xs font-medium text-slate-300">
              Descripción (opcional)
            </label>
            <input
              id="project-desc"
              type="text"
              value={data.description}
              onChange={(e) => setData('description', e.target.value)}
              placeholder="Alcance I1 · Cupón de un solo uso"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={processing}
            data-testid="create-project-submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            Crear proyecto
          </button>
        </form>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-200">Proyectos registrados</h2>
          {projects.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              No hay proyectos registrados todavía.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-base font-semibold text-white">{project.name}</div>
                    <div className="mt-1 font-mono text-xs text-slate-400">
                      Repo: {project.repository_id}
                    </div>
                    {project.description && (
                      <p className="mt-2 text-xs text-slate-300">{project.description}</p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{project.verification_runs_count ?? 0} corridas</span>
                    <Link
                      href={`/projects/${project.id}`}
                      data-testid={`open-project-${project.id}`}
                      className="rounded bg-slate-800 px-3 py-1.5 font-medium text-white hover:bg-slate-700"
                    >
                      Abrir historial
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
