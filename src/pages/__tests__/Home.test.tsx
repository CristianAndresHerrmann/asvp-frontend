import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import Home from '../Home';

vi.mock('@inertiajs/react', () => ({
  Head: ({ title }: { title?: string }) => <title>{title}</title>,
  Link: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe('Home page', () => {
  it('renders environmentInfo props provided by Laravel', () => {
    render(
      <Home
        environmentInfo={{
          appName: 'ASVP',
          appEnv: 'local',
          phpVersion: '8.5.13',
          laravelVersion: '13.46.0',
          queueConnection: 'database',
          dbConnection: 'pgsql',
          evidenceDisk: 'evidence',
          recentRunCount: 2,
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: /ASVP · Entorno base/i })).toBeInTheDocument();
    expect(screen.getByTestId('env-php-version')).toHaveTextContent('PHP 8.5.13');
    expect(screen.getByTestId('env-laravel-version')).toHaveTextContent('Laravel 13.46.0');
    expect(screen.getByText(/2 corridas registradas/i)).toBeInTheDocument();
  });
});
