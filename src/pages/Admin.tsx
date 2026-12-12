import React from 'react';
import { useAuth } from '../auth/AuthGate';

// Everyone who reaches this page has already signed in (see auth/AuthGate).
const Admin: React.FC = () => {
  const { signOut } = useAuth();

  const handleLogout = () => {
    signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 p-8 text-center">
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-white">✅</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Authentication Successful</h1>
          <p className="text-blue-100">Welcome to Admin Portal</p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-green-600">🔒</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">
              Administrative Access Granted
            </h2>
            <p className="text-gray-600 leading-relaxed max-w-2xl mx-auto">
              You now have full access to all protected administrative features. 
              You can manage inventory, view sales reports, and configure system settings.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <div className="flex items-center mb-3">
                <span className="text-blue-600 text-xl mr-3">💰</span>
                <h3 className="font-semibold text-blue-800">Financial Analytics</h3>
              </div>
              <p className="text-blue-700 text-sm">
                Access profit margins, revenue reports, and financial insights
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
              <div className="flex items-center mb-3">
                <span className="text-purple-600 text-xl mr-3">📦</span>
                <h3 className="font-semibold text-purple-800">Inventory Control</h3>
              </div>
              <p className="text-purple-700 text-sm">
                Configure products, pricing, and stock levels
              </p>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border border-green-200">
              <div className="flex items-center mb-3">
                <span className="text-green-600 text-xl mr-3">📊</span>
                <h3 className="font-semibold text-green-800">Advanced Reports</h3>
              </div>
              <p className="text-green-700 text-sm">
                Generate detailed business intelligence reports
              </p>
            </div>

            <div className="bg-orange-50 rounded-lg p-6 border border-orange-200">
              <div className="flex items-center mb-3">
                <span className="text-orange-600 text-xl mr-3">⚙️</span>
                <h3 className="font-semibold text-orange-800">System Config</h3>
              </div>
              <p className="text-orange-700 text-sm">
                Manage users, permissions, and system settings
              </p>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <span>📊</span>
              <span>Go to Dashboard</span>
            </button>
            
            <button
              onClick={handleLogout}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2 border border-gray-300"
            >
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
