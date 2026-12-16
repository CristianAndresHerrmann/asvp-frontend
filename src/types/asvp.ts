export interface EnvironmentInfo {
  appName: string;
  appEnv: string;
  phpVersion: string;
  laravelVersion: string;
  queueConnection: string;
  dbConnection: string;
  evidenceDisk: string;
  recentRunCount: number;
  projectCount?: number;
  verificationRunCount?: number;
}

export type ExecutionStatus = 'queued' | 'running' | 'completed' | 'failed';
export type CriterionVerdict = 'pending' | 'passed' | 'failed' | 'inconclusive';

export interface TechnicalSmokeRunDto {
  id: string;
  criterion_code: string;
  criterion_revision: number;
  criterion_expectation: {
    expected_probe_status: string;
    expected_observed_value: string;
  };
  repository_id: string;
  commit_sha: string;
  fixture_version: string;
  fixture_data_version: string;
  fixture_variant: string;
  execution_status: ExecutionStatus;
  criterion_verdict: CriterionVerdict;
  verdict_reason: string | null;
  evidence_disk: string;
  evidence_path: string | null;
  evidence_sha256: string | null;
  evidence_size_bytes: number | null;
  queued_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
}

export interface EvidenceIntegrityDto {
  exists: boolean;
  matches_stored_hash: boolean;
  stored_sha256: string | null;
  computed_sha256: string | null;
  stored_size_bytes: number | null;
  computed_size_bytes: number | null;
}
