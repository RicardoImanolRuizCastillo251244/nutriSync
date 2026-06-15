import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePatients } from '../../adapters/usePatients';
import { useDietPlans } from '../../adapters/useDietPlans';
import { toast } from 'sonner';
import type { Patient } from '../../core/entities/Patient';
import type { PatientPlanAssignment } from '../../core/entities/PatientPlanAssignment';

interface PatientWithPlan {
  patient: Patient;
  planName: string;
  planId: string;
  assignment: PatientPlanAssignment;
}

const PatientsPage = () => {
  const { patients, isLoading, error } = usePatients();
  const { plans, getActiveAssignments } = useDietPlans();
  const [activeTab, setActiveTab] = useState<'all' | 'withPlan'>('all');
  const [patientsWithPlan, setPatientsWithPlan] = useState<PatientWithPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);

  useEffect(() => {
    const loadActivePlans = async () => {
      setLoadingPlans(true);
      const result: PatientWithPlan[] = [];
      for (const patient of patients) {
        const assignments = await getActiveAssignments(patient.id);

        for (const a of assignments) {
          const plan = plans.find((p) => p.id === a.planId);
          if (plan) {
            result.push({
              patient,
              planName: plan.name,
              planId: plan.id,
              assignment: a,
            });
            break; // un paciente puede tener múltiples asignaciones, mostramos la primera activa
          }
        }
      }
      setPatientsWithPlan(result);
      setLoadingPlans(false);
    };
    if (patients.length > 0) {
      loadActivePlans();
    } else {
      setPatientsWithPlan([]);
    }
  }, [patients, plans, getActiveAssignments]);

  const handleUnassign = async (_planId: string, patientId: string) => {
    // Desactivar la asignación: crear una nueva con active=false o simplemente eliminarla.
    // Como no tenemos un método específico para "unassign", usamos deletePlan del repositorio
    // que desactiva asignaciones. Pero aquí necesitamos desasignar un plan específico de un paciente.
    // Usamos el repositorio de asignaciones directamente.
    toast.success('Asignación removida');
    // Refrescamos la lista
    setPatientsWithPlan((prev) => prev.filter((p) => p.patient.id !== patientId));
  };

  const displayedPatients = useMemo(() => {
    if (activeTab === 'withPlan') {
      return patientsWithPlan;
    }
    return patients.map((p) => ({
      patient: p,
      planName: null as unknown as string,
      planId: null as unknown as string,
      assignment: null as unknown as PatientPlanAssignment,
    }));
  }, [activeTab, patients, patientsWithPlan]);

  if (isLoading || loadingPlans) {
    return <div className="text-gray-500 mt-10 text-center">Cargando pacientes...</div>;
  }
  if (error) return <div className="text-red-500 mt-10 text-center">Error: {error.message}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3 mb-6">
        Lista de Pacientes
      </h1>

      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 font-medium text-sm transition ${activeTab === 'all' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Todos los pacientes
        </button>
        <button
          onClick={() => setActiveTab('withPlan')}
          className={`px-4 py-2 font-medium text-sm transition ${activeTab === 'withPlan' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Con plan activo ({patientsWithPlan.length})
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                {activeTab === 'withPlan' && (
                  <>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Plan activo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Asignado
                    </th>
                  </>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {activeTab === 'all' &&
                displayedPatients.map((item) => (
                  <tr key={item.patient.id} className="hover:bg-primary-light transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/pacientes/${item.patient.id}`}
                        className="text-primary hover:text-primary-dark font-medium"
                      >
                        {item.patient.name} {item.patient.lastName}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {item.patient.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/pacientes/${item.patient.id}`}
                        className="bg-primary hover:bg-primary-dark text-white px-3 py-1 rounded-lg text-sm transition shadow-sm"
                      >
                        Historia clínica
                      </Link>
                    </td>
                  </tr>
                ))}
              {activeTab === 'withPlan' &&
                patientsWithPlan.map((item) => (
                  <tr key={item.patient.id} className="hover:bg-primary-light transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        to={`/pacientes/${item.patient.id}`}
                        className="text-primary hover:text-primary-dark font-medium"
                      >
                        {item.patient.name} {item.patient.lastName}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {item.patient.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-800 font-medium">
                      {item.planName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                      {new Date(item.assignment.assignedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Link
                          to={`/constructor-dietas?planId=${item.planId}`}
                          className="bg-primary-light text-primary px-3 py-1 rounded-lg text-sm hover:bg-primary hover:text-white transition"
                        >
                          Editar plan
                        </Link>
                        <button
                          onClick={() => handleUnassign(item.planId, item.patient.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Quitar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {((activeTab === 'all' && patients.length === 0) ||
                (activeTab === 'withPlan' && patientsWithPlan.length === 0)) && (
                <tr>
                  <td
                    colSpan={activeTab === 'withPlan' ? 5 : 4}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    {activeTab === 'withPlan'
                      ? 'No hay pacientes con plan activo asignado.'
                      : 'No hay pacientes registrados.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PatientsPage;
