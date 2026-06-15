import { useState } from 'react';
import { usePatients } from '../../adapters/usePatients';
import { useAdherence } from '../../adapters/useAdherence';
import AdherenceCharts from '../components/AdherenceCharts';

const AdherencePage = () => {
  const { patients } = usePatients();
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const { records, isLoading, error } = useAdherence(selectedPatientId);

  const handlePatientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedPatientId(e.target.value);
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3 mb-6">
        Seguimiento de adherencia
      </h1>

      <div className="bg-white rounded-xl shadow-md p-5 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar paciente</label>
        <select
          value={selectedPatientId}
          onChange={handlePatientChange}
          className="w-full md:w-80 border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary focus:border-primary"
        >
          <option value="">-- Elige un paciente --</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} {p.lastName}
            </option>
          ))}
        </select>
      </div>

      {selectedPatientId && isLoading && (
        <div className="text-center text-gray-500 py-10">Cargando datos de adherencia...</div>
      )}
      {selectedPatientId && error && (
        <div className="text-red-500 text-center py-10">Error al cargar los datos</div>
      )}
      {selectedPatientId && records.length === 0 && !isLoading && (
        <div className="text-center text-gray-500 py-10">
          No hay registros de adherencia para este paciente (simula datos automáticos)
        </div>
      )}
      {selectedPatientId && records.length > 0 && <AdherenceCharts records={records} />}
    </div>
  );
};

export default AdherencePage;
