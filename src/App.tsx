import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './presentation/layouts/MainLayout';
import ProtectedRoute from './presentation/components/ProtectedRoute';

// Lazy loading de páginas para mejorar el bundle size inicial
const LoginPage = lazy(() => import('./presentation/pages/LoginPage'));
const DashboardPage = lazy(() => import('./presentation/pages/DashboardPage'));
const PatientsPage = lazy(() => import('./presentation/pages/PatientsPage'));
const PatientDetailPage = lazy(() => import('./presentation/pages/PatientDetailPage'));
const DietBuilderPage = lazy(() => import('./presentation/pages/DietBuilderPage'));
const AdherencePage = lazy(() => import('./presentation/pages/AdherencePage'));
const MedicationPage = lazy(() => import('./presentation/pages/MedicationPage'));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="text-gray-500 text-lg">Cargando...</div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/pacientes" element={<PatientsPage />} />
              <Route path="/pacientes/:id" element={<PatientDetailPage />} />
              <Route path="/constructor-dietas" element={<DietBuilderPage />} />
              <Route path="/adherencia" element={<AdherencePage />} />
              <Route path="/medicacion" element={<MedicationPage />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
