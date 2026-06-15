import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const MainLayout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b-2 border-primary-light px-6 py-4 flex justify-between items-center shadow-sm">
          <h1 className="text-xl font-semibold text-gray-800">Panel del Nutriólogo</h1>
          <div className="text-gray-500 text-sm">Bienvenido, Nutriólogo</div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
