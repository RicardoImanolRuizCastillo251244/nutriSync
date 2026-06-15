export const calculateBmi = (weightKg: number, heightMeters: number): number => {
  if (weightKg <= 0 || heightMeters <= 0) return 0;
  return parseFloat((weightKg / (heightMeters * heightMeters)).toFixed(1));
};

export const classifyBmi = (bmi: number): string => {
  if (bmi <= 0) return 'No disponible';
  if (bmi < 18.5) return 'Bajo peso';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Sobrepeso';
  return 'Obesidad';
};

export const calculateTmb = (
  weightKg: number,
  heightMeters: number,
  ageYears: number,
  isMale = true
): number => {
  if (weightKg <= 0 || heightMeters <= 0 || ageYears <= 0) return 0;
  const heightCm = heightMeters * 100;
  const tmb = isMale
    ? 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * ageYears
    : 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * ageYears;
  return Math.round(tmb);
};

export const calculateAdherenceScore = (mealCompliance: number): number =>
  Math.round((mealCompliance / 5) * 100);
