export interface ProjectDto {
  id: string;
  name: string;
  repository_id: string;
  description: string | null;
  verification_runs_count?: number;
  created_at: string;
}

export interface ObligationSpecDto {
  code: string;
  label: string;
  expected_value: string | number | boolean | null;
  expected_display: string;
  authorized: boolean;
  clarification_required: string | null;
  depends_on: string | null;
}

export interface CriterionVersionDto {
  id: string;
  project_id: string;
  code: string;
  revision: number;
  source_type: 'manual' | 'document';
  source_reference: string | null;
  source_revision: string | null;
  source_excerpt: string | null;
  statement_text: string;
  obligations_spec: ObligationSpecDto[];
  confirmed_by: string | null;
  confirmed_at: string | null;
}

export type RunExecutionStatus =
  'draft' | 'queued' | 'running' | 'completed' | 'blocked' | 'failed';
export type RunCriterionVerdict =
  'pending' | 'passed' | 'failed' | 'inconclusive' | 'blocked' | 'not_covered';

export interface RunControlDto {
  id: string;
  control_key: 'coupon_sequential' | 'technical_suite' | 'authorization' | 'dependencies';
  dimension: 'functional' | 'technical' | 'security';
  planned: boolean;
  coverage_status: 'covered' | 'not_covered' | 'blocked';
  control_verdict: RunCriterionVerdict | 'not_applicable';
  summary: string | null;
}

export interface RunObligationResultDto {
  id: string;
  obligation_code: string;
  label: string;
  position: number;
  expected_spec: {
    expected_value: string | number | boolean | null;
    expected_display: string;
  };
  observed_value: {
    value: string | number | boolean | null;
    display: string;
  } | null;
  verdict: 'passed' | 'failed' | 'inconclusive' | 'blocked' | 'not_covered';
  reason: string | null;
  evidence_ids: string[];
}

export interface RunEvidenceDto {
  id: string;
  evidence_code: string;
  title: string;
  origin: 'fixture_execution' | 'imported_report';
  tool_name: string | null;
  scope: string | null;
  reported_commit_sha: string;
  revision_compatibility: 'compatible' | 'incompatible';
  incompatibility_reason: string | null;
  observation_summary: Record<string, unknown>;
  disk: string;
  storage_path: string;
  sha256: string;
  size_bytes: number;
  captured_at: string;
}

export interface VerificationRunDto {
  id: string;
  project_id: string;
  criterion_version_id: string;
  repository_id: string;
  commit_sha: string;
  environment_profile: string;
  fixture_version: string;
  fixture_data_version: string;
  scenario_key: string;
  fixture_variant: string;
  selected_controls: string[];
  frozen_config: Record<string, unknown>;
  execution_status: RunExecutionStatus;
  criterion_verdict: RunCriterionVerdict;
  verdict_reason: string | null;
  duration_ms: number | null;
  evidence_total_bytes: number;
  external_cost_usd: string;
  queued_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  project?: ProjectDto;
  criterion_version?: CriterionVersionDto;
  controls?: RunControlDto[];
  obligation_results?: RunObligationResultDto[];
  evidences?: RunEvidenceDto[];
}

export interface RunComparisonRowDto {
  obligation_code: string;
  label: string;
  left_expected: string | null;
  right_expected: string | null;
  left_observed: string | null;
  right_observed: string | null;
  left_verdict: string | null;
  right_verdict: string | null;
  matches: boolean;
}

export interface RunComparisonDto {
  same_commit: boolean;
  same_fixture: boolean;
  different_sources: boolean;
  equivalent_outcomes: boolean;
  rows: RunComparisonRowDto[];
}
