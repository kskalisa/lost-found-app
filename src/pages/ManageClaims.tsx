import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotifications } from '../context/NotificationContext.tsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar.tsx';
import { Search, Bell, CheckCircle, XCircle, ChevronLeft, ChevronRight, Filter, AlertCircle, Loader, Calendar, User, Package } from 'lucide-react';

interface Claim {
  matchId: number;
  lostItem: { lostId: number; itemName: string } | null;
  foundItem: { foundId: number; itemName: string } | null;
  matchedBy: { userId: number; username: string } | null;
  matchDate: string;
  status: string;
}

export const ManageClaims = () => {
  const { user } = useAuth();
  const { notifications, clearNotifications, addNotification } = useNotifications();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [filteredClaims, setFilteredClaims] = useState<Claim[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Fetch claims based on status filter
  useEffect(() => {
    const fetchClaims = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        let endpoint = 'http://localhost:8088/matches/all';
        
        // Use specific endpoints for each status if needed
        if (statusFilter === 'OPEN') {
          endpoint = 'http://localhost:8088/matches/open';
        } else if (statusFilter === 'APPROVED') {
          endpoint = 'http://localhost:8088/matches/approved';
        } else if (statusFilter === 'REJECTED') {
          endpoint = 'http://localhost:8088/matches/rejected';
        }

        const response = await axios.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log('API Response:', response.data);

        const mappedClaims = response.data.map((item: any) => {
          // Map the backend response to our frontend interface
          return {
            matchId: item.matchId || item.id || 0,
            lostItem: item.lostItem ? { 
              lostId: item.lostItem.lostId || item.lostItem.id || 0, 
              itemName: item.lostItem.itemName || item.lostItem.name || 'N/A' 
            } : null,
            foundItem: item.foundItem ? { 
              foundId: item.foundItem.foundId || item.foundItem.id || 0, 
              itemName: item.foundItem.itemName || item.foundItem.name || 'N/A' 
            } : null,
            matchedBy: item.matchedBy ? { 
              userId: item.matchedBy.userId || item.matchedBy.id || 0, 
              username: item.matchedBy.username || item.matchedBy.name || 'N/A' 
            } : null,
            matchDate: item.matchDate || item.date || new Date().toISOString(),
            status: item.status || 'OPEN',
          };
        });

        setClaims(mappedClaims);
        setFilteredClaims(mappedClaims);
        setError(null);
      } catch (error: any) {
        console.error('Failed to fetch claims:', error);
        setError(
          error.response?.data?.message ||
          'Unable to load claims. Please check if the backend server is running or try again later.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'ADMIN') {
      fetchClaims();
    }
  }, [user, statusFilter]); // Added statusFilter as dependency

  // Filter claims based on search (if using all endpoint)
  useEffect(() => {
    if (statusFilter !== 'ALL') {
      // If we're using specific endpoints, no need to filter by status
      setFilteredClaims(claims);
      return;
    }

    const filtered = claims.filter((claim) => {
      const lostItemName = claim.lostItem?.itemName || 'N/A';
      const foundItemName = claim.foundItem?.itemName || 'N/A';
      const matchedByUsername = claim.matchedBy?.username || 'N/A';
      const formattedDate = new Date(claim.matchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const matchesSearch = (
        claim.matchId.toString().includes(searchQuery) ||
        lostItemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        foundItemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        matchedByUsername.toLowerCase().includes(searchQuery.toLowerCase()) ||
        formattedDate.toLowerCase().includes(searchQuery.toLowerCase()) ||
        claim.status.toLowerCase().includes(searchQuery.toLowerCase())
      );

      return matchesSearch;
    });

    setFilteredClaims(filtered);
    setCurrentPage(1);
  }, [searchQuery, claims, statusFilter]);

  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'ADMIN') return <Navigate to="/" />;

  const handleClaimAction = async (matchId: number, action: 'APPROVE' | 'REJECT') => {
    try {
      const token = localStorage.getItem('token');
      // Use the correct status values that match the backend enum
      const status = action === 'APPROVE' ? 'APPROVE' : 'REJECT';
      await axios.put(
        `http://localhost:8088/matches/${matchId}`, 
        { status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update the local state
      setClaims(prev => prev.map(claim => 
        claim.matchId === matchId ? { ...claim, status } : claim
      ));
      
      setFilteredClaims(prev => prev.map(claim => 
        claim.matchId === matchId ? { ...claim, status } : claim
      ));
      
      addNotification(`Claim ${matchId} ${status.toLowerCase()} successfully`);
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Please try again.';
      alert(`Failed to update claim: ${errorMessage}`);
      setError(`Failed to update claim: ${errorMessage}`);
    }
  };

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
  const totalPages = Math.ceil(filteredClaims.length / itemsPerPage);
  const currentClaims = filteredClaims.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const viewClaimDetails = (claim: Claim) => {
    setSelectedClaim(claim);
    setShowDetailModal(true);
  };

  const statusOptions = ['ALL', 'OPEN', 'APPROVE', 'REJECT'];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar with active page */}
      <Sidebar />

      {/* Main content */}
      <div className="flex-1">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Manage Claims</h1>
          <div className="relative">
            <button 
              onClick={toggleDropdown} 
              className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <Bell className="h-6 w-6 text-gray-600" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg z-10 border border-gray-200">
                <div className="p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
                    <button 
                      onClick={clearNotifications} 
                      className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No notifications</p>
                    ) : (
                      notifications.map((notification) => (
                        <div 
                          key={notification.id} 
                          className="py-3 px-2 hover:bg-gray-50 rounded-lg transition-colors"
                        >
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
        </header>

        <div className="p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Filters and Search */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-lg">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Search claims..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
                
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                    <Filter className="h-4 w-4 text-gray-600" />
                    <select 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="bg-transparent focus:outline-none text-sm"
                    >
                      {statusOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Navigation buttons for Approved and Rejected claims */}
                  <button
                    onClick={() => setStatusFilter('APPROVE')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      statusFilter === 'APPROVED' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approved Claims
                  </button>
                  
                  <button
                    onClick={() => setStatusFilter('REJECT')}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      statusFilter === 'REJECTED' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <XCircle className="h-4 w-4" />
                    Rejected Claims
                  </button>
                </div>
              </div>
            </div>

            {/* Claims Table */}
            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Loader className="h-8 w-8 text-blue-500 animate-spin mb-3" />
                  <p className="text-gray-600">Loading claims...</p>
                </div>
              ) : error ? (
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <AlertCircle className="h-12 w-12 text-red-500 mb-3" />
                  <p className="text-red-600 font-medium mb-2">Error Loading Claims</p>
                  <p className="text-gray-600 max-w-md">{error}</p>
                  <button 
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredClaims.length === 0 ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Package className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No claims found</h3>
                  <p className="text-gray-500 text-center">
                    {searchQuery || statusFilter !== 'ALL' 
                      ? 'Try adjusting your search or filter to find what you are looking for.' 
                      : 'There are no claims to display at the moment.'}
                  </p>
                </div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-left">
                        <th className="p-4 font-medium text-gray-600 text-sm">Claim ID</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Lost Item</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Found Item</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Claimed By</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Date</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Status</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {currentClaims.map((claim) => (
                        <tr 
                          key={claim.matchId} 
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => viewClaimDetails(claim)}
                        >
                          <td className="p-4 font-medium text-gray-900">#{claim.matchId}</td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <Package className="h-4 w-4 text-gray-400 mr-2" />
                              {claim.lostItem?.itemName || 'N/A'}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <Package className="h-4 w-4 text-gray-400 mr-2" />
                              {claim.foundItem?.itemName || 'N/A'}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <User className="h-4 w-4 text-gray-400 mr-2" />
                              {claim.matchedBy?.username || 'N/A'}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center text-gray-600">
                              <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                              {new Date(claim.matchDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              claim.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                              claim.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                              claim.status === 'OPEN' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {claim.status}
                            </span>
                          </td>
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            {claim.status === 'OPEN' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleClaimAction(claim.matchId, 'APPROVE')}
                                  className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                  title="Approve Claim"
                                >
                                  <CheckCircle className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => handleClaimAction(claim.matchId, 'REJECT')}
                                  className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                  title="Reject Claim"
                                >
                                  <XCircle className="h-5 w-5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Pagination */}
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-700">
                      Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                      <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredClaims.length)}</span> of{' '}
                      <span className="font-medium">{filteredClaims.length}</span> results
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Previous
                      </button>
                      <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Claim Detail Modal */}
        {showDetailModal && selectedClaim && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Claim Details</h3>
                <button 
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Claim ID</h4>
                    <p className="text-gray-900">#{selectedClaim.matchId}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Status</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      selectedClaim.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                      selectedClaim.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      selectedClaim.status === 'OPEN' ? 'bg-blue-100 text-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {selectedClaim.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Date</h4>
                    <p className="text-gray-900">
                      {new Date(selectedClaim.matchDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-1">Claimed By</h4>
                    <p className="text-gray-900">{selectedClaim.matchedBy?.username || 'N/A'}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">Items</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Lost Item</h5>
                      <p className="text-gray-900">{selectedClaim.lostItem?.itemName || 'N/A'}</p>
                      <p className="text-xs text-gray-500 mt-1">ID: {selectedClaim.lostItem?.lostId || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Found Item</h5>
                      <p className="text-gray-900">{selectedClaim.foundItem?.itemName || 'N/A'}</p>
                      <p className="text-xs text-gray-500 mt-1">ID: {selectedClaim.foundItem?.foundId || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
                <button 
                  onClick={() => setShowDetailModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Close
                </button>
                {selectedClaim.status === 'OPEN' && (
                  <>
                    <button
                      onClick={() => {
                        handleClaimAction(selectedClaim.matchId, 'APPROVE');
                        setShowDetailModal(false);
                      }}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        handleClaimAction(selectedClaim.matchId, 'REJECT');
                        setShowDetailModal(false);
                      }}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};