export interface User {
  id: string;
  email: string;
  name: string;
  role: 'nutritionist' | 'patient';
  nutritionistId?: string; // si es patient, referencia a su nutriólogo
  createdAt: string;
}
