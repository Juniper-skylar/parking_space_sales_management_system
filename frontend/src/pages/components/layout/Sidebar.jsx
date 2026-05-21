import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Car, 
  ParkingCircle, 
  History, 
  CreditCard, 
  FileText, 
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/cars', name: 'Cars', icon: Car },
    { path: '/slots', name: 'Parking Slots', icon: ParkingCircle },
    { path: '/records', name: 'Parking Records', icon: History },
    { path: '/payments', name: 'Payments & Bills', icon: CreditCard },
    { path: '/reports', name: 'Reports', icon: FileText },
  ];

  return (
    <aside
      className={`bg-gray-900 text-white flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Header with toggle button */}
      <div className={`p-4 border-b border-gray-700 flex items-center justify-between ${isCollapsed ? 'justify-center' : ''}`}>
        {!isCollapsed && <span className="text-2xl font-bold">SmartPark</span>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded-lg hover:bg-gray-800 transition"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 mt-6">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition ${
                isActive ? 'bg-gray-800 text-white border-r-4 border-blue-500' : ''
              } ${isCollapsed ? 'justify-center' : 'space-x-3'}`
            }
            title={isCollapsed ? item.name : undefined}  // tooltip on hover when collapsed
          >
            <item.icon size={20} />
            {!isCollapsed && <span>{item.name}</span>}
          </NavLink>
        ))}

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className={`flex items-center px-6 py-3 text-gray-300 hover:bg-red-600 hover:text-white transition w-full mt-6 ${
            isCollapsed ? 'justify-center' : 'space-x-3'
          }`}
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut size={20} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;