import type { DietPlan } from '../../core/entities/DietPlan';

const STORAGE_KEY = 'nutrisync_diet_plans';

const loadPlans = (): DietPlan[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const savePlans = (plans: DietPlan[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
};

export const dietPlanApi = {
  getAll: async (nutritionistId: string): Promise<DietPlan[]> => {
    const plans = loadPlans();
    return new Promise((resolve) =>
      setTimeout(
        () => resolve(plans.filter((p) => p.nutritionistId === nutritionistId && !p.deletedAt)),
        300
      )
    );
  },
  getById: async (id: string, nutritionistId: string): Promise<DietPlan | null> => {
    const plans = await dietPlanApi.getAll(nutritionistId);
    return plans.find((p) => p.id === id) || null;
  },
  create: async (
    plan: Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'>,
    nutritionistId: string
  ): Promise<DietPlan> => {
    const plans = loadPlans();
    const newPlan: DietPlan = {
      ...plan,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      nutritionistId,
      deletedAt: null,
    };
    plans.push(newPlan);
    savePlans(plans);
    return newPlan;
  },
  update: async (
    id: string,
    updates: Partial<DietPlan>,
    nutritionistId: string
  ): Promise<DietPlan> => {
    const plans = loadPlans();
    const index = plans.findIndex(
      (p) => p.id === id && p.nutritionistId === nutritionistId && !p.deletedAt
    );
    if (index === -1) throw new Error('Plan no encontrado o no autorizado');
    const updated = { ...plans[index], ...updates };
    plans[index] = updated;
    savePlans(plans);
    return updated;
  },
  // Soft delete: no borrar físicamente, solo marcar deletedAt
  delete: async (id: string, nutritionistId: string): Promise<void> => {
    const plans = loadPlans();
    const index = plans.findIndex(
      (p) => p.id === id && p.nutritionistId === nutritionistId && !p.deletedAt
    );
    if (index !== -1) {
      plans[index].deletedAt = new Date().toISOString();
      savePlans(plans);
    }
  },
};
