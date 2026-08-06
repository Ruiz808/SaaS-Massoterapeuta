export const treatmentSessionStatuses = [
  "ASSIGNED",
  "STARTED",
  "FINISHED",
  "INTERRUPTED",
  "CANCELED"
] as const;

export type TreatmentSessionStatus = (typeof treatmentSessionStatuses)[number];

export const cleaningStatuses = [
  "PENDING",
  "DONE",
  "VALIDATED",
  "REJECTED",
  "REWORK_REQUIRED"
] as const;

export type CleaningStatus = (typeof cleaningStatuses)[number];
