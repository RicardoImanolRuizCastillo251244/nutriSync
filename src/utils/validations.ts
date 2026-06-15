import { z } from 'zod';

/**
 * Esquemas de validación reutilizables para formularios de NutriSync.
 * Centraliza la lógica de validación para mantener consistencia en toda la aplicación.
 */

// ─── Primitivos atómicos ───────────────────────────────────────────────

export const email = z
  .string()
  .email('Correo electrónico inválido')
  .max(255, 'Máximo 255 caracteres')
  .trim()
  .toLowerCase();

export const password = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(128, 'Máximo 128 caracteres')
  .regex(/[A-Z]/, 'Debe contener al menos una mayúscula')
  .regex(/[0-9]/, 'Debe contener al menos un número');

export const phone = z
  .string()
  .regex(/^\+?[\d\s()-]{7,15}$/, 'Formato de teléfono inválido')
  .max(20);

export const name = z
  .string()
  .min(2, 'Mínimo 2 caracteres')
  .max(100, 'Máximo 100 caracteres')
  .trim()
  .regex(/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s'-]+$/, 'Solo letras, espacios y guiones');

export const requiredDate = z
  .string()
  .min(1, 'La fecha es obligatoria')
  .refine((date) => !isNaN(Date.parse(date)), 'Fecha inválida');

export const optionalDate = z
  .string()
  .optional()
  .refine((date) => !date || !isNaN(Date.parse(date)), 'Fecha inválida');

export const requiredString = z.string().min(1, 'Campo obligatorio').max(500).trim();

export const numericWeight = z
  .number()
  .min(20, 'El peso debe ser al menos 20 kg')
  .max(400, 'El peso debe ser como máximo 400 kg');

export const numericHeight = z
  .number()
  .min(0.5, 'La estatura debe ser al menos 0.5 m')
  .max(2.5, 'La estatura debe ser como máximo 2.5 m');

// ─── Esquemas compuestos por formulario ─────────────────────────────────

export const loginFormSchema = z.object({
  email,
  password,
});

export type LoginFormData = z.infer<typeof loginFormSchema>;

export const patientFormSchema = z.object({
  name,
  lastName: name,
  email,
  phone,
  birthDate: requiredDate,
  gender: z.string().refine((val) => ['male', 'female', 'other'].includes(val), {
    message: 'Selecciona un género válido',
  }),
});

export type PatientFormData = z.infer<typeof patientFormSchema>;

export const medicationSchema = z.object({
  patientId: z.string().min(1, 'Selecciona un paciente'),
  name: z.string().min(2, 'El nombre del medicamento es requerido').max(200),
  dosage: z.string().min(2, 'La dosis es requerida').max(100),
  frequency: z.string().min(2, 'La frecuencia es requerida').max(100),
  notes: z.string().max(500).optional(),
  startDate: requiredDate,
  endDate: optionalDate,
  active: z.boolean(),
});

export type MedicationFormData = z.infer<typeof medicationSchema>;

export const clinicalRecordSchema = z.object({
  patientId: z.string().min(1),
  occupation: requiredString,
  education: requiredString,
  maritalStatus: requiredString,
  physicalActivity: requiredString,
  familyDiabetes: z.boolean(),
  familyHypertension: z.boolean(),
  familyObesity: z.boolean(),
  familyCancer: z.boolean(),
  currentDiseases: requiredString,
  surgeries: requiredString,
  hospitalizations: requiredString,
  allergies: requiredString,
  breakfast: requiredString,
  morningSnack: requiredString,
  lunch: requiredString,
  afternoonSnack: requiredString,
  dinner: requiredString,
  weight: numericWeight,
  height: numericHeight,
  waistCircumference: z.number().min(0).max(300),
  hipCircumference: z.number().min(0).max(300),
  armCircumference: z.number().min(0).max(200),
  wristCircumference: z.number().min(0).max(100),
  skinfolds: z.number().min(0).max(200),
  bodyFatPercentage: z.number().min(0).max(70),
  visceralFat: z.number().min(0).max(50),
});

export type ClinicalRecordFormData = z.infer<typeof clinicalRecordSchema>;
