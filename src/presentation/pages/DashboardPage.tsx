import { useState, useMemo } from 'react';
import { usePatients } from '../../adapters/usePatients';
import { Link } from 'react-router-dom';
import AddPatientModal from '../components/AddPatientModal';
import type { PatientFormData } from '../../utils/validations';
import type { Patient } from '../../core/entities/Patient';

/** Tarjeta de estadística individual */
const StatCard = ({
  label,
  value,
  icon,
  colorClass = 'bg-primary',
}: {
  label: string;
  value: string | number;
  icon: string;
  colorClass?: string;
}) => (
  <div className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
    <div
      className={`w-12 h-12 rounded-full flex items-center justify-center text-white text-xl ${colorClass}`}
    >
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { patients, isLoading, createPatient, createPatientMutation } = usePatients();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Calcular estadísticas reales desde los pacientes
  const stats = useMemo(() => {
    const total = patients.length;
    const thisMonth = new Date().getMonth();
    const thisYear = new Date().getFullYear();
    const newThisMonth = patients.filter((p) => {
      const d = new Date(p.createdAt);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    }).length;
    return { total, newThisMonth };
  }, [patients]);

  const handleAddPatient = async (data: PatientFormData) => {
    try {
      await createPatient(data as Omit<Patient, 'id' | 'createdAt' | 'nutritionistId'>);
      setIsModalOpen(false);
    } catch {
      // El error ya se muestra globalmente via toast
    }
  };

  if (isLoading) {
    return <div className="text-center text-gray-500 mt-10">Cargando dashboard...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 border-l-4 border-primary pl-3">
          Panel de Control
        </h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-xl shadow-sm transition flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo paciente
        </button>
      </div>

      {/* Tarjetas de estadísticas con datos reales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard
          label="Pacientes totales"
          value={stats.total}
          icon="👥"
          colorClass="bg-blue-500"
        />
        <StatCard
          label="Nuevos este mes"
          value={stats.newThisMonth}
          icon="🆕"
          colorClass="bg-green-500"
        />
        <StatCard label="Planes activos" value="-" icon="📋" colorClass="bg-purple-500" />
        <StatCard label="Alertas" value="0" icon="🔔" colorClass="bg-amber-500" />
      </div>

      {/* Tabla de pacientes recientes */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-primary-light bg-opacity-30">
          <h2 className="text-lg font-semibold text-gray-800">Pacientes registrados</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Registro
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {patients.slice(0, 5).map((patient) => (
                <tr key={patient.id} className="hover:bg-primary-light transition">
                  <td className="px-6 py-4 whitespace-nowrap text-gray-800 font-medium">
                    {patient.name} {patient.lastName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-500">{patient.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                    {new Date(patient.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/pacientes/${patient.id}`}
                      className="bg-primary hover:bg-primary-dark text-white px-3 py-1 rounded-lg text-sm transition shadow-sm"
                    >
                      Ver historia
                    </Link>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No hay pacientes registrados aún. ¡Crea el primero!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddPatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddPatient}
        isPending={createPatientMutation.isPending}
      />
    </div>
  );
};

export default DashboardPage;
