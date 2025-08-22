// src/pages/Messaging.tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Mail, MessageSquare, Send, CheckCircle } from 'lucide-react';

export const Messaging = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({ subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setSent(true);
      setFormData({ subject: '', message: '' });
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
              <h1 className="text-xl font-semibold text-gray-900">Messaging Center</h1>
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
                  <MessageSquare className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Send Us a Message</h2>
                <p className="text-gray-600 mt-2">
                  Have questions, found something important, or need help?  
                  Drop us a quick message and we’ll get back to you soon.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Subject */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 transition-colors"
                    placeholder="Enter the subject"
                    required
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-600 transition-colors"
                    placeholder="Type your message here..."
                    rows={6}
                    required
                  />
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
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Message
                    </>
                  )}
                </button>
              </form>

              {/* Success Feedback */}
              {sent && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      Message Sent Successfully!
                    </p>
                    <p className="text-sm text-green-700">
                      Thank you for reaching out. We’ll respond shortly.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
