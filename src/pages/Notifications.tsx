// src/pages/Notifications.tsx
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useNotifications } from '../context/NotificationContext.tsx';
import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Bell, CheckCircle } from 'lucide-react';

export const Notifications = () => {
  const { user } = useAuth();
  const { settings, updateSettings } = useNotifications();
  const [localSettings, setLocalSettings] = useState({
    newItems: settings?.newItems ?? true,
    claimUpdates: settings?.claimUpdates ?? true,
  });
  const [saved, setSaved] = useState(false);

  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleToggle = (type: 'newItems' | 'claimUpdates') => {
    const updatedSettings = { ...localSettings, [type]: !localSettings[type] };
    setLocalSettings(updatedSettings);
    updateSettings(updatedSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
          {/* Header */}
          <header className="bg-white shadow-sm border-b fixed top-0 right-0 left-0 lg:left-72 z-40">
            <div className="px-6 py-4 flex justify-between items-center">
              <h1 className="text-xl font-semibold text-gray-900">Notification Settings</h1>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                🔔
              </button>
            </div>
          </header>

          {/* Body */}
          <main className="max-w-3xl mx-auto px-6 py-8 pt-24">
            <div className="bg-white rounded-xl shadow-md border p-8">
              {/* Intro */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Stay Updated</h2>
                <p className="text-gray-600 mt-2">
                  Choose which notifications you’d like to receive so you never miss an update.
                </p>
              </div>

              {/* Settings */}
              <div className="space-y-6">
                {/* Toggle 1 */}
                <div className="flex items-center justify-between">
                  <span className="text-lg text-gray-700">New Lost Items</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localSettings.newItems}
                      onChange={() => handleToggle('newItems')}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:border after:border-gray-300 after:transition-all peer-checked:after:translate-x-full" />
                  </label>
                </div>

                {/* Toggle 2 */}
                <div className="flex items-center justify-between">
                  <span className="text-lg text-gray-700">Claim Updates</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localSettings.claimUpdates}
                      onChange={() => handleToggle('claimUpdates')}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:border after:border-gray-300 after:transition-all peer-checked:after:translate-x-full" />
                  </label>
                </div>
              </div>

              {/* Success Feedback */}
              {saved && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3" />
                  <p className="text-sm text-green-800">Settings saved successfully!</p>
                </div>
              )}

              {/* Back Button */}
              <div className="mt-8 text-center">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
