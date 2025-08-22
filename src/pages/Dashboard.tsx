import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotifications } from '../context/NotificationContext.tsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { GlobalSearch } from '../components/GlobalSearch.tsx';
import { Sidebar } from '../components/Sidebar';
import { 
  Package, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  Users, 
  CheckCircle, 
  Eye,
  Calendar,
  MapPin,
  Search,
  Filter
} from 'lucide-react';

interface LostItem {
  lostId: number;
  itemName: string;
  description: string;
  lostLocation: string;
  lostDate: string;
  status: string;
  category?: string;
  imageUrl?: string;
}

interface StatCard {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  link?: string;
}

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const { notifications, clearNotifications } = useNotifications();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [recentLostItems, setRecentLostItems] = useState<LostItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState<LostItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalLost: 0,
    totalFound: 0,
    pendingClaims: 0,
    resolvedClaims: 0
  });
  
  const itemsPerPage = 6;

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Fetch lost items
      const lostResponse = await axios.get('http://localhost:8088/lost-items', { headers });
      const lostItems = lostResponse.data.map((item: any) => ({
        lostId: item.lostId,
        itemName: item.itemName,
        description: item.description,
        lostLocation: item.lostLocation,
        lostDate: item.lostDate.toString(),
        status: item.status,
        category: item.category || 'Other',
        imageUrl: item.imageUrl || null
      }));
      
      setRecentLostItems(lostItems.slice(0, 10));
      setFilteredItems(lostItems.slice(0, 10));
      setStats(prev => ({ ...prev, totalLost: lostItems.length }));
      
      // Fetch found items count
      const foundResponse = await axios.get('http://localhost:8088/found-items', { headers });
      setStats(prev => ({ ...prev, totalFound: foundResponse.data.length }));
      
      // Fetch claims statistics
      const claimsResponse = await axios.get('http://localhost:8088/matches/stats', { headers });
      setStats(prev => ({ 
        ...prev, 
        pendingClaims: claimsResponse.data.pending || 0,
        resolvedClaims: claimsResponse.data.resolved || 0
      }));
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  const statCards: StatCard[] = [
    {
      title: 'Total Lost Items',
      value: stats.totalLost,
      icon: <Package className="w-6 h-6" />,
      color: 'bg-gradient-to-r from-red-500 to-red-600',
      trend: 12,
      link: '/lost-items'
    },
    {
      title: 'Total Found Items',
      value: stats.totalFound,
      icon: <CheckCircle className="w-6 h-6" />,
      color: 'bg-gradient-to-r from-green-500 to-green-600',
      trend: 8,
      link: '/found-items'
    },
    {
      title: 'Pending Claims',
      value: stats.pendingClaims,
      icon: <Clock className="w-6 h-6" />,
      color: 'bg-gradient-to-r from-yellow-500 to-yellow-600',
      link: '/manage-claims'
    },
    {
      title: 'Resolved Claims',
      value: stats.resolvedClaims,
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-gradient-to-r from-blue-500 to-blue-600',
      trend: 15,
      link: '/manage-claims'
    }
  ];

  // Rest of the component remains the same...
  // Filter items based on search
  useEffect(() => {
    const filtered = recentLostItems.filter((item) =>
      item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.lostLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.status.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredItems(filtered);
    setCurrentPage(1);
  }, [searchQuery, recentLostItems]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'found': return 'bg-green-100 text-green-800';
      case 'claimed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-8 py-4 flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user.username}!</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <GlobalSearch />
              
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="relative p-2 text-gray-600 hover:text-gray-800"
                >
                  <AlertCircle className="w-6 h-6" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg z-50">
                    <div className="p-4 border-b">
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold">Notifications</h3>
                        <button
                          onClick={clearNotifications}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-gray-500">No new notifications</p>
                      ) : (
                        notifications.map((notification) => (
                          <div key={notification.id} className="p-4 border-b hover:bg-gray-50">
                            <p className="text-sm">{notification.message}</p>
                            <p className="text-xs text-gray-500">{notification.timestamp}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={logout}
                className="px-4 py-2 text-sm text-red-600 hover:text-red-800"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((card, index) => (
              <Link key={index} to={card.link || '#'}>
                <div className={`${card.color} text-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">{card.title}</p>
                      <p className="text-3xl font-bold mt-1">{card.value}</p>
                      {card.trend && (
                        <p className="text-sm opacity-75 mt-1">+{card.trend}% from last month</p>
                      )}
                    </div>
                    <div className="opacity-80">
                      {card.icon}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Recent Lost Items */}
          <div className="bg-white rounded-xl shadow-lg">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">Recent Lost Items</h2>
                <div className="flex items-center space-x-2">
                  <Search className="w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
            </div>
            
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading items...</p>
              </div>
            ) : (
              <div className="p-6">
                {currentItems.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No lost items found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {currentItems.map((item) => (
                      <div key={item.lostId} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-800">{item.itemName}</h3>
                            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center text-gray-600">
                            <MapPin className="w-4 h-4 mr-2" />
                            {item.lostLocation}
                          </div>
                          <div className="flex items-center text-gray-600">
                            <Calendar className="w-4 h-4 mr-2" />
                            {new Date(item.lostDate).toLocaleDateString()}
                          </div>
                        </div>
                        
                        <Link
                          to={`/lost-items/${item.lostId}`}
                          className="mt-3 block text-center bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
                
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mt-6">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border rounded-lg disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <span className="px-4 py-2">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border rounded-lg disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};