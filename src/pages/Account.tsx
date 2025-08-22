// src/pages/Account.tsx
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { User, Shield, Save, ArrowLeft, CheckCircle } from 'lucide-react';

export const Account = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({ 
    username: user?.username || '', 
    role: user?.role || '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);

  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updatedUser = {
      userId: user.userId,
      username: formData.username,
      role: formData.role,
      email: user.email,
    };

    updateUser(updatedUser);
    setTimeout(() => {
      setIsSubmitting(false);
      setUpdated(true);
    }, 1200);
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
              <div className="flex items-center space-x-3">
                <Link 
                  to="/dashboard" 
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <h1 className="text-xl font-semibold text-gray-900">
                  My Account Settings
                </h1>
              </div>
            </div>
          </header>

          {/* Body */}
          <main className="max-w-3xl mx-auto px-6 py-8 pt-24">
            <div className="bg-white rounded-xl shadow-md border p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Personalize Your Profile</h2>
                <p className="text-gray-600 mt-2">
                  Keep your information up-to-date so others can recognize you easily.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 transition-colors"
                    placeholder="Enter your username"
                    required
                  />
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role
                  </label>
                  <div className="flex items-center px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg">
                    <Shield className="w-4 h-4 text-gray-500 mr-2" />
                    <input
                      type="text"
                      name="role"
                      value={formData.role}
                      disabled
                      className="flex-1 bg-transparent outline-none text-gray-700"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Role is assigned by the system and cannot be changed.
                  </p>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Update Profile
                    </>
                  )}
                </button>
              </form>

              {/* Success Message */}
              {updated && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      Profile Updated!
                    </p>
                    <p className="text-sm text-green-700">
                      Your username has been successfully updated.
                    </p>
                  </div>
                </div>
              )}

              <p className="mt-6 text-sm text-gray-600 text-center">
                Want to go back?{" "}
                <Link to="/dashboard" className="text-green-600 hover:underline font-medium">
                  Cancel and return to Dashboard
                </Link>
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
