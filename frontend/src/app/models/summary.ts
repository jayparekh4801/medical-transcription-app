// frontend/src/app/models/summary.model.ts
export interface MedicalSummary {
  patientName: string;
  age: string;
  chiefComplaintsAndObservations: string;
  medications: string;
  assessment: string;
  carePlan: string;
  pendingFollowUpTasks: string;
}