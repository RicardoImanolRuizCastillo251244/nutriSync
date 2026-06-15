import { useState } from 'react';
import type { DietPlan } from '../../core/entities/DietPlan';

interface PlanSelectorProps {
  plans: DietPlan[];
  onSelectPlan: (plan: DietPlan) => void;
  onCreateNew: () => void;
}

const PlanSelector = ({ plans, onSelectPlan, onCreateNew }: PlanSelectorProps) => {
  const [selectedId, setSelectedId] = useState<string>('');

  const handleLoad = () => {
    const plan = plans.find((p) => p.id === selectedId);
    if (plan) onSelectPlan(plan);
  };

  return (
    <div className="flex flex-wrap gap-3 items-end mb-4">
      <div className="flex-1 min-w-[200px]">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Cargar plan existente
        </label>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
        >
          <option value="">-- Seleccionar --</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <button
        onClick={handleLoad}
        disabled={!selectedId}
        className="bg-primary text-white px-4 py-2 rounded-lg shadow-sm disabled:opacity-50"
      >
        Cargar
      </button>
      <button
        onClick={onCreateNew}
        className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300"
      >
        + Nuevo plan
      </button>
    </div>
  );
};

export default PlanSelector;
