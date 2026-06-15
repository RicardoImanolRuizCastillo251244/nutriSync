interface QuickGenerateCardProps {
  suggestedCalories: number;
  onCaloriesChange: (value: number) => void;
  onGenerate: () => void;
}

const QuickGenerateCard = ({
  suggestedCalories,
  onCaloriesChange,
  onGenerate,
}: QuickGenerateCardProps) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
    <h2 className="text-md font-semibold text-gray-700 mb-3">⚡ Generación rápida</h2>
    <div className="flex gap-2">
      <input
        type="number"
        value={suggestedCalories}
        onChange={(e) => onCaloriesChange(Number(e.target.value))}
        className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
        placeholder="Calorías objetivo"
      />
      <button
        onClick={onGenerate}
        className="bg-primary-light text-primary px-4 py-2 rounded-lg hover:bg-primary hover:text-white transition"
      >
        Sugerir
      </button>
    </div>
  </div>
);

export default QuickGenerateCard;
