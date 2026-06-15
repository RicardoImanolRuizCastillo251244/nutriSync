import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useMedications } from '../../adapters/useMedications';
import { usePatients } from '../../adapters/usePatients';
import type { Medication } from '../../core/entities/Medication';
import { medicationSchema } from '../../utils/validations';
import type { MedicationFormData } from '../../utils/validations';

type Tab = 'active' | 'history';

const MedicationPage = () => {
  const { medications, isLoading, error, createMedication, updateMedication, deleteMedication } =
    useMedications();
  const { patients } = usePatients();
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('active');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      patientId: '',
      name: '',
      dosage: '',
      frequency: '',
      notes: '',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '',
      active: true,
    },
  });

  const selectedPatientName = useMemo(() => {
    const id = watch('patientId');
    return patients.find((patient) => patient.id === id)?.name ?? '';
  }, [patients, watch('patientId')]);

  // Separar medicamentos activos e históricos
  const activeMeds = useMemo(() => medications.filter((m) => m.active), [medications]);
  const historicalMeds = useMemo(
    () =>
      medications.filter((m) => {
        if (!m.active) return true;
        if (m.endDate && new Date(m.endDate) < new Date()) {
          return true;
        }
        return false;
      }),
    [medications]
  );

  const onSubmit = async (data: MedicationFormData) => {
    try {
      const payload = { ...data, notes: data.notes ?? '' };
      if (selectedMedication) {
        await updateMedication.mutateAsync({ id: selectedMedication.id, updates: payload });
        toast.success('Medicamento actualizado correctamente');
      } else {
        await createMedication.mutateAsync(payload);
        toast.success('Medicamento creado correctamente');
      }
      reset();
      setSelectedMedication(null);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Error al guardar el medicamento';
      toast.error(message);
    }
  };

  const handleEdit = (medication: Medication) => {
    setSelectedMedication(medication);
    reset({
      patientId: medication.patientId,
      name: medication.name,
      dosage: medication.dosage,
      frequency: medication.frequency,
      notes: medication.notes,
      startDate: medication.startDate,
      endDate: medication.endDate ?? '',
      active: medication.active,
    });
  };

  /** Archivar: cambiar active a false */
  const handleArchive = async (medication: Medication) => {
    if (!confirm('¿Archivar este medicamento? Pasará al historial.')) return;
    try {
      await updateMedication.mutateAsync({
        id: medication.id,
        updates: { active: false, endDate: new Date().toISOString().slice(0, 10) },
      });
      toast.success('Medicamento archivado');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Error al archivar';
      toast.error(message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este medicamento permanentemente?')) return;
    try {
      await deleteMedication.mutateAsync(id);
      toast.success('Medicamento eliminado');
      if (selectedMedication?.id === id) {
        setSelectedMedication(null);
        reset();
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Error al eliminar';
      toast.error(message);
    }
  };

  if (isLoading) {
    return <div className="text-gray-500 text-center py-10">Cargando medicación...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-10">Error: {(error as Error).message}</div>;
  }

  const MedCard = ({ medication }: { medication: Medication }) => (
    <div className="rounded-3xl border border-gray-200 p-4 bg-gray-50">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-800">{medication.name}</h3>
          <p className="text-sm text-gray-600">
            {medication.dosage} · {medication.frequency}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            medication.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
          }`}
        >
          {medication.active ? 'Activo' : 'Inactivo'}
        </span>
      </div>
      <p className="text-sm text-gray-600 mt-3">
        Paciente: {patients.find((p) => p.id === medication.patientId)?.name ?? 'Desconocido'}
      </p>
      {medication.startDate && (
        <p className="text-xs text-gray-400 mt-1">
          {medication.startDate}
          {medication.endDate ? ` → ${medication.endDate}` : ''}
        </p>
      )}
      <div className="mt-4 flex gap-2 flex-wrap">
        {medication.active && (
          <>
            <button
              type="button"
              onClick={() => handleEdit(medication)}
              className="rounded-xl border border-primary px-3 py-1 text-sm text-primary hover:bg-primary-light"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => handleArchive(medication)}
              className="rounded-xl border border-amber-200 px-3 py-1 text-sm text-amber-700 hover:bg-amber-50"
            >
              Archivar
            </button>
          </>
        )}
        {!medication.active && (
          <button
            type="button"
            onClick={() => handleEdit(medication)}
            className="rounded-xl border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            Revisar
          </button>
        )}
        <button
          type="button"
          onClick={() => handleDelete(medication.id)}
          className="rounded-xl border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
        >
          Eliminar
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        {/* Formulario */}
        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6 gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Medicación</h1>
              <p className="text-gray-500 text-sm">
                Gestiona tratamientos farmacológicos por paciente.
              </p>
            </div>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Paciente</span>
                <select
                  {...register('patientId')}
                  className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-700 focus:border-primary focus:ring-primary"
                >
                  <option value="">Selecciona un paciente</option>
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name} {patient.lastName}
                    </option>
                  ))}
                </select>
                {errors.patientId && (
                  <span className="text-xs text-red-500">{errors.patientId.message}</span>
                )}
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Nombre del medicamento</span>
                <input
                  {...register('name')}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
                />
                {errors.name && <span className="text-xs text-red-500">{errors.name.message}</span>}
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Dosis</span>
                <input
                  {...register('dosage')}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
                />
                {errors.dosage && (
                  <span className="text-xs text-red-500">{errors.dosage.message}</span>
                )}
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Frecuencia</span>
                <input
                  {...register('frequency')}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
                />
                {errors.frequency && (
                  <span className="text-xs text-red-500">{errors.frequency.message}</span>
                )}
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Inicio</span>
                <input
                  type="date"
                  {...register('startDate')}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
                />
                {errors.startDate && (
                  <span className="text-xs text-red-500">{errors.startDate.message}</span>
                )}
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Fin</span>
                <input
                  type="date"
                  {...register('endDate')}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Activo</span>
                <div className="mt-2 flex items-center gap-2">
                  <input type="checkbox" {...register('active')} />
                  <span className="text-sm text-gray-600">Mantener activo</span>
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Notas</span>
              <textarea
                rows={3}
                {...register('notes')}
                className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 focus:border-primary focus:ring-primary"
              />
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              {selectedMedication && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMedication(null);
                    reset();
                  }}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
                >
                  Cancelar edición
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-primary px-4 py-2 text-white shadow-sm transition hover:bg-primary-dark disabled:opacity-60"
              >
                {selectedMedication ? 'Actualizar medicamento' : 'Agregar medicamento'}
              </button>
            </div>
          </form>
          {selectedPatientName && (
            <p className="text-xs text-gray-500 mt-3">
              Paciente seleccionado: {selectedPatientName}
            </p>
          )}
        </div>

        {/* Lista con tabs */}
        <div className="w-full md:w-96 bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <div className="flex border-b border-gray-200 mb-4">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3 py-2 text-sm font-medium transition ${
                activeTab === 'active'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Activos ({activeMeds.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-2 text-sm font-medium transition ${
                activeTab === 'history'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Historial ({historicalMeds.length})
            </button>
          </div>

          {activeTab === 'active' && (
            <div className="space-y-3">
              {activeMeds.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No hay medicamentos activos.</p>
              ) : (
                activeMeds.map((med) => <MedCard key={med.id} medication={med} />)
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-3">
              {historicalMeds.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No hay medicamentos en el historial.
                </p>
              ) : (
                historicalMeds.map((med) => <MedCard key={med.id} medication={med} />)
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicationPage;
