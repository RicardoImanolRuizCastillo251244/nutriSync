import { useState } from 'react';
import type { DietPlan } from '../../core/entities/DietPlan';
import type { Patient } from '../../core/entities/Patient';

interface AssignPlanModalProps {
  plan: DietPlan;
  patients: Patient[];
  isOpen: boolean;
  isPending: boolean;
  onAssign: (planId: string, patientId: string) => void;
  onClose: () => void;
}

const AssignPlanModal = ({
  plan,
  patients,
  isOpen,
  isPending,
  onAssign,
  onClose,
}: AssignPlanModalProps) => {
  const [selectedPatientId, setSelectedPatientId] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      alert('Selecciona un paciente');
      return;
    }
    onAssign(plan.id, selectedPatientId);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Asignar plan a paciente</h2>
        <p className="text-gray-600 mb-4">
          Plan: <span className="font-medium">{plan.name}</span>
        </p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">Paciente</label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              required
            >
              <option value="">-- Seleccionar --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.lastName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark disabled:opacity-50"
            >
              {isPending ? 'Asignando...' : 'Asignar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignPlanModal;
