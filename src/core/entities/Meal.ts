import { type MealFoodItem } from './MealFoodItem';

export interface Meal {
  id: string;
  name: string;
  items: MealFoodItem[];
  note?: string; // instrucción o comentario del nutriólogo
}
