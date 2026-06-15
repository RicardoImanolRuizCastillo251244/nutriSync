export interface Patient {
  id: string;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string;
  gender: 'male' | 'female' | 'other';
  createdAt: string;
  nutritionistId: string;
  deletedAt?: string | null;
}
