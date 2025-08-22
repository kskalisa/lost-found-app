import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotifications } from '../context/NotificationContext.tsx';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Sidebar } from '../components/Sidebar.tsx';
import { CheckCircle, AlertCircle, ArrowLeft, ChevronDown, Bell } from 'lucide-react';

interface LostItem {
  lostId: number;
  itemName: string;
  description: string;
  lostDate: string;
  lostLocation: string;
}

interface FoundItem {
  foundId: number;
  itemName: string;
  description: string;
  foundLocation: string;
  foundDate: string;
  imageUrl?: string;
}

export const ClaimConfirmation = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addNotification, notifications, clearNotifications } = useNotifications();
  const [foundItem, setFoundItem] = useState<FoundItem | null>(null);
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [selectedLostItem, setSelectedLostItem] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id || id === ':id' || isNaN(Number(id))) {
      setError('Invalid item ID. Please select a valid item.');
      return;
    }

    const fetchFoundItem = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:8088/found-items/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFoundItem(response.data);
      } catch (error: any) {
        console.error('Failed to fetch found item:', error);
        setError(error.response?.data?.message || 'Failed to fetch item details.');
      }
    };

    const fetchLostItems = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8088/lost-items', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setLostItems(response.data);
      } catch (error) {
        console.error('Failed to fetch lost items:', error);
      }
    };

    fetchFoundItem();
    fetchLostItems();
  }, [id]);

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (!id || id === ':id' || isNaN(Number(id))) {
    return <Navigate to="/found-items" />;
  }

  const handleClaim = async () => {
    if (!foundItem || !selectedLostItem) {
      alert('Please select a lost item to match.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const match = {
        lostItem: { lostId: Number(selectedLostItem) },
        foundItem: { foundId: foundItem.foundId },
        matchedBy: { userId: Number(user.userId) },
        matchDate: new Date().toISOString(),
        status: 'OPEN',
      };

      await axios.post('http://localhost:8088/matches', match, {
        headers: { Authorization: `Bearer ${token}` },
      });

      addNotification(`Claim submitted for ${foundItem.itemName}`);
      setSuccess(true);
    } catch (error: any) {
      console.error('Failed to submit claim:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to submit claim. Please try again.';
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  if (success) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 bg-gradient-to-br from-green-50 to-white p-8">
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Claim Submitted Successfully!</h2>
            <p className="text-gray-600 mb-6">
              Your claim for <span className="font-semibold">{foundItem?.itemName}</span> has been submitted. 
              You'll be notified once it's reviewed.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold"
            >
              Submit Another Claim
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 bg-gradient-to-br from-green-50 to-white">
        {/* Header */}
        <header className="bg-white shadow-sm py-4 px-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Claim Confirmation</h1>
          <div className="relative">
            <button
              onClick={toggleDropdown}
              className="relative p-2 text-gray-600 hover:text-gray-900 rounded-full hover:bg-green-50 transition-colors"
            >
              <Bell className="w-6 h-6" />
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
                      className="text-sm text-green-600 hover:text-green-800 font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No notifications</p>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className="py-3 px-2 border-b border-gray-100 last:border-b-0 hover:bg-green-50 rounded-lg"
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

        {/* Main Content */}
        <main className="p-6">
          <div className="max-w-4xl mx-auto">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
                <AlertCircle className="w-5 h-5 mr-2" />
                {error}
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Found Item Section */}
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Found Item Details</h2>
                {foundItem ? (
                  <div className="flex flex-col md:flex-row gap-6">
                    {foundItem.imageUrl ? (
                      <div className="md:w-1/3">
                        <img 
                          src={foundItem.imageUrl} 
                          alt={foundItem.itemName}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                      </div>
                    ) : (
                      <div className="md:w-1/3 bg-gray-100 rounded-lg flex items-center justify-center">
                        <div className="text-center text-gray-400 p-6">
                          <span className="text-4xl">📦</span>
                          <p className="mt-2 text-sm">No image available</p>
                        </div>
                      </div>
                    )}
                    <div className="md:w-2/3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-500">Item Name</label>
                          <p className="font-semibold text-gray-800">{foundItem.itemName}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Found Location</label>
                          <p className="font-semibold text-gray-800">{foundItem.foundLocation}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-500">Date Found</label>
                          <p className="font-semibold text-gray-800">
                            {new Date(foundItem.foundDate).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <label className="text-sm font-medium text-gray-500">Description</label>
                          <p className="font-semibold text-gray-800">{foundItem.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                    <div className="flex gap-6">
                      <div className="w-1/3 h-48 bg-gray-200 rounded-lg"></div>
                      <div className="w-2/3 space-y-3">
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Matching Section */}
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Match with Your Lost Item</h2>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Your Lost Item
                  </label>
                  <div className="relative">
                    <select
                      value={selectedLostItem}
                      onChange={(e) => setSelectedLostItem(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
                    >
                      <option value="">Select a lost item</option>
                      {lostItems.map((item) => (
                        <option key={item.lostId} value={item.lostId}>
                          {item.itemName} - Lost on {new Date(item.lostDate).toLocaleDateString()} at {item.lostLocation}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <ChevronDown className="h-5 w-5" />
                    </div>
                  </div>
                  {lostItems.length === 0 && (
                    <p className="text-sm text-gray-500 mt-2">
                      You don't have any reported lost items. <a href="/report-missing" className="text-green-600 hover:underline">Report a lost item</a>
                    </p>
                  )}
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <AlertCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">Important</h3>
                      <div className="mt-2 text-sm text-green-700">
                        <p>
                          By submitting this claim, you confirm that this found item matches your lost item description.
                          Our team will review your claim and contact you for verification.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <a
                    href="/found-items"
                    className="inline-flex items-center text-green-600 hover:text-green-800 font-medium"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Found Items
                  </a>
                  <button
                    onClick={handleClaim}
                    disabled={!selectedLostItem || isSubmitting}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed transition-colors font-semibold flex items-center"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Confirm Claim
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};