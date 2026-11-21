// Types for saved places, saved comparisons and crowd reports.
// NOTE: VenueSummary is written from how the code and tests use it. If docs/api-contract.md
// defines it differently, the contract wins: change it here.

export type DataQuality = "verified" | "estimated" | "user_reported" | "simulated" | "unavailable";
export type CrowdLevel = "quiet" | "moderate" | "busy";

export interface VenueSummary {
  id: number;
  name: string;
  category: string;
  location: { latitude: number; longitude: number };
  /** null = unknown. Never shown as "Closed". */
  openNow: boolean | null;
  openNowQuality: DataQuality;
  priceLevel: number | null;
  priceQuality: DataQuality;
  primaryPhotoUrl: string | null;
  crowd: {
    value: CrowdLevel | null;
    quality: DataQuality;
    updatedAt: string | null;
    sourceNote: string | null;
  };
}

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

export interface ListResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  meta: Record<string, unknown>;
}
