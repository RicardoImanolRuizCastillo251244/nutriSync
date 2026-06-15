import type { DietPlan } from '../../../core/entities/DietPlan';
import type { Patient } from '../../../core/entities/Patient';

interface PlanListProps {
  plans: DietPlan[];
  patients: Patient[];
  getAssignedNames: (planId: string) => string[] | null;
  onAssign: (plan: DietPlan) => void;
  onEdit: (plan: DietPlan) => void;
  onDelete: (planId: string) => void;
}

const PlanList = ({ plans, getAssignedNames, onAssign, onEdit, onDelete }: PlanListProps) => {
  if (plans.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No hay planes guardados aún. Crea uno en "Editar plan".
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {plans.map((plan) => {
        const assignedNames = getAssignedNames(plan.id);
        return (
          <div
            key={plan.id}
            className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50 rounded-lg hover:bg-primary-light transition"
          >
            <div className="flex-1">
              <div className="font-medium text-gray-800">{plan.name}</div>
              <div className="text-sm text-gray-500">
                {assignedNames && assignedNames.length > 0
                  ? `Asignado a: ${assignedNames.join(', ')}`
                  : 'Sin asignar'}
                <span className="ml-2 text-xs">
                  📅 {new Date(plan.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onAssign(plan)}
                className="bg-primary-light text-primary px-3 py-1 rounded-lg text-sm hover:bg-primary hover:text-white transition"
              >
                Asignar a paciente
              </button>
              <button
                onClick={() => onEdit(plan)}
                className="text-primary hover:text-primary-dark text-sm px-2 font-medium"
              >
                Editar
              </button>
              <button
                onClick={() => onDelete(plan.id)}
                className="text-red-500 hover:text-red-700 text-sm px-2 font-medium"
              >
                Eliminar
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PlanList;
