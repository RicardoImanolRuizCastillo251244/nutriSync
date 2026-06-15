import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const nutriologistName = user?.name || 'Nutriólogo';

  const handleLogout = async () => {
    await logout();
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-md">
      <div className="p-4 border-b border-gray-200 flex justify-center">
        <img src="/logo.png" alt="NutriSync" className="h-10 w-auto" />
      </div>
      <nav className="flex-1 p-4 space-y-1">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-lg transition ${
              isActive
                ? 'bg-primary-light text-primary font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/pacientes"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-lg transition ${
              isActive
                ? 'bg-primary-light text-primary font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          Pacientes
        </NavLink>
        <NavLink
          to="/constructor-dietas"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-lg transition ${
              isActive
                ? 'bg-primary-light text-primary font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          Constructor de Dietas
        </NavLink>
        <NavLink
          to="/adherencia"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-lg transition ${
              isActive
                ? 'bg-primary-light text-primary font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          Adherencia
        </NavLink>
        <NavLink
          to="/medicacion"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-lg transition ${
              isActive
                ? 'bg-primary-light text-primary font-semibold'
                : 'text-gray-700 hover:bg-gray-100'
            }`
          }
        >
          Medicación
        </NavLink>
      </nav>
      <div className="p-4 border-t border-gray-200 text-sm">
        <span className="text-gray-500">Nutriólogo: {nutriologistName}</span>
        <button
          onClick={handleLogout}
          className="block w-full text-left mt-3 text-primary hover:text-primary-dark transition font-medium"
        >
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
