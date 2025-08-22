// src/pages/ReportFound.tsx
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useState } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar';
import { 
  Bell, Camera, MapPin, Calendar, FileText, AlertCircle, 
  CheckCircle, Upload, X, Plus, Save, ArrowLeft, Clock,
  Package2, Paperclip, Eye, EyeOff
} from 'lucide-react';

export const ReportFound = () => {
  const { user } = useAuth();
  const { addNotification, notifications, clearNotifications } = useNotifications();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    foundLocation: '',
    foundDate: new Date().toISOString().split('T')[0],
    status: 'OPEN',
  });
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [showPreview, setShowPreview] = useState(false);

  if (!user) return <Navigate to="/login" />;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return formData.itemName && formData.description;
      case 2:
        return formData.foundLocation && formData.foundDate;
      default:
        return true;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await axios.post('http://localhost:8088/found-items', {
        ...formData,
        foundDate: new Date(formData.foundDate).toISOString(),
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      
      addNotification(`Found item "${formData.itemName}" has been reported successfully!`);
      navigate('/found-items');
    } catch (error) {
      console.error('Failed to report found item:', error);
      addNotification('Failed to report item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Item Details</h3>
              <p className="text-gray-600">Tell us about the item you've found</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Item Name *</label>
              <input
                type="text"
                name="itemName"
                value={formData.itemName}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="e.g., iPhone 13, Blue Backpack, Wallet"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="Provide detailed description: color, brand, model, distinctive features..."
                rows={4}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Be as specific as possible to help identify the owner
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Location & Time</h3>
              <p className="text-gray-600">Where and when did you find this item?</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Found Location *</label>
              <input
                type="text"
                name="foundLocation"
                value={formData.foundLocation}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                placeholder="e.g., Library 2nd Floor, Cafeteria, Parking Lot A"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Found *</label>
              <input
                type="date"
                name="foundDate"
                value={formData.foundDate}
                onChange={handleChange}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors"
                required
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="hidden lg:block w-72 fixed left-0 top-0 h-full z-50">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 lg:ml-72">
          {/* Fixed Header */}
          <header className="bg-white shadow-sm border-b fixed top-0 right-0 left-0 lg:left-72 z-40 transition-all duration-200">
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <Link
                    to="/found-items"
                    className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Link>
                  <h1 className="text-xl font-semibold text-gray-900">Report Found Item</h1>
                </div>
                
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="inline-flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    {showPreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                    {showPreview ? 'Hide Preview' : 'Show Preview'}
                  </button>
                  
                  <div className="relative">
                    <button
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="relative p-2 text-gray-400 hover:text-gray-500"
                    >
                      <Bell className="w-6 h-6" />
                      {notifications.length > 0 && (
                        <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                          {notifications.length}
                        </span>
                      )}
                    </button>
                    
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg ring-1 ring-black ring-opacity-5 z-50">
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
                                <div key={notification.id} className="py-3 border-b last:border-b-0">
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

          {/* Main Content - Added padding top to account for fixed header */}
          <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                {[1, 2].map((step) => (
                  <div key={step} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      currentStep >= step
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {currentStep > step ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        step
                      )}
                    </div>
                    {step < 2 && (
                      <div className={`w-16 h-1 mx-2 ${
                        currentStep > step ? 'bg-green-600' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-2">
                <span>Item Details</span>
                <span>Location & Time</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border p-8">
                  <form onSubmit={handleSubmit}>
                    {renderStepContent()}
                    
                    {/* Navigation Buttons */}
                    <div className="flex justify-between items-center mt-8 pt-6 border-t">
                      <button
                        type="button"
                        onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                        disabled={currentStep === 1}
                        className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Previous
                      </button>
                      
                      <div className="flex space-x-3">
                        {currentStep < 2 ? (
                          <button
                            type="button"
                            onClick={() => setCurrentStep(currentStep + 1)}
                            disabled={!validateStep(currentStep)}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            Next
                          </button>
                        ) : (
                          <button
                            type="submit"
                            disabled={isSubmitting || !validateStep(currentStep)}
                            className="inline-flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {isSubmitting ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Submitting...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4 mr-2" />
                                Submit Report
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              {/* Preview/Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-32">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Report Summary</h3>
                  
                  <div className="space-y-4">
                    {formData.itemName && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Item</p>
                        <p className="text-sm text-gray-900">{formData.itemName}</p>
                      </div>
                    )}
                    
                    {formData.description && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Description</p>
                        <p className="text-sm text-gray-900">{formData.description}</p>
                      </div>
                    )}
                    
                    {formData.foundLocation && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Found Location</p>
                        <p className="text-sm text-gray-900">{formData.foundLocation}</p>
                      </div>
                    )}
                    
                    {formData.foundDate && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Date Found</p>
                        <p className="text-sm text-gray-900">{new Date(formData.foundDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center mb-2">
                      <AlertCircle className="w-4 h-4 text-green-600 mr-2" />
                      <p className="text-sm font-medium text-green-900">Thank You</p>
                    </div>
                    <p className="text-sm text-green-800">
                      Your report helps reunite lost items with their owners!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};