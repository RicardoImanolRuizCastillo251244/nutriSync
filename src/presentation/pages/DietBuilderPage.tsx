import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useFoods } from '../../adapters/useFoods';
import { useDietPlans } from '../../adapters/useDietPlans';
import { usePatients } from '../../adapters/usePatients';
import MealBuilder from '../components/MealBuilder';
import AssignPlanModal from '../components/AssignPlanModal';
import TemplateSelector from '../components/diet-builder/TemplateSelector';
import QuickGenerateCard from '../components/diet-builder/QuickGenerateCard';
import MacroSummary from '../components/diet-builder/MacroSummary';
import PlanFormActions from '../components/diet-builder/PlanFormActions';
import PlanList from '../components/diet-builder/PlanList';
import type { DietPlan } from '../../core/entities/DietPlan';
import type { Meal } from '../../core/entities/Meal';
import type { Food } from '../../core/entities/Food';
import type { PatientPlanAssignment } from '../../core/entities/PatientPlanAssignment';
import type { MealFoodItem } from '../../core/entities/MealFoodItem';

const createEmptyMeal = (id: string, name: string): Meal => ({ id, name, items: [], note: '' });

const emptyPlan: Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'> = {
  name: 'Nuevo plan de dieta',
  meals: [
    createEmptyMeal('m1', 'Desayuno'),
    createEmptyMeal('m2', 'Colación AM'),
    createEmptyMeal('m3', 'Comida'),
    createEmptyMeal('m4', 'Merienda'),
    createEmptyMeal('m5', 'Cena'),
  ],
};

const generateSuggestedPlan = (
  targetCalories: number,
  foods: Food[]
): Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'> => {
  const distribution: Record<string, number> = {
    Desayuno: 0.2,
    'Colación AM': 0.1,
    Comida: 0.35,
    Merienda: 0.1,
    Cena: 0.25,
  };
  const candidates: Record<string, string[]> = {
    Desayuno: ['Yogur natural', 'Pan integral', 'Huevo cocido', 'Manzana'],
    'Colación AM': ['Manzana', 'Yogur natural'],
    Comida: ['Pollo a la plancha', 'Arroz blanco', 'Ensalada mixta', 'Aguacate'],
    Merienda: ['Manzana', 'Yogur natural'],
    Cena: ['Pescado a la plancha', 'Ensalada mixta', 'Pan integral'],
  };
  const foodToItem = (food: Food, qty: number): MealFoodItem => ({
    foodId: food.id,
    foodName: food.name,
    quantity: qty,
    portion: food.portion,
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
  });
  const meals: Meal[] = [];
  for (const [mealName, percentage] of Object.entries(distribution)) {
    const caloriesForMeal = targetCalories * percentage;
    let remaining = caloriesForMeal;
    const items: MealFoodItem[] = [];
    const pool = foods.filter((f) => (candidates[mealName] ?? []).includes(f.name));
    for (const food of pool) {
      if (remaining <= 0) break;
      const qty = Math.min(2, Math.floor(remaining / food.calories));
      if (qty > 0) {
        items.push(foodToItem(food, qty));
        remaining -= food.calories * qty;
      }
    }
    if (remaining > 20 && pool.length > 0) items.push(foodToItem(pool[0], 1));
    meals.push({ id: crypto.randomUUID(), name: mealName, items, note: '' });
  }
  return { name: `Plan sugerido (${targetCalories} kcal)`, meals };
};

const templates = [
  {
    name: 'Mediterranean Vitality',
    description: 'Grasas saludables, proteína magra y alta fibra.',
    calories: 2100,
  },
  {
    name: 'Athletic Performance Pro',
    description: 'Alta carga de carbohidratos para rendimiento muscular.',
    calories: 2800,
  },
  {
    name: 'Keto-Cleanse Protocol',
    description: 'Bajo carbohidrato, alto en grasas saludables.',
    calories: 1850,
  },
];

