import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import SmokeRunShow from '../SmokeRunShow';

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

describe('SmokeRunShow page', () => {
  it('displays persisted evidence integrity verification', () => {
    render(
      <SmokeRunShow
        run={{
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
          verdict_reason: 'Matched',
          evidence_disk: 'evidence',
          evidence_path: 'smoke-runs/1111/observation.json',
          evidence_sha256: 'eeee',
          evidence_size_bytes: 120,
          queued_at: null,
          started_at: null,
          finished_at: null,
          created_at: '2026-12-10T00:00:00Z',
        }}
        evidenceIntegrity={{
          exists: true,
          matches_stored_hash: true,
          stored_sha256: 'eeee',
          computed_sha256: 'eeee',
          stored_size_bytes: 120,
          computed_size_bytes: 120,
        }}
      />,
    );

    expect(screen.getByTestId('run-execution-status')).toHaveTextContent('completed');
    expect(screen.getByTestId('run-criterion-verdict')).toHaveTextContent('passed');
    expect(screen.getByTestId('evidence-integrity-badge')).toHaveTextContent(
      'Integridad verificada',
    );
  });
});
