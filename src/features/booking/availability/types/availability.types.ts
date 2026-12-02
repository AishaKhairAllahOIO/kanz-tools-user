export interface AvailabilityRequest {
  startAt: string;
  endAt: string;
  unitIds: string[];
}

export interface AvailabilityResult {
  available?: boolean;
  items?: Array<{
    unitId?: string;
    available?: boolean;
  }>;
}
