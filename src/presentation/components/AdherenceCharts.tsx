import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { AdherenceRecord } from '../../core/entities/AdherenceRecord';

interface AdherenceChartsProps {
  records: AdherenceRecord[];
}

const getMoodLabel = (mood: number): string => {
  switch (mood) {
    case 1:
      return 'Muy mal';
    case 2:
      return 'Mal';
    case 3:
      return 'Regular';
    case 4:
      return 'Bien';
    case 5:
      return 'Excelente';
    default:
      return '';
  }
};

const AdherenceCharts = ({ records }: AdherenceChartsProps) => {
  // Preparar datos para gráficos (ordenados por fecha)
  const chartData = [...records]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((record) => ({
      date: record.date.slice(5), // mostrar MM-DD
      comidas: (record.mealCompliance / 5) * 100,
      agua: record.waterIntake,
      estado: record.mood,
      medicinas: record.medicationsTaken ? 1 : 0,
    }));

  return (
    <div className="space-y-8">
      {/* Cumplimiento de comidas (%) */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Cumplimiento de comidas (%)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="comidas"
              stroke="#3D4943"
              name="% cumplimiento"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Consumo de agua (vasos) */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Consumo de agua (vasos/día)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 10]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="agua" fill="#3D4943" name="Vasos" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Estado emocional */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Estado emocional</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[1, 5]} tickFormatter={getMoodLabel} />
            <Tooltip formatter={(value: number | string) => getMoodLabel(Number(value))} />
            <Legend />
            <Line type="monotone" dataKey="estado" stroke="#3D4943" name="Estado" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdherenceCharts;
