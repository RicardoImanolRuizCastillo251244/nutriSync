import type { Meal } from '../../core/entities/Meal';
import type { Food } from '../../core/entities/Food';

interface MealBuilderProps {
  meal: Meal;
  onAddItem: (food: Food, quantity: number) => void;
  onRemoveItem: (itemIndex: number) => void;
  onUpdateQuantity: (itemIndex: number, quantity: number) => void;
  onNoteChange: (note: string) => void;
  availableFoods: Food[];
}

const MealBuilder = ({
  meal,
  onAddItem,
  onRemoveItem,
  onUpdateQuantity,
  onNoteChange,
  availableFoods,
}: MealBuilderProps) => {
  return (
    <div className="border border-gray-200 rounded-xl p-4 mb-4 bg-white shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">{meal.name}</h3>

      {/* Campo de nota / sugerencia */}
      <div className="mb-3">
        <textarea
          placeholder="Sugerencia o instrucción (ej. 'Come dos rebanadas de pechuga con ensalada', 'Toma un vaso de agua antes')"
          value={meal.note || ''}
          onChange={(e) => onNoteChange(e.target.value)}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      <div className="space-y-2 mb-3">
        {meal.items.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-wrap items-center gap-2 justify-between border-b border-gray-100 pb-2"
          >
            <div className="flex-1 min-w-[120px]">
              <span className="font-medium">{item.foodName}</span>
              <span className="text-gray-500 text-sm ml-2">({item.portion})</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm">Cantidad:</label>
              <input
                type="number"
                step="0.5"
                value={item.quantity}
                onChange={(e) => onUpdateQuantity(idx, parseFloat(e.target.value) || 0)}
                className="w-20 px-2 py-1 border rounded-lg"
              />
            </div>
            <div className="text-sm text-gray-600 w-24 text-right">
              {Math.round(item.calories * item.quantity)} kcal
            </div>
            <button
              onClick={() => onRemoveItem(idx)}
              className="text-red-500 hover:text-red-700 text-sm px-2"
            >
              Eliminar
            </button>
          </div>
        ))}
        {meal.items.length === 0 && (
          <div className="text-gray-400 text-sm py-2">Sin alimentos agregados</div>
        )}
      </div>
      <div className="flex gap-2">
        <select
          onChange={(e) => {
            const food = availableFoods.find((f) => f.id === e.target.value);
            if (food) onAddItem(food, 1);
            e.target.value = '';
          }}
          value=""
          className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-primary"
        >
          <option value="">+ Agregar alimento</option>
          {availableFoods.map((food) => (
            <option key={food.id} value={food.id}>
              {food.name} ({food.portion}) - {food.calories} kcal
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default MealBuilder;
