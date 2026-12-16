import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import ProjectsCompare from '../Projects/Compare';
import type { ProjectDto, VerificationRunDto } from '../../types/verification';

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

const project: ProjectDto = {
  id: 'proj-1',
  name: 'Comercio de prueba',
  repository_id: 'asvp-coupon-fixture',
  description: null,
  created_at: '2026-12-14T00:00:00Z',
};

function makeRun(id: string, sourceType: 'manual' | 'document'): VerificationRunDto {
  return {
    id,
    project_id: 'proj-1',
    criterion_version_id: `crit-${id}`,
    repository_id: 'asvp-coupon-fixture',
    commit_sha: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    environment_profile: 'local',
    fixture_version: '1.1.0',
    fixture_data_version: '2026.12.14-i1-04',
    scenario_key: 'coupon_sequential',
    fixture_variant: 'control_ok',
    selected_controls: [],
    frozen_config: {},
    execution_status: 'completed',
    criterion_verdict: 'passed',
    verdict_reason: '4 de 4 aprobadas.',
    duration_ms: 20,
    evidence_total_bytes: 500,
    external_cost_usd: '0.0000',
    queued_at: null,
    started_at: null,
    finished_at: null,
    created_at: '2026-12-14T00:00:00Z',
    criterion_version: {
      id: `crit-${id}`,
      project_id: 'proj-1',
      code: 'CUP-01',
      revision: 1,
      source_type: sourceType,
      source_reference: null,
      source_revision: null,
      source_excerpt: null,
      statement_text: 'CUP-01',
      obligations_spec: [],
      confirmed_by: 'Revisor',
      confirmed_at: null,
    },
  };
}

describe('Projects/Compare page', () => {
  it('shows equivalent outcomes with distinct provenance for manual vs document runs', () => {
    render(
      <ProjectsCompare
        project={project}
        availableRuns={[]}
        leftRun={makeRun('run-m', 'manual')}
        rightRun={makeRun('run-d', 'document')}
        comparison={{
          same_commit: true,
          same_fixture: true,
          different_sources: true,
          equivalent_outcomes: true,
          rows: [
            {
              obligation_code: 'CUP-01.1',
              label: 'Primera aplicación',
              left_expected: 'Aceptada',
              right_expected: 'Aceptada',
              left_observed: 'Aceptada',
              right_observed: 'Aceptada',
              left_verdict: 'passed',
              right_verdict: 'passed',
              matches: true,
            },
          ],
        }}
      />,
    );

    expect(screen.getByTestId('compare-left-source')).toHaveTextContent('Manual');
    expect(screen.getByTestId('compare-right-source')).toHaveTextContent('Ticket / Documento');
    expect(screen.getByTestId('comparison-equivalence-banner')).toHaveTextContent(
      'Veredictos y observaciones equivalentes',
    );
  });
});
