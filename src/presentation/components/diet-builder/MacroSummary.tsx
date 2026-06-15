interface MacroSummaryProps {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const MacroSummary = ({ calories, protein, carbs, fat }: MacroSummaryProps) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
    <h2 className="text-md font-semibold text-gray-700 mb-3">📊 Resumen del plan</h2>
    <div className="space-y-2">
      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
        <span className="text-gray-600">Calorías</span>
        <span className="text-xl font-bold text-primary">{Math.round(calories)}</span>
      </div>
      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
        <span className="text-gray-600">Proteína</span>
        <span className="text-lg font-semibold text-gray-800">{Math.round(protein)} g</span>
      </div>
      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
        <span className="text-gray-600">Carbohidratos</span>
        <span className="text-lg font-semibold text-gray-800">{Math.round(carbs)} g</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-gray-600">Grasas</span>
        <span className="text-lg font-semibold text-gray-800">{Math.round(fat)} g</span>
      </div>
    </div>
  </div>
);

export default MacroSummary;
