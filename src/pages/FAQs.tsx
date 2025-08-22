// src/pages/FAQs.tsx
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Search, ChevronDown, ChevronUp, HelpCircle, MessageSquare } from 'lucide-react';

export const FAQs = () => {
  const { user } = useAuth();
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [animatePulse, setAnimatePulse] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatePulse(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  const faqs = [
    { question: "How do I report a missing item?", answer: "Go to 'Report Missing Items' in the sidebar and submit the form.", category: "Reporting" },
    { question: "How can I claim a lost item?", answer: "Check 'View Lost Items' and click 'Claim' on the item you recognize.", category: "Claiming" },
    { question: "What happens after I submit a claim?", answer: "Admins review claims. You'll get notified about approval or rejection.", category: "Claiming" },
    { question: "Can I report a found item?", answer: "Yes! Use the 'Report Found Items' page from the sidebar.", category: "Reporting" },
    { question: "How do I contact support?", answer: "Use the 'Messaging' page or the 'Contact Support' button below.", category: "Support" },
    { question: "Is there a time limit for claiming items?", answer: "Items are held for 90 days before being donated or disposed.", category: "Policies" },
    { question: "What info do I need when claiming?", answer: "Valid ID and proof that the item is yours (unique features, etc.).", category: "Claiming" },
  ];

  const categories = ['All', ...new Set(faqs.map(faq => faq.category))];

  const filteredFAQs = faqs.filter(faq =>
    (faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (activeCategory === 'All' || faq.category === activeCategory)
  );

  if (!user) return <Navigate to="/login" />;

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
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
          {/* Sticky Header */}
          <header className="bg-white shadow-sm border-b fixed top-0 right-0 left-0 lg:left-72 z-40">
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <Link to="/" className="mr-4 p-2 text-gray-400 hover:text-gray-600">
                    ←
                  </Link>
                  <h1 className="text-xl font-semibold text-gray-900">FAQs</h1>
                </div>
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
            {/* Search */}
            <div className="mb-6">
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search questions or answers..."
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {categories.map((cat, i) => (
                <button
                  key={i}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${activeCategory === cat
                    ? "bg-green-600 text-white shadow"
                    : "bg-white text-gray-700 border hover:bg-green-50"}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* FAQ List */}
            <div className="space-y-4">
              {filteredFAQs.length > 0 ? (
                filteredFAQs.map((faq, idx) => (
                  <div key={idx} className="bg-white border rounded-lg shadow-sm">
                    <button
                      onClick={() => toggleFAQ(idx)}
                      className="w-full flex justify-between items-center px-5 py-4 text-left"
                    >
                      <span className="font-medium text-gray-900 flex items-center gap-2">
                        <HelpCircle className="w-5 h-5 text-green-600" /> {faq.question}
                      </span>
                      {openFAQ === idx ? (
                        <ChevronUp className="w-5 h-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-500" />
                      )}
                    </button>
                    {openFAQ === idx && (
                      <div className="px-5 pb-4 text-gray-700">
                        <p>{faq.answer}</p>
                        <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                          {faq.category}
                        </span>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500">No results found.</p>
              )}
            </div>

            {/* Support Section */}
            <div className="mt-12 p-6 bg-gradient-to-r from-green-100 to-emerald-100 rounded-xl text-center">
              <h3 className="text-lg font-semibold text-green-900">Still need help?</h3>
              <p className="text-gray-700 mt-1">Can’t find the answer you’re looking for?</p>
              <Link
                to="/messaging"
                className={`mt-4 inline-flex items-center px-5 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow ${animatePulse ? "animate-pulse" : ""}`}
              >
                Contact Support
                <MessageSquare className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
