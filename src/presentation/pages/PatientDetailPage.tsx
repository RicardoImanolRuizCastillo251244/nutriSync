import { useParams, Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useClinicalRecord } from '../../adapters/useClinicalRecord';
import { usePatients } from '../../adapters/usePatients';
import { usePatientActivePlan } from '../../adapters/usePatientActivePlan';
import type { ClinicalRecord } from '../../core/entities/ClinicalRecord';
import { calculateNutritionalMetrics } from '../../core/usecases/clinicalCalculations';
import type { BodyMetrics } from '../../core/usecases/clinicalCalculations';
import { NoRecordFallback, PatientDetailRecordForm } from '../components/PatientDetailForm';

/**
 * Calcula la edad en años a partir de una fecha de nacimiento.
 */
function calculateAge(birthDate: string): number {
  const birth = new Date(birthDate);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age;
}

const PatientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const patientId = id || '';

  const { latestRecord, isLoading, error, createRecord, updateRecord, isCreating, isUpdating } =
    useClinicalRecord(patientId);
  const { patients } = usePatients();

  // Obtener los datos del paciente actual para calcular edad y género
  const currentPatient = useMemo(
    () => patients.find((p) => p.id === patientId),
    [patients, patientId]
  );

  const patientAge = currentPatient?.birthDate ? calculateAge(currentPatient.birthDate) : 0;
  const patientIsMale = currentPatient?.gender === 'male';

  // Estado local para el formulario (copia editable)
  const [formData, setFormData] = useState<ClinicalRecord | null>(latestRecord);

  useEffect(() => {
    if (latestRecord) {
      setFormData(latestRecord);
    }
  }, [latestRecord]);

  const handleChange = (field: keyof ClinicalRecord, value: string | number | boolean) => {
    if (formData) {
      setFormData({ ...formData, [field]: value });
    }
  };

  const handleSave = () => {
    if (formData) {
      updateRecord({ id: formData.id, updates: formData });
    }
  };

  const recalculateMetrics = () => {
    if (!formData || patientAge <= 0) return;

    const bodyMetrics: BodyMetrics = {
      weight: formData.weight || 0,
      height: formData.height || 0,
      age: patientAge,
      isMale: patientIsMale,
      physicalActivity:
        (formData.physicalActivity as BodyMetrics['physicalActivity']) || 'Sedentario',
    };

    const metrics = calculateNutritionalMetrics(bodyMetrics);

    setFormData({
      ...formData,
      bmi: metrics.bmi,
      bmiClassification: metrics.bmiClassification,
      tmb: metrics.tmb,
      get: metrics.get,
      recommendedWater: metrics.recommendedWater,
      recommendedProtein: metrics.recommendedProtein,
    });
  };

  if (isLoading) return <div className="p-4 text-gray-500">Cargando historia clínica...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error.message}</div>;

  if (!currentPatient) {
    return <div className="p-4 text-gray-500">Paciente no encontrado.</div>;
  }

  if (!latestRecord) {
    return (
      <div className="space-y-6">
        <NoRecordFallback patientId={patientId} onCreate={createRecord} isCreating={isCreating} />
        <ActivePlanSection patientId={patientId} />
      </div>
    );
  }

  // Si formData aún no está sincronizado, mostramos loading
  if (!formData) return <div className="p-4">Preparando formulario...</div>;

  return (
    <PatientDetailRecordForm
      record={formData}
      onChange={handleChange}
      isSaving={isUpdating}
      onSave={handleSave}
      onRecalculate={recalculateMetrics}
      patientInfo={{
        name: `${currentPatient.name} ${currentPatient.lastName}`,
        age: patientAge,
        gender: currentPatient.gender === 'male' ? 'Masculino' : 'Femenino',
      }}
    />
  );
};

/**
 * Sección que muestra el plan activo del paciente.
 * Incluye enlaces para editar el plan o asignar uno nuevo.
 */
const ActivePlanSection = ({ patientId }: { patientId: string }) => {
  const { data: activePlan, isLoading } = usePatientActivePlan(patientId);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 max-w-5xl mx-auto">
        <p className="text-gray-500">Cargando plan activo...</p>
      </div>
    );
  }

  if (!activePlan) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Plan de dieta</h2>
            <p className="text-sm text-gray-500 mt-1">
              Este paciente no tiene un plan activo asignado.
            </p>
          </div>
          <Link
            to={`/constructor-dietas?patientId=${patientId}`}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg shadow-sm transition text-sm"
          >
            Asignar plan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-green-200 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Plan activo</h2>
          <p className="text-primary font-medium mt-1">{activePlan.name}</p>
          <p className="text-xs text-gray-400 mt-1">
            Creado el {new Date(activePlan.createdAt).toLocaleDateString()}
          </p>
        </div>
        <Link
          to={`/constructor-dietas?planId=${activePlan.id}`}
          className="bg-primary-light text-primary hover:bg-primary hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          Editar plan
        </Link>
      </div>
    </div>
  );
};

export default PatientDetailPage;
