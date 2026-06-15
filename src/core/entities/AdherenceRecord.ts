export interface AdherenceRecord {
  id: string;
  patientId: string;
  date: string; // formato YYYY-MM-DD
  mealCompliance: number; // número de comidas cumplidas (0-5)
  waterIntake: number; // vasos de agua (0-10)
  mood: number; // 1 = Muy mal, 2 = Mal, 3 = Regular, 4 = Bien, 5 = Excelente
  medicationsTaken: boolean;
}
