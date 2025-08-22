import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotifications } from '../context/NotificationContext.tsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { Search, Bell, Edit3, Trash2, Filter, User, Mail, Shield, ChevronLeft, ChevronRight, AlertCircle, Loader, XCircle, CheckCircle } from 'lucide-react';

interface User {
  userId: number;
  username: string;
  email: string;
  role: string;
}

export const ViewUsers = () => {
  const { user } = useAuth();
  const { notifications, clearNotifications, addNotification } = useNotifications();
  const [users, setUsers] = useState<User[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({ username: '', email: '', role: 'USER' });
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [filteredItems, setFilteredItems] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8088/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const mappedUsers = response.data.map((u: any) => ({
          userId: u.userId,
          username: u.username,
          email: u.email,
          role: u.role,
        }));
        setUsers(mappedUsers);
        setFilteredItems(mappedUsers);
        setError(null);
      } catch (error: any) {
        console.error('Failed to fetch users:', error);
        setError('Unable to load users. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.role === 'ADMIN') {
      fetchUsers();
    }
  }, [user]);

  // Filter items based on search query and role
  useEffect(() => {
    const filtered = users.filter((item) => {
      const matchesSearch = Object.values(item)
        .map((value) => value.toString())
        .some((value) =>
          value.toLowerCase().includes(searchQuery.toLowerCase())
        );
      
      const matchesRole = roleFilter === 'ALL' || item.role === roleFilter;
      
      return matchesSearch && matchesRole;
    });
    setFilteredItems(filtered);
    setCurrentPage(1);
  }, [searchQuery, roleFilter, users]);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/" />;
  }

  const handleDeleteUser = async (userId: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`http://localhost:8088/users/${userId}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'User-Id': user.userId,
          },
        });
        setUsers(users.filter((u) => u.userId !== userId));
        setFilteredItems(filteredItems.filter((u) => u.userId !== userId));
        addNotification(`User with ID ${userId} deleted successfully`);
      } catch (error: any) {
        console.error('Failed to delete user:', error);
        alert(`Failed to delete user: ${error.response?.data?.error || 'Please try again.'}`);
      }
    }
  };

  const openUpdateModal = (user: User) => {
    setSelectedUser(user);
    setUpdateFormData({ username: user.username, email: user.email, role: user.role });
    setIsUpdateModalOpen(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !selectedUser.userId) {
      alert('Error: No user selected for update.');
      return;
    }

    try {
      const response = await axios.put(
        `http://localhost:8088/users/${selectedUser.userId}`,
        updateFormData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'User-Id': user.userId,
          },
        }
      );
      const updatedUsers = users.map((u) => (u.userId === selectedUser.userId ? { ...u, ...response.data } : u));
      setUsers(updatedUsers);
      setFilteredItems(updatedUsers);
      setIsUpdateModalOpen(false);
      setSelectedUser(null);
      addNotification(`User ${updateFormData.username} updated successfully`);
    } catch (error: any) {
      console.error('Failed to update user:', error);
      const errorMessage = error.response?.data?.error || 'Please try again.';
      alert(`Failed to update user: ${errorMessage}`);
    }
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setUpdateFormData({ ...updateFormData, [e.target.name]: e.target.value });
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const roleOptions = ['ALL', 'USER', 'ADMIN'];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Use the Sidebar component */}
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Manage Users</h1>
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
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
                
                <div className="flex gap-2">
                  <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                    <Filter className="h-4 w-4 text-gray-600" />
                    <select 
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="bg-transparent focus:outline-none text-sm"
                    >
                      {roleOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Loader className="h-8 w-8 text-blue-500 animate-spin mb-3" />
                  <p className="text-gray-600">Loading users...</p>
                </div>
              ) : error ? (
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <AlertCircle className="h-12 w-12 text-red-500 mb-3" />
                  <p className="text-red-600 font-medium mb-2">Error Loading Users</p>
                  <p className="text-gray-600 max-w-md">{error}</p>
                  <button 
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <User className="h-16 w-16 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No users found</h3>
                  <p className="text-gray-500 text-center">
                    {searchQuery || roleFilter !== 'ALL' 
                      ? 'Try adjusting your search or filter to find what you are looking for.' 
                      : 'There are no users to display at the moment.'}
                  </p>
                </div>
              ) : (
                <>
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-left">
                        <th className="p-4 font-medium text-gray-600 text-sm">ID</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Username</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Email</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Role</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {currentItems.map((user) => (
                        <tr key={user.userId} className="hover:bg-gray-50 transition-colors">
                          <td className="p-4 font-medium text-gray-900">#{user.userId}</td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <User className="h-4 w-4 text-gray-400 mr-2" />
                              {user.username}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <Mail className="h-4 w-4 text-gray-400 mr-2" />
                              {user.email}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <Shield className="h-4 w-4 text-gray-400 mr-2" />
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {user.role}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => openUpdateModal(user)}
                                className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                title="Edit User"
                              >
                                <Edit3 className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user.userId)}
                                className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                title="Delete User"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Pagination */}
                  <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                    <div className="text-sm text-gray-700">
                      Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                      <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredItems.length)}</span> of{' '}
                      <span className="font-medium">{filteredItems.length}</span> results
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

        {/* Update User Modal */}
        {isUpdateModalOpen && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">Update User</h3>
                <button 
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    name="username"
                    value={updateFormData.username}
                    onChange={handleUpdateChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={updateFormData.email}
                    onChange={handleUpdateChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                  <select
                    name="role"
                    value={updateFormData.role}
                    onChange={handleUpdateChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  >
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </form>
              <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
                <button
                  onClick={() => setIsUpdateModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateUser}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};