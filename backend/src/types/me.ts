// Types for saved places, saved comparisons and crowd reports.

// One definition of these types for the whole backend (the contract, docs/api-contract.md).
import type { CrowdLevel, ListResponse, QualityLabel, VenueSummary } from "../routes/venues";
export type { CrowdLevel, ListResponse, VenueSummary };
export type DataQuality = QualityLabel;

export interface SavedPlace extends VenueSummary {
  savedAt: string;
}

export interface SavedComparison {
  id: number;
  name: string | null;
  createdAt: string;
  venues: VenueSummary[];
}

export interface CrowdReport {
  id: number;
  level: CrowdLevel;
  reportedAt: string;
  quality: "user_reported" | "simulated";
  isStale: boolean;
}