interface PlanFormActionsProps {
  planName: string;
  onNameChange: (name: string) => void;
  isEditing: boolean;
  onSave: () => void;
  onReset: () => void;
  onDelete: () => void;
}

const PlanFormActions = ({
  planName,
  onNameChange,
  isEditing,
  onSave,
  onReset,
  onDelete,
}: PlanFormActionsProps) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
    <input
      type="text"
      placeholder="Nombre del plan"
      value={planName}
      onChange={(e) => onNameChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3"
    />
    <button
      onClick={onReset}
      className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition mb-2"
    >
      + Nuevo plan
    </button>
    <button
      onClick={onSave}
      className="w-full bg-primary hover:bg-primary-dark text-white py-2 rounded-lg transition"
    >
      {isEditing ? 'Actualizar plan' : 'Guardar plan'}
    </button>
    {isEditing && (
      <button
        onClick={onDelete}
        className="w-full mt-2 bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200"
      >
        Eliminar plan
      </button>
    )}
  </div>
);

export default PlanFormActions;
