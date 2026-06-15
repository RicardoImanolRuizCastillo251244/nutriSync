/**
 * Parámetros corporales necesarios para el cálculo de métricas nutricionales.
 */
export interface BodyMetrics {
  weight: number; // kg
  height: number; // m
  age: number;
  isMale: boolean;
  physicalActivity: 'Sedentario' | 'Ligero' | 'Moderado' | 'Intenso';
}

/**
 * Resultado del cálculo de métricas nutricionales.
 * Incluye IMC, TMB, GET, requerimientos hídricos y proteicos.
 */
export interface CalculatedMetrics {
  bmi: number;
  bmiClassification: string;
  tmb: number; // Tasa Metabólica Basal (kcal/día)
  get: number; // Gasto Energético Total (kcal/día)
  recommendedWater: number; // ml/día
  recommendedProtein: number; // g/día
}

/**
 * Factores de actividad física para el cálculo del GET.
 * Referencia: FAO/WHO/UNU 2004.
 */
const ACTIVITY_FACTORS: Record<BodyMetrics['physicalActivity'], number> = {
  Sedentario: 1.2,
  Ligero: 1.375,
  Moderado: 1.55,
  Intenso: 1.725,
};

/**
 * Clasifica el IMC según los rangos de la OMS.
 */
function classifyBMI(bmi: number): string {
  if (bmi < 16) return 'Desnutrición severa';
  if (bmi < 18.5) return 'Bajo peso';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Sobrepeso';
  if (bmi < 35) return 'Obesidad grado I';
  if (bmi < 40) return 'Obesidad grado II';
  return 'Obesidad grado III';
}

/**
 * Calcula la Tasa Metabólica Basal (TMB) usando la ecuación de Harris-Benedict revisada.
 *
 * - Hombres: TMB = 88.362 + (13.397 × peso kg) + (4.799 × altura cm) − (5.677 × edad)
 * - Mujeres: TMB = 447.593 + (9.247 × peso kg) + (3.098 × altura cm) − (4.330 × edad)
 *
 * @param weight Peso en kg
 * @param height Altura en m (se convierte a cm internamente)
 * @param age Edad en años
 * @param isMale true si es hombre
 * @returns TMB en kcal/día
 */
export function calculateTMB(weight: number, height: number, age: number, isMale: boolean): number {
  const heightCm = height * 100;
  if (isMale) {
    return 88.362 + 13.397 * weight + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weight + 3.098 * heightCm - 4.33 * age;
}

/**
 * Calcula el Índice de Masa Corporal (IMC).
 *
 * IMC = peso (kg) / altura² (m)
 *
 * @param weight Peso en kg
 * @param height Altura en m
 * @returns IMC redondeado a 1 decimal, o 0 si la altura es inválida
 */
export function calculateBMI(weight: number, height: number): number {
  if (height <= 0) return 0;
  return parseFloat((weight / (height * height)).toFixed(1));
}

/**
 * Calcula todas las métricas nutricionales a partir de los datos corporales del paciente.
 * Centraliza IMC + clasificación, TMB, GET, agua recomendada y proteína recomendada.
 *
 * @param metrics Parámetros corporales del paciente
 * @returns Métricas calculadas completas
 */
export function calculateNutritionalMetrics(metrics: BodyMetrics): CalculatedMetrics {
  const { weight, height, age, isMale, physicalActivity } = metrics;

  const bmi = calculateBMI(weight, height);
  const bmiClassification = classifyBMI(bmi);
  const tmb = calculateTMB(weight, height, age, isMale);
  const factor = ACTIVITY_FACTORS[physicalActivity] ?? 1.2;
  const get = Math.round(tmb * factor);

  return {
    bmi,
    bmiClassification,
    tmb: Math.round(tmb),
    get,
    recommendedWater: Math.round(weight * 35),
    recommendedProtein: parseFloat((weight * 1.2).toFixed(1)),
  };
}
