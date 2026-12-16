import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import RunsShow from '../Runs/Show';
import type { VerificationRunDto } from '../../types/verification';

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
  router: { reload: vi.fn() },
  useForm: () => ({
    data: { report_json: '', report_file: null },
    setData: vi.fn(),
    post: vi.fn(),
    processing: false,
    errors: {},
    reset: vi.fn(),
  }),
}));

const sampleRun: VerificationRunDto = {
  id: 'run-1',
  project_id: 'proj-1',
  criterion_version_id: 'crit-1',
  repository_id: 'asvp-coupon-fixture',
  commit_sha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  environment_profile: 'local',
  fixture_version: '1.1.0',
  fixture_data_version: '2026.12.14-i1-04',
  scenario_key: 'coupon_sequential',
  fixture_variant: 'defect_side_effect',
  selected_controls: ['coupon_sequential', 'technical_suite', 'authorization', 'dependencies'],
  frozen_config: {},
  execution_status: 'completed',
  criterion_verdict: 'failed',
  verdict_reason: '3 de 4 obligaciones aprobadas; 1 fallida(s).',
  duration_ms: 45,
  evidence_total_bytes: 1200,
  external_cost_usd: '0.0000',
  queued_at: '2026-12-14T13:00:00Z',
  started_at: '2026-12-14T13:00:00Z',
  finished_at: '2026-12-14T13:00:01Z',
  created_at: '2026-12-14T13:00:00Z',
  project: {
    id: 'proj-1',
    name: 'Comercio de prueba',
    repository_id: 'asvp-coupon-fixture',
    description: null,
    created_at: '2026-12-14T13:00:00Z',
  },
  criterion_version: {
    id: 'crit-1',
    project_id: 'proj-1',
    code: 'CUP-01',
    revision: 1,
    source_type: 'document',
    source_reference: 'docs/iterations/I1-01_PLAN_DE_VERIFICACION.md',
    source_revision: 'rev-1',
    source_excerpt: 'Fragmento',
    statement_text: 'Regla CUP-01',
    obligations_spec: [],
    confirmed_by: 'Revisor QA',
    confirmed_at: '2026-12-14T13:00:00Z',
  },
  controls: [
    {
      id: 'ctrl-1',
      control_key: 'coupon_sequential',
      dimension: 'functional',
      planned: true,
      coverage_status: 'covered',
      control_verdict: 'failed',
      summary: '3 de 4 aprobadas.',
    },
    {
      id: 'ctrl-2',
      control_key: 'technical_suite',
      dimension: 'technical',
      planned: true,
      coverage_status: 'not_covered',
      control_verdict: 'pending',
      summary: 'Discrepancia de revisión.',
    },
    {
      id: 'ctrl-3',
      control_key: 'authorization',
      dimension: 'security',
      planned: true,
      coverage_status: 'not_covered',
      control_verdict: 'pending',
      summary: 'Pendiente I2.',
    },
    {
      id: 'ctrl-4',
      control_key: 'dependencies',
      dimension: 'security',
      planned: true,
      coverage_status: 'not_covered',
      control_verdict: 'pending',
      summary: 'Pendiente I2.',
    },
  ],
  obligation_results: [
    {
      id: 'ob-4',
      obligation_code: 'CUP-01.4',
      label: 'Total tras el segundo intento',
      position: 4,
      expected_spec: { expected_value: 9000, expected_display: 'ARS 9.000' },
      observed_value: { value: 8000, display: 'ARS 8.000' },
      verdict: 'failed',
      reason: 'Se esperaba ARS 9.000 y se observó ARS 8.000.',
      evidence_ids: ['ev-2', 'ev-4'],
    },
  ],
  evidences: [
    {
      id: 'ev-2',
      evidence_code: 'E2',
      title: 'Evidencia 2 · Primera lectura',
      origin: 'fixture_execution',
      tool_name: null,
      scope: null,
      reported_commit_sha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      revision_compatibility: 'compatible',
      incompatibility_reason: null,
      observation_summary: { summary_text: 'Total ARS 9.000' },
      disk: 'evidence',
      storage_path: 'verification-runs/run-1/e2.json',
      sha256: '1111',
      size_bytes: 200,
      captured_at: '2026-12-14T13:00:00Z',
    },
    {
      id: 'ev-4',
      evidence_code: 'E4',
      title: 'Evidencia 4 · Lectura final',
      origin: 'fixture_execution',
      tool_name: null,
      scope: null,
      reported_commit_sha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      revision_compatibility: 'compatible',
      incompatibility_reason: null,
      observation_summary: { summary_text: 'Total ARS 8.000' },
      disk: 'evidence',
      storage_path: 'verification-runs/run-1/e4.json',
      sha256: '2222',
      size_bytes: 200,
      captured_at: '2026-12-14T13:00:00Z',
    },
    {
      id: 'ev-suite',
      evidence_code: 'SUITE-1',
      title: 'Reporte importado',
      origin: 'imported_report',
      tool_name: 'phpunit',
      scope: 'coupon',
      reported_commit_sha: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
      revision_compatibility: 'incompatible',
      incompatibility_reason: 'Commit distinto.',
      observation_summary: { summary_text: 'Suite de otro commit' },
      disk: 'evidence',
      storage_path: 'verification-runs/run-1/suite-1.json',
      sha256: '3333',
      size_bytes: 300,
      captured_at: '2026-12-14T13:00:01Z',
    },
  ],
};

describe('Runs/Show page', () => {
  it('shows separated execution status vs verdict, failed CUP-01.4 with E2/E4 links, and commit incompatibility', () => {
    render(
      <RunsShow
        run={sampleRun}
        evidenceIntegrityById={{
          'ev-2': {
            exists: true,
            matches_stored_hash: true,
            stored_sha256: '1111',
            computed_sha256: '1111',
            stored_size_bytes: 200,
            computed_size_bytes: 200,
          },
          'ev-4': {
            exists: true,
            matches_stored_hash: true,
            stored_sha256: '2222',
            computed_sha256: '2222',
            stored_size_bytes: 200,
            computed_size_bytes: 200,
          },
          'ev-suite': {
            exists: true,
            matches_stored_hash: true,
            stored_sha256: '3333',
            computed_sha256: '3333',
            stored_size_bytes: 300,
            computed_size_bytes: 300,
          },
        }}
      />,
    );

    expect(screen.getByTestId('run-execution-status')).toHaveTextContent('completed');
    expect(screen.getByTestId('run-criterion-verdict')).toHaveTextContent('failed');
    expect(screen.getByTestId('obligation-row-CUP-01.4')).toHaveTextContent('ARS 8.000');
    expect(screen.getByTestId('evidence-compat-SUITE-1')).toHaveTextContent('Commit incompatible');
    expect(screen.getByTestId('coverage-control-authorization')).toHaveTextContent('not_covered');
    expect(screen.getByTestId('coverage-control-dependencies')).toHaveTextContent('not_covered');
  });
});
