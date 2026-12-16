import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import RunsCreate from '../Runs/Create';
import type { ProjectDto } from '../../types/verification';

const postMock = vi.fn();
const putMock = vi.fn();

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
  useForm: (initial: Record<string, unknown>) => {
    let state = { ...initial };
    return {
      data: state,
      setData: (
        key: string | ((prev: Record<string, unknown>) => Record<string, unknown>),
        val?: unknown,
      ) => {
        if (typeof key === 'function') {
          state = key(state);
        } else {
          state = { ...state, [key]: val };
        }
      },
      post: postMock,
      put: putMock,
      processing: false,
      errors: {},
      transform: vi.fn(),
    };
  },
}));

const sampleProject: ProjectDto = {
  id: 'proj-1',
  name: 'Comercio de prueba',
  repository_id: 'asvp-coupon-fixture',
  description: null,
  created_at: '2026-12-14T00:00:00Z',
};

const defaultSpec = [
  {
    code: 'CUP-01.1',
    label: 'Primera aplicación',
    expected_value: 'accepted',
    expected_display: 'Aceptada',
    authorized: true,
    clarification_required: null,
    depends_on: null,
  },
  {
    code: 'CUP-01.2',
    label: 'Total inicial',
    expected_value: 9000,
    expected_display: 'ARS 9.000',
    authorized: true,
    clarification_required: null,
    depends_on: 'CUP-01.1',
  },
];

describe('Runs/Create page', () => {
  it('renders manual vs document source options and draft/launch actions', async () => {
    const user = userEvent.setup();
    render(
      <RunsCreate
        project={sampleProject}
        run={null}
        clonedFrom={null}
        defaults={{
          criterion_code: 'CUP-01',
          statement_text: 'Regla CUP-01',
          obligations_spec: defaultSpec,
          document_template: {
            code: 'CUP-01',
            source_reference: 'docs/iterations/I1-01_PLAN_DE_VERIFICACION.md',
            source_revision: 'rev-1',
            source_excerpt: 'Fragmento CUP-01',
            statement_text: 'Regla CUP-01',
            obligations_spec: defaultSpec,
          },
          environment_profile: 'local',
          fixture_variant: 'control_ok',
        }}
      />,
    );

    expect(screen.getByTestId('source-type-manual')).toBeInTheDocument();
    expect(screen.getByTestId('source-type-document')).toBeInTheDocument();
    expect(screen.getByTestId('save-draft-btn')).toBeInTheDocument();
    expect(screen.getByTestId('launch-verification-btn')).toBeInTheDocument();

    await user.click(screen.getByTestId('save-draft-btn'));
    expect(postMock).toHaveBeenCalledWith('/projects/proj-1/runs');
  });
});
