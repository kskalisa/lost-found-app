// src/pages/ViewLostItems.tsx
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { 
  Search, MapPin, Calendar, Package, AlertCircle, CheckCircle, Clock, 
  Grid, List, ChevronLeft, ChevronRight, PlusCircle, Bell, FileText, Eye,
  Filter, MoreHorizontal, Download, Trash2, Edit3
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
  reportedBy?: number;
  contactInfo?: string;
}

export const ViewLostItems = () => {
  const { user } = useAuth();
  const { notifications, clearNotifications } = useNotifications();
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = viewMode === 'grid' ? 8 : 6;

  const categories = ['all', 'electronics', 'documents', 'clothing', 'accessories', 'bags', 'jewelry', 'other'];
  const statusOptions = ['all', 'OPEN', 'RESOLVED', 'CLOSED'];

  if (!user) return <Navigate to="/login" />;

  // Fetch lost items
  useEffect(() => {
    const fetchLostItems = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:8088/lost-items', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setLostItems(response.data || []);
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch lost items:', err);
        setError(err.response?.data?.message || 'Unable to load lost items. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchLostItems();
  }, []);

  // Filter and sort items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = lostItems.filter(item => {
      const matchesSearch = !searchQuery || 
        item.itemName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.lostLocation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || 
        item.category?.toLowerCase() === selectedCategory.toLowerCase();
      
      const matchesStatus = selectedStatus === 'all' || 
        item.status?.toUpperCase() === selectedStatus.toUpperCase();
      
      return matchesSearch && matchesCategory && matchesStatus;
    });

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.lostDate).getTime() - new Date(a.lostDate).getTime();
        case 'name':
          return (a.itemName || '').localeCompare(b.itemName || '');
        case 'location':
          return (a.lostLocation || '').localeCompare(b.lostLocation || '');
        case 'status':
          return (a.status || '').localeCompare(b.status || '');
        default:
          return 0;
      }
    });

    return filtered;
  }, [lostItems, searchQuery, selectedCategory, selectedStatus, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedItems.length / itemsPerPage);
  const currentItems = filteredAndSortedItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusBadge = (status: string) => {
    const normalizedStatus = status?.toUpperCase();
    
    switch (normalizedStatus) {
      case 'OPEN':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            <AlertCircle className="w-3 h-3 mr-1" /> Open
          </span>
        );
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" /> Resolved
          </span>
        );
      case 'CLOSED':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            <Clock className="w-3 h-3 mr-1" /> Closed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
            <AlertCircle className="w-3 h-3 mr-1" /> {status || 'Unknown'}
          </span>
        );
    }
  };

  const toggleItemSelection = (itemId: number) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const selectAllItems = () => {
    if (selectedItems.length === currentItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(currentItems.map(item => item.lostId));
    }
  };

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
          <div className="h-32 bg-green-100 rounded-lg mb-4"></div>
          <div className="h-4 bg-green-100 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-green-100 rounded w-1/2 mb-2"></div>
          <div className="h-3 bg-green-100 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-green-50 to-white">
      <div className="flex">
        {/* Sidebar */}
        <div className="hidden lg:block w-72 fixed left-0 top-0 h-full">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-72">
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-green-200/60 sticky top-0 z-40">
            <div className="px-6 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <h1 className="text-2xl font-semibold text-gray-800">Lost Items</h1>
                  {selectedItems.length > 0 && (
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full border border-green-200">
                      {selectedItems.length} selected
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-3">
                  {selectedItems.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-200">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-200">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  
                  <Link
                    to="/report-missing"
                    className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Report Lost Item
                  </Link>
                  
                  <div className="relative">
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <Bell className="w-6 h-6" />
                      {notifications.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center border-2 border-white">
                          {notifications.length}
                        </span>
                      )}
                    </button>
                    
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 z-50 border border-green-100">
                        <div className="p-4">
                          <div className="flex justify-between items-center mb-3">
                            <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                            <button
                              onClick={clearNotifications}
                              className="text-sm text-green-600 hover:text-green-800"
                            >
                              Clear all
                            </button>
                          </div>
                          <div className="max-h-64 overflow-y-auto">
                            {notifications.length === 0 ? (
                              <p className="text-sm text-gray-500 text-center py-4">No notifications</p>
                            ) : (
                              notifications.map((notification) => (
                                <div key={notification.id} className="py-3 border-b border-green-100 last:border-b-0">
                                  <p className="text-sm text-gray-800">{notification.message}</p>
                                  <p className="text-xs text-gray-500 mt-1">{notification.timestamp}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="px-6 py-6">
            {/* Page Header with gradient background */}
            <div className="bg-gradient-to-r from-green-400 to-green-500 rounded-xl shadow-lg p-6 mb-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Lost Items Repository</h2>
              <p className="text-green-100">Browse through all reported lost items. Use filters to narrow down your search.</p>
            </div>

            {/* Filters and Controls */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-green-100">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-64">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search Items</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search by name, location, or description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex gap-4 flex-wrap">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-3 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="px-3 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-3 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                    >
                      <option value="date">Date Lost</option>
                      <option value="name">Item Name</option>
                      <option value="location">Location</option>
                      <option value="status">Status</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">View</label>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`px-3 py-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                      >
                        <Grid className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`px-3 py-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                      >
                        <List className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Display */}
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-green-100">
                <AlertCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Items</h3>
                <p className="text-gray-600">{error}</p>
              </div>
            ) : currentItems.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-green-100">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-900 mb-2">No Lost Items Found</h3>
                <p className="text-gray-500 mb-6">
                  {searchQuery || selectedCategory !== 'all' || selectedStatus !== 'all'
                    ? 'Try adjusting your search or filters' 
                    : 'No lost items have been reported yet'}
                </p>
                {!searchQuery && selectedCategory === 'all' && selectedStatus === 'all' && (
                  <Link
                    to="/report-missing"
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-sm"
                  >
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Report Your Lost Item
                  </Link>
                )}
              </div>
            ) : (
              <>
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {currentItems.map((item) => (
                      <div key={item.lostId} className="bg-white rounded-xl shadow-sm border border-green-100 hover:shadow-md transition-all duration-200 overflow-hidden">
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={selectedItems.includes(item.lostId)}
                                onChange={() => toggleItemSelection(item.lostId)}
                                className="rounded border-green-300 text-green-600 focus:ring-green-500"
                              />
                              <span className="text-xs text-gray-500">#{item.lostId}</span>
                            </div>
                            <button className="p-1 text-gray-400 hover:text-gray-600">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>
                          
                          <div className="h-32 bg-gradient-to-br from-green-50 to-green-100 rounded-lg mb-4 flex items-center justify-center">
                            <Package className="h-10 w-10 text-green-500" />
                          </div>
                          
                          <div className="space-y-3">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {item.itemName}
                            </h3>
                            
                            <div className="space-y-2 text-sm text-gray-600">
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-2 text-green-500" />
                                <span className="truncate">{item.lostLocation}</span>
                              </div>
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2 text-green-500" />
                                <span>{new Date(item.lostDate).toLocaleDateString()}</span>
                              </div>
                            </div>
                            
                            <div className="flex justify-between items-center pt-2">
                              {getStatusBadge(item.status)}
                            </div>
                            
                            {item.description && (
                              <p className="text-sm text-gray-500 line-clamp-2 mt-2">
                                {item.description}
                              </p>
                            )}
                          </div>
                          
                          <button className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-medium rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center">
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm border border-green-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-green-50 border-b border-green-100">
                          <tr>
                            <th className="px-6 py-4 text-left">
                              <input
                                type="checkbox"
                                checked={selectedItems.length === currentItems.length && currentItems.length > 0}
                                onChange={selectAllItems}
                                className="rounded border-green-300 text-green-600 focus:ring-green-500"
                              />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Item</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Location</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Date Lost</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                            <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {currentItems.map((item) => (
                            <tr key={item.lostId} className="hover:bg-green-50/50 transition-colors">
                              <td className="px-6 py-4">
                                <input
                                  type="checkbox"
                                  checked={selectedItems.includes(item.lostId)}
                                  onChange={() => toggleItemSelection(item.lostId)}
                                  className="rounded border-green-300 text-green-600 focus:ring-green-500"
                                />
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center">
                                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                    <Package className="w-5 h-5 text-green-600" />
                                  </div>
                                  <div>
                                    <div className="font-medium text-gray-900">{item.itemName}</div>
                                    <div className="text-sm text-gray-500">#{item.lostId}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900">{item.lostLocation}</td>
                              <td className="px-6 py-4 text-sm text-gray-900">{new Date(item.lostDate).toLocaleDateString()}</td>
                              <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center space-x-2">
                                  <button className="p-1 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button className="p-1 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mt-8">
                    <button
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-green-200 rounded-lg hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    {[...Array(totalPages)].map((_, i) => {
                      const pageNum = i + 1;
                      const showPage = pageNum === 1 || pageNum === totalPages || 
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);
                      
                      if (!showPage && pageNum === currentPage - 2) {
                        return <span key="dots-prev" className="px-2 text-gray-400">...</span>;
                      }
                      if (!showPage && pageNum === currentPage + 2) {
                        return <span key="dots-next" className="px-2 text-gray-400">...</span>;
                      }
                      if (showPage) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                              currentPage === pageNum
                                ? 'bg-green-600 text-white'
                                : 'text-gray-500 bg-white border border-green-200 hover:bg-green-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                      return null;
                    })}
                    
                    <button
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-green-200 rounded-lg hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};