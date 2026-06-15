import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  getRowKey: (item: T) => string;
  onRowClick?: (item: T) => void;
}

/**
 * Componente de tabla genérico reutilizable.
 * Soporta estados de carga, vacío, y filas clickeables.
 *
 * @example
 * <DataTable
 *   columns={[{ key: 'name', header: 'Nombre', render: (p) => p.name }]}
 *   data={patients}
 *   getRowKey={(p) => p.id}
 *   emptyMessage="No hay pacientes registrados"
 * />
 */
export function DataTable<T>({
  columns,
  data,
  isLoading,
  emptyMessage = 'Sin registros',
  getRowKey,
  onRowClick,
}: DataTableProps<T>) {
  if (isLoading) {
    return <div className="text-gray-500 text-center py-10">Cargando...</div>;
  }

  if (data.length === 0) {
    return <div className="text-gray-500 text-center py-10">{emptyMessage}</div>;
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${col.className ?? ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((item) => (
              <tr
                key={getRowKey(item)}
                onClick={() => onRowClick?.(item)}
                className={`hover:bg-primary-light transition ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-4 whitespace-nowrap">
                    {col.render(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
