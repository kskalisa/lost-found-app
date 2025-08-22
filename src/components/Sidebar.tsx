import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { 
  LayoutDashboard, Eye, CheckCircle, AlertTriangle, Users, 
  HelpCircle, User, Bell, MessageCircle, Package, LogOut, Shield, Tags,
  Menu, X
} from 'lucide-react';
import { useState, useEffect } from 'react';

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      
      // Close sidebar when switching to mobile view
      if (!mobile) {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const commonLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Lost Items', path: '/lost-items', icon: Eye },
    { name: 'Found Items', path: '/found-items', icon: CheckCircle },
    { name: 'Report Missing', path: '/report-missing', icon: AlertTriangle },
    { name: 'Report Found', path: '/report-found', icon: Package },
  ];

  const adminLinks = [
    { name: 'Manage Claims', path: '/manage-claims', icon: Shield },
    { name: 'Manage Categories', path: '/manage-categories', icon: Tags },
    { name: 'View Users', path: '/view-users', icon: Users },
  ];

  const userLinks = [
    { name: 'FAQs', path: '/faqs', icon: HelpCircle },
    { name: 'Account', path: '/account', icon: User },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Messages', path: '/messaging', icon: MessageCircle },
  ];

  const linksToShow = [
    ...commonLinks,
    ...(user.role === 'ADMIN' ? adminLinks : userLinks),
  ];

  const isActiveLink = (path: string) => location.pathname === path;

  const toggleSidebar = () => setIsOpen(!isOpen);

  const SidebarContent = () => (
    <>
      {/* Header Section */}
      <div className="p-6 border-b border-green-200/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {user.username?.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-800 truncate">{user.username}</h3>
              <div className="flex items-center space-x-2">
                {user.role === 'ADMIN' && <Shield className="w-3 h-3 text-green-600" />}
                <p className="text-sm text-gray-600 capitalize">{user.role.toLowerCase()}</p>
              </div>
            </div>
          </div>
          {isMobile && (
            <button 
              onClick={toggleSidebar}
              className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-green-50 ml-4"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {linksToShow.map((link) => {
          const Icon = link.icon;
          const isActive = isActiveLink(link.path);
          
          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => isMobile && setIsOpen(false)}
              className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-green-500/10 to-green-600/10 text-green-800 border border-green-500/20 shadow-md bg-white'
                  : 'text-gray-700 hover:bg-green-50 hover:text-green-800'
              }`}
            >
              <Icon className={`w-5 h-5 mr-3 transition-colors ${
                isActive ? 'text-green-600' : 'text-gray-500 group-hover:text-green-600'
              }`} />
              <span className="truncate">{link.name}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 bg-green-500 rounded-full"></div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Section */}
      <div className="p-4 border-t border-green-200/60">
        <button
          onClick={handleLogout}
          className="group w-full flex items-center px-4 py-3 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5 mr-3 group-hover:translate-x-1 transition-transform" />
          <span>Sign Out</span>
        </button>
        
        {/* App Branding */}
        <div className="mt-4 pt-4 border-t border-green-200/40">
          <div className="text-center">
            <div className="text-xs text-green-700 font-medium tracking-wider uppercase">
              Lost & Found
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Auca lost & Found hub
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Hamburger menu for mobile */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 rounded-md bg-green-500 text-white shadow-lg lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Overlay for mobile */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div 
        className={`
          fixed lg:relative inset-y-0 left-0 z-50 w-72 min-h-screen bg-gradient-to-b from-white via-green-50 to-white text-gray-800 shadow-2xl border-r border-green-100
          transform transition-transform duration-300 ease-in-out lg:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <SidebarContent />
      </div>
    </>
  );
};