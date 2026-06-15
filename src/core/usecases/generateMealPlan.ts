import type { Food } from '../entities/Food';
import type { DietPlan } from '../entities/DietPlan';
import type { Meal } from '../entities/Meal';
import type { MealFoodItem } from '../entities/MealFoodItem';

/**
 * Distribución calórica estándar por comida.
 * Desayuno 20%, Colación AM 10%, Comida 35%, Merienda 10%, Cena 25%.
 */
const MEAL_DISTRIBUTION: Record<string, number> = {
  Desayuno: 0.2,
  'Colación AM': 0.1,
  Comida: 0.35,
  Merienda: 0.1,
  Cena: 0.25,
};

/**
 * Mapa de alimentos candidatos para cada tipo de comida en la sugerencia automática.
 */
const MEAL_FOOD_MAP: Record<string, string[]> = {
  Desayuno: ['Yogur natural', 'Pan integral', 'Huevo cocido', 'Manzana'],
  'Colación AM': ['Manzana', 'Yogur natural'],
  Comida: ['Pollo a la plancha', 'Arroz blanco', 'Ensalada mixta', 'Aguacate'],
  Merienda: ['Manzana', 'Yogur natural'],
  Cena: ['Pescado a la plancha', 'Ensalada mixta', 'Pan integral'],
};

/**
 * Crea una comida vacía con el nombre especificado.
 */
function createEmptyMeal(name: string): Meal {
  return {
    id: crypto.randomUUID(),
    name,
    items: [],
    note: '',
  };
}

/**
 * Convierte un alimento del catálogo en un MealFoodItem con cantidad 1.
 */
function foodToMealItem(food: Food, quantity: number): MealFoodItem {
  return {
    foodId: food.id,
    foodName: food.name,
    quantity,
    portion: food.portion,
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
  };
}

/**
 * Genera un plan de comidas sugerido basado en un objetivo calórico.
 *
 * Distribuye las calorías entre las 5 comidas estándar y selecciona alimentos
 * del catálogo que mejor se ajustan a cada comida.
 *
 * @param targetCalories Calorías objetivo totales para el plan
 * @param foods Catálogo de alimentos disponibles
 * @param planName Nombre opcional para el plan (por defecto: "Plan sugerido (X kcal)")
 * @returns Objeto parcial de DietPlan listo para ser completado con id y timestamps
 */
export function generateSuggestedMealPlan(
  targetCalories: number,
  foods: Food[],
  planName?: string
): Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'> {
  const meals: Meal[] = [];

  for (const [mealName, percentage] of Object.entries(MEAL_DISTRIBUTION)) {
    const caloriesForMeal = targetCalories * percentage;
    let remainingCalories = caloriesForMeal;
    const items: MealFoodItem[] = [];
    const candidateNames = MEAL_FOOD_MAP[mealName] ?? [];
    const candidateFoods = foods.filter((f) => candidateNames.includes(f.name));

    for (const food of candidateFoods) {
      if (remainingCalories <= 0) break;
      const maxPortions = Math.min(2, Math.floor(remainingCalories / food.calories));
      if (maxPortions > 0) {
        items.push(foodToMealItem(food, maxPortions));
        remainingCalories -= food.calories * maxPortions;
      }
    }

    // Si aún quedan calorías y hay candidatos, añadir una porción extra del primero
    if (remainingCalories > 20 && candidateFoods.length > 0) {
      const extra = candidateFoods[0];
      items.push(foodToMealItem(extra, 1));
    }

    meals.push({
      id: crypto.randomUUID(),
      name: mealName,
      items,
      note: '',
    });
  }

  return {
    name: planName ?? `Plan sugerido (${Math.round(targetCalories)} kcal)`,
    meals,
  };
}

/**
 * Plantillas predefinidas de planes de dieta con descripción y objetivo calórico.
 */
export interface MealPlanTemplate {
  name: string;
  description: string;
  calories: number;
}

export const MEAL_PLAN_TEMPLATES: MealPlanTemplate[] = [
  {
    name: 'Mediterranean Vitality',
    description: 'Enfocado en grasas saludables, proteína magra y alta fibra.',
    calories: 2100,
  },
  {
    name: 'Athletic Performance Pro',
    description: 'Alta carga de carbohidratos y aminoácidos para rendimiento muscular.',
    calories: 2800,
  },
  {
    name: 'Keto-Cleanse Protocol',
    description: 'Muy bajo carbohidrato, alto en grasas saludables para cetosis.',
    calories: 1850,
  },
];

/**
 * Inicializa un plan vacío con las 5 comidas estándar y sin alimentos.
 */
export function createEmptyDietPlan(): Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'> {
  return {
    name: 'Nuevo plan de dieta',
    meals: [
      createEmptyMeal('Desayuno'),
      createEmptyMeal('Colación AM'),
      createEmptyMeal('Comida'),
      createEmptyMeal('Merienda'),
      createEmptyMeal('Cena'),
    ],
  };
}
