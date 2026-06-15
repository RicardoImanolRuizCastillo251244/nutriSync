export interface DashboardStats {
  totalPatients: number;
  newPatientsThisMonth: number;
  averageAdherence: number; // porcentaje
  pendingAlerts: number;
}

export interface RecentPatient {
  id: string;
  name: string;
  lastName: string;
  lastVisit: string;
  adherence: number;
}

// Datos simulados
const mockStats: DashboardStats = {
  totalPatients: 24,
  newPatientsThisMonth: 5,
  averageAdherence: 68,
  pendingAlerts: 3,
};

const mockRecentPatients: RecentPatient[] = [
  { id: '1', name: 'María', lastName: 'González', lastVisit: '2025-03-10', adherence: 85 },
  { id: '2', name: 'Carlos', lastName: 'Ramírez', lastVisit: '2025-03-09', adherence: 42 },
  { id: '3', name: 'Lucía', lastName: 'Fernández', lastVisit: '2025-03-08', adherence: 91 },
  { id: '4', name: 'Jorge', lastName: 'Mendoza', lastVisit: '2025-03-07', adherence: 33 },
  { id: '5', name: 'Ana', lastName: 'Torres', lastVisit: '2025-03-06', adherence: 76 },
];

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    return new Promise((resolve) => setTimeout(() => resolve(mockStats), 300));
  },
  getRecentPatients: async (): Promise<RecentPatient[]> => {
    return new Promise((resolve) => setTimeout(() => resolve(mockRecentPatients), 300));
  },
};