const DietBuilderPage = () => {
  const { foods, isLoading: foodsLoading } = useFoods();
  const { patients } = usePatients();
  const { plans, createPlan, updatePlan, deletePlan, assignPlanToPatient, getActiveAssignments } =
    useDietPlans();
  const [searchParams] = useSearchParams();

  const [currentPlan, setCurrentPlan] =
    useState<Omit<DietPlan, 'id' | 'createdAt' | 'nutritionistId'>>(emptyPlan);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [suggestedCalories, setSuggestedCalories] = useState(2000);
  const [activeTab, setActiveTab] = useState<'edit' | 'list'>('list');
  const [assignModalPlan, setAssignModalPlan] = useState<DietPlan | null>(null);
  const [planAssignments, setPlanAssignments] = useState<Record<string, PatientPlanAssignment[]>>(
    {}
  );

  useEffect(() => {
    const load = async () => {
      const map: Record<string, PatientPlanAssignment[]> = {};
      for (const plan of plans) {
        map[plan.id] = await getActiveAssignments(plan.id);
      }
      setPlanAssignments(map);
    };
    load();
  }, [plans, getActiveAssignments]);

  // Definir loadPlanForEdit antes del useEffect que lo usa
  const loadPlanForEdit = useCallback((plan: DietPlan) => {
    setCurrentPlan({ name: plan.name, meals: plan.meals });
    setIsEditing(true);
    setEditingId(plan.id);
    setActiveTab('edit');
  }, []);

  useEffect(() => {
    const planIdFromUrl = searchParams.get('planId');
    if (planIdFromUrl && plans.length > 0) {
      const plan = plans.find((p) => p.id === planIdFromUrl);
      if (plan) loadPlanForEdit(plan);
    }
  }, [plans, searchParams, loadPlanForEdit]);

  const totalMacros = currentPlan.meals.reduce(
    (acc, meal) => {
      meal.items.forEach((item) => {
        acc.calories += item.calories * item.quantity;
        acc.protein += item.protein * item.quantity;
        acc.carbs += item.carbs * item.quantity;
        acc.fat += item.fat * item.quantity;
      });
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const handleAddItem = useCallback((mealIndex: number, food: Food, quantity: number) => {
    setCurrentPlan((prev) => {
      const newMeals = [...prev.meals];
      newMeals[mealIndex] = {
        ...newMeals[mealIndex],
        items: [
          ...newMeals[mealIndex].items,
          {
            foodId: food.id,
            foodName: food.name,
            quantity,
            portion: food.portion,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
          },
        ],
      };
      return { ...prev, meals: newMeals };
    });
  }, []);

  const handleRemoveItem = useCallback((mealIndex: number, itemIndex: number) => {
    setCurrentPlan((prev) => {
      const newMeals = [...prev.meals];
      newMeals[mealIndex] = {
        ...newMeals[mealIndex],
        items: newMeals[mealIndex].items.filter((_, i) => i !== itemIndex),
      };
      return { ...prev, meals: newMeals };
    });
  }, []);

  const handleUpdateQuantity = useCallback(
    (mealIndex: number, itemIndex: number, quantity: number) => {
      setCurrentPlan((prev) => {
        const newMeals = [...prev.meals];
        const items = [...newMeals[mealIndex].items];
        if (quantity <= 0) items.splice(itemIndex, 1);
        else items[itemIndex] = { ...items[itemIndex], quantity };
        newMeals[mealIndex] = { ...newMeals[mealIndex], items };
        return { ...prev, meals: newMeals };
      });
    },
    []
  );

  const handleNoteChange = useCallback((mealIndex: number, note: string) => {
    setCurrentPlan((prev) => {
      const newMeals = [...prev.meals];
      newMeals[mealIndex] = { ...newMeals[mealIndex], note };
      return { ...prev, meals: newMeals };
    });
  }, []);

  const resetForm = () => {
    setCurrentPlan(emptyPlan);
    setIsEditing(false);
    setEditingId(null);
    setSuggestedCalories(2000);
  };

  const handleSavePlan = async () => {
    if (!currentPlan.name.trim()) {
      toast.error('Por favor asigna un nombre al plan');
      return;
    }
    try {
      if (isEditing && editingId) {
        await updatePlan.mutateAsync({ id: editingId, updates: currentPlan as Partial<DietPlan> });
        toast.success('Plan actualizado');
      } else {
        await createPlan.mutateAsync(currentPlan);
        toast.success('Plan creado');
      }
      resetForm();
      setActiveTab('list');
    } catch {
      /* global toast */
    }
  };

  const deletePlanHandler = (id: string) => {
    if (confirm('¿Eliminar este plan? Se desactivarán sus asignaciones.')) {
      deletePlan.mutate(id);
      if (editingId === id) resetForm();
    }
  };

  const handleGenerateSuggestion = () => {
    if (!foods.length) return;
    setCurrentPlan(generateSuggestedPlan(suggestedCalories, foods));
    setIsEditing(false);
    setEditingId(null);
  };

  const loadTemplate = (template: (typeof templates)[0]) => {
    if (!foods.length) return;
    setCurrentPlan({ ...generateSuggestedPlan(template.calories, foods), name: template.name });
    setIsEditing(false);
    setEditingId(null);
  };

  const handleAssignSubmit = (planId: string, patientId: string) => {
    assignPlanToPatient.mutate(
      { planId, patientId },
      {
        onSuccess: () => {
          toast.success('Plan asignado');
          setAssignModalPlan(null);
        },
      }
    );
  };

  const getAssignedPatientNames = useMemo(
    () => (planId: string) => {
      const assignments = planAssignments[planId] ?? [];
      if (assignments.length === 0) return null;
      return assignments
        .map((a) => patients.find((p) => p.id === a.patientId))
        .filter(Boolean)
        .map((p) => `${p!.name} ${p!.lastName}`);
    },
    [planAssignments, patients]
  );

  if (foodsLoading) return <div className="p-4">Cargando catálogo de alimentos...</div>;

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3 mb-6">
        Constructor de Dietas
      </h1>

      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('edit')}
          className={`px-4 py-2 font-medium text-sm transition ${activeTab === 'edit' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
        >
          ✏️ Editar plan
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`px-4 py-2 font-medium text-sm transition ${activeTab === 'list' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
        >
          📋 Planes guardados
        </button>
      </div>

      {activeTab === 'edit' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <TemplateSelector templates={templates} onSelect={loadTemplate} />
            <QuickGenerateCard
              suggestedCalories={suggestedCalories}
              onCaloriesChange={setSuggestedCalories}
              onGenerate={handleGenerateSuggestion}
            />
            <MacroSummary
              calories={totalMacros.calories}
              protein={totalMacros.protein}
              carbs={totalMacros.carbs}
              fat={totalMacros.fat}
            />
            <PlanFormActions
              planName={currentPlan.name}
              onNameChange={(name) => setCurrentPlan({ ...currentPlan, name })}
              isEditing={isEditing}
              onSave={handleSavePlan}
              onReset={resetForm}
              onDelete={() => editingId && deletePlanHandler(editingId)}
            />
          </div>
          <div className="lg:col-span-2 space-y-4">
            {currentPlan.meals.map((meal, idx) => (
              <MealBuilder
                key={meal.id}
                meal={meal}
                onAddItem={(food, qty) => handleAddItem(idx, food, qty)}
                onRemoveItem={(itemIdx) => handleRemoveItem(idx, itemIdx)}
                onUpdateQuantity={(itemIdx, qty) => handleUpdateQuantity(idx, itemIdx, qty)}
                onNoteChange={(note) => handleNoteChange(idx, note)}
                availableFoods={foods}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'list' && (
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Planes guardados</h2>
          <PlanList
            plans={plans}
            patients={patients}
            getAssignedNames={getAssignedPatientNames}
            onAssign={setAssignModalPlan}
            onEdit={loadPlanForEdit}
            onDelete={deletePlanHandler}
          />
        </div>
      )}

      {assignModalPlan && (
        <AssignPlanModal
          plan={assignModalPlan}
          patients={patients}
          isOpen={!!assignModalPlan}
          isPending={assignPlanToPatient.isPending}
          onAssign={handleAssignSubmit}
          onClose={() => setAssignModalPlan(null)}
        />
      )}
    </div>
  );
};

export default DietBuilderPage;
