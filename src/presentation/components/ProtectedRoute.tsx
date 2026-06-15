import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Ruta protegida que verifica que el usuario esté autenticado.
 * Además verifica que el usuario tenga rol de 'nutritionist' para acceder al panel.
 *
 * RN-010: Solo los nutriólogos pueden acceder al panel de administración.
 */
const ProtectedRoute = () => {
  const { user, isLoading } = useAuth();

  // Mientras se carga el estado de autenticación, mostrar spinner
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Verificando sesión...</div>
      </div>
    );
  }

  // Si no hay usuario autenticado, redirigir a login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Verificar rol: solo nutricionistas pueden acceder
  if (user.role !== 'nutritionist') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600">Acceso denegado</h2>
          <p className="text-gray-600 mt-2">Solo los nutriólogos pueden acceder a este panel.</p>
        </div>
      </div>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
