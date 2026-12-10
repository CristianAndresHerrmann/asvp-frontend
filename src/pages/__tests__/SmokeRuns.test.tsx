import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import SmokeRuns from '../SmokeRuns';
import type { TechnicalSmokeRunDto } from '../../types/asvp';

vi.mock('@inertiajs/react', () => ({
  Head: ({ title }: { title?: string }) => <title>{title}</title>,
  Link: ({
    href,
    children,
    className,
    ...rest
  }: {
    href: string;
    children: ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  ),
}));

const sampleRuns: TechnicalSmokeRunDto[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    criterion_code: 'TECH-SMOKE-01',
    criterion_revision: 1,
    criterion_expectation: {
      expected_probe_status: 'ok',
      expected_observed_value: 'asvp-probe-ok-v1',
    },
    repository_id: 'asvp-fixture-local',
    commit_sha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    fixture_version: '1.0.0',
    fixture_data_version: '2026.12.10-smoke',
    fixture_variant: 'ok',
    execution_status: 'completed',
    criterion_verdict: 'passed',
    verdict_reason: 'Observed value matches expectation.',
    evidence_disk: 'evidence',
    evidence_path: 'smoke-runs/1111/observation.json',
    evidence_sha256: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    evidence_size_bytes: 256,
    queued_at: '2026-12-10T00:00:00Z',
    started_at: '2026-12-10T00:00:01Z',
    finished_at: '2026-12-10T00:00:02Z',
    created_at: '2026-12-10T00:00:00Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    criterion_code: 'TECH-SMOKE-01',
    criterion_revision: 1,
    criterion_expectation: {
      expected_probe_status: 'ok',
      expected_observed_value: 'asvp-probe-ok-v1',
    },
    repository_id: 'asvp-fixture-local',
    commit_sha: 'cccccccccccccccccccccccccccccccccccccccc',
    fixture_version: '1.0.0',
    fixture_data_version: '2026.12.10-smoke',
    fixture_variant: 'mismatch',
    execution_status: 'completed',
    criterion_verdict: 'failed',
    verdict_reason: 'Observed value mismatch.',
    evidence_disk: 'evidence',
    evidence_path: 'smoke-runs/2222/observation.json',
    evidence_sha256: 'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
    evidence_size_bytes: 260,
    queued_at: '2026-12-10T00:00:00Z',
    started_at: '2026-12-10T00:00:01Z',
    finished_at: '2026-12-10T00:00:02Z',
    created_at: '2026-12-10T00:00:00Z',
  },
];

describe('SmokeRuns page', () => {
  it('separates technical job state from criterion verdict and supports filtering', async () => {
    const user = userEvent.setup();
    render(<SmokeRuns runs={sampleRuns} />);

    expect(screen.getAllByText('Job: completed')).toHaveLength(2);
    expect(screen.getByText('Criterio: passed')).toBeInTheDocument();
    expect(screen.getByText('Criterio: failed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Filtrar criterio fallido/i }));

    expect(screen.queryByText('Criterio: passed')).not.toBeInTheDocument();
    expect(screen.getByText('Criterio: failed')).toBeInTheDocument();
  });
});
