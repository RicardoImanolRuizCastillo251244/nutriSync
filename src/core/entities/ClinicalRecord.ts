/**
 * Historia clínica del paciente.
 * Los campos de recordatorio 24h se eliminaron porque esa información
 * ahora proviene del plan de dieta activo asignado al paciente.
 */
export interface ClinicalRecord {
  id: string;
  patientId: string;
  createdAt: string;
  updatedAt: string;

  // Datos generales
  occupation: string;
  education: string;
  maritalStatus: string;
  physicalActivity: string;

  // Antecedentes heredofamiliares
  familyDiabetes: boolean;
  familyHypertension: boolean;
  familyObesity: boolean;
  familyCancer: boolean;

  // Antecedentes patológicos personales
  currentDiseases: string;
  surgeries: string;
  hospitalizations: string;

  // Alergias
  allergies: string;

  // Mediciones corporales
  weight: number;
  height: number;
  waistCircumference: number;
  hipCircumference: number;
  armCircumference: number;
  wristCircumference: number;
  skinfolds: number;
  bodyFatPercentage: number;
  visceralFat: number;

  // Cálculos
  bmi: number;
  bmiClassification: string;
  get: number;
  tmb: number;
  recommendedWater: number;
  recommendedProtein: number;
}
