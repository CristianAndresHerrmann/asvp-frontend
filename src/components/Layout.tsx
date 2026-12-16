import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
  currentPath?: string;
}

export function Layout({ children, currentPath = '/' }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-300">
              ASVP · I1
            </span>
            <span className="text-sm font-semibold tracking-tight text-slate-100">
              Autonomous Software Verification Platform
            </span>
          </div>
          <nav aria-label="Navegación principal" className="flex items-center gap-3 text-sm">
            <Link
              href="/"
              className={`rounded px-3 py-1.5 transition ${
                currentPath === '/'
                  ? 'bg-slate-800 font-medium text-white'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              Inicio
            </Link>
            <Link
              href="/projects"
              className={`rounded px-3 py-1.5 transition ${
                currentPath.startsWith('/projects') || currentPath.startsWith('/runs')
                  ? 'bg-slate-800 font-medium text-white'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              Proyectos
            </Link>
            <Link
              href="/smoke-runs"
              className={`rounded px-3 py-1.5 transition ${
                currentPath.startsWith('/smoke-runs')
                  ? 'bg-slate-800 font-medium text-white'
                  : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              Smoke técnico
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}
