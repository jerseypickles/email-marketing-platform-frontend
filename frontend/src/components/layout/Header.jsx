// frontend/src/components/layout/Header.jsx
import { Bell, Settings } from 'lucide-react';

export const Header = ({ title }) => {
  return (
    <header className="bg-white shadow-sm border-b px-8 py-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        
        <div className="flex items-center gap-4">
          <button className="p-2 text-gray-500 hover:text-gray-700 relative">
            <Bell size={20} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          <button className="p-2 text-gray-500 hover:text-gray-700">
            <Settings size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};