// src/pages/ManageCategories.tsx
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { 
  Search, Bell, Package, Loader, AlertCircle, Edit3, Trash2,
  Plus, X, CheckCircle, Filter, ChevronLeft, ChevronRight, XCircle
} from 'lucide-react';

interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
}

export const ManageCategories = () => {
  const { user } = useAuth();
  const { notifications, addNotification, clearNotifications } = useNotifications();

  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState({ categoryName: '', description: '' });
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Fetch categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      if (user?.role !== 'ADMIN') return;

      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get('http://localhost:8088/categories');
        setCategories(response.data);
        setFilteredCategories(response.data);
      } catch (err: any) {
        console.error('Failed to fetch categories:', err);
        setError(err.message || 'Unable to load categories. Check backend server.');
        addNotification(`Failed to load categories: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [user, addNotification]);

  // Filter categories by search query
  useEffect(() => {
    const filtered = categories.filter(c =>
      c.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredCategories(filtered);
    setCurrentPage(1);
  }, [searchQuery, categories]);

  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/" />;
  }

  const closeModal = () => {
    setIsModalOpen(false);
    setNewCategory({ categoryName: '', description: '' });
    setEditingCategory(null);
  };

  const openAddModal = () => {
    setNewCategory({ categoryName: '', description: '' });
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setNewCategory({ 
      categoryName: category.categoryName, 
      description: category.description 
    });
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!newCategory.categoryName.trim()) {
      addNotification('Category name is required');
      return;
    }

    setIsLoading(true);

    try {
      if (editingCategory) {
        // Update existing category
        const response = await axios.put(
          `http://localhost:8088/categories/${editingCategory.categoryId}`,
          newCategory
        );
        
        const updatedCategories = categories.map(c => 
          c.categoryId === editingCategory.categoryId ? response.data : c
        );
        
        setCategories(updatedCategories);
        addNotification(`Category "${newCategory.categoryName}" updated successfully!`);
      } else {
        // Add new category
        const response = await axios.post(
          'http://localhost:8088/categories',
          newCategory
        );
        
        setCategories([...categories, response.data]);
        addNotification(`Category "${newCategory.categoryName}" added successfully!`);
      }

      closeModal();
    } catch (err: any) {
      console.error('Failed to save category:', err);
      addNotification(err.response?.data?.error || err.message || 'Failed to save category');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId: number, categoryName: string) => {
    if (!confirm(`Are you sure you want to delete "${categoryName}"? This action cannot be undone.`)) return;

    try {
      await axios.delete(`http://localhost:8088/categories/${categoryId}`);

      // Update state to remove the deleted category
      setCategories(categories.filter(c => c.categoryId !== categoryId));
      addNotification(`Category "${categoryName}" deleted successfully!`);
    } catch (err: any) {
      console.error('Failed to delete category:', err);
      addNotification(err.response?.data?.error || err.message || 'Failed to delete category');
    }
  };

  const handleRetry = () => {
    setError(null);
    window.location.reload();
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const currentItems = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        {/* Header */}
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Manage Categories</h1>
            <p className="text-gray-500 text-sm mt-1">Organize your lost and found items efficiently</p>
          </div>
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
                          className="py-3 px-2 border-l-4 border-blue-500 bg-blue-50 rounded-lg transition-colors mb-2"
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

        {/* Content */}
        <div className="p-6">
          <div className="flex justify-between mb-6">
            <div className="relative max-w-lg w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search categories by name or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            <button
              onClick={openAddModal}
              className="ml-4 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Category
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-600">Total Categories</h3>
                  <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-600">Active Categories</h3>
                  <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Filter className="h-6 w-6 text-amber-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-600">Filtered</h3>
                  <p className="text-2xl font-bold text-gray-900">{filteredCategories.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {isLoading && !categories.length ? (
              <div className="p-12 flex flex-col items-center justify-center">
                <Loader className="h-8 w-8 text-blue-500 animate-spin mb-3" />
                <p className="text-gray-600">Loading categories...</p>
              </div>
            ) : error ? (
              <div className="p-8 flex flex-col items-center justify-center text-center">
                <AlertCircle className="h-12 w-12 text-red-500 mb-3" />
                <p className="text-red-600 font-medium mb-2">Error Loading Categories</p>
                <p className="text-gray-600 max-w-md">{error}</p>
                <button 
                  onClick={handleRetry}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="p-12 flex flex-col items-center justify-center">
                <Package className="h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No categories found</h3>
                <p className="text-gray-500 text-center mb-4">
                  {searchQuery 
                    ? 'No categories match your search. Try adjusting your search terms.' 
                    : 'There are no categories to display at the moment.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={openAddModal}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Your First Category
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-left">
                        <th className="p-4 font-medium text-gray-600 text-sm">ID</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Category Name</th>
                        <th className="p-4 font-medium text-gray-600 text-sm">Description</th>
                        <th className="p-4 font-medium text-gray-600 text-sm text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {currentItems.map((cat) => (
                        <tr key={cat.categoryId} className="hover:bg-gray-50 transition-colors">
                          <td className="p-4 font-mono text-gray-500 text-sm">#{cat.categoryId}</td>
                          <td className="p-4 font-medium text-gray-900">{cat.categoryName}</td>
                          <td className="p-4 text-gray-600">{cat.description || <span className="text-gray-400">No description</span>}</td>
                          <td className="p-4">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => openEditModal(cat)}
                                className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                title="Edit category"
                              >
                                <Edit3 className="h-5 w-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat.categoryId, cat.categoryName)}
                                className="inline-flex items-center p-1.5 border border-transparent rounded-full shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                                title="Delete category"
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                  <div className="text-sm text-gray-700">
                    Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredCategories.length)}</span> of{' '}
                    <span className="font-medium">{filteredCategories.length}</span> results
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

        {/* Modal for Add/Edit */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h3>
                <button 
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleSaveCategory(); }} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter category name"
                    value={newCategory.categoryName}
                    onChange={(e) => setNewCategory({ ...newCategory, categoryName: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    placeholder="Enter category description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    rows={3}
                  />
                </div>
              </form>
              <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
                <button
                  onClick={closeModal}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCategory}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  )}
                  {editingCategory ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};