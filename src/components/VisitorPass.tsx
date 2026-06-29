import { useState, useEffect } from 'react';

interface PassData {
  id: number;
  name: string;
  company: string;
  purpose: string;
  qr_code: string;
  qr_expiry: string;
  status: string;
}

export default function VisitorPass() {
  const [passData, setPassData] = useState<PassData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get logged-in user's email from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // Fetch visitor's pass data by email
        fetchPassByEmail(user.email);
      } catch (error) {
        console.error('Error parsing user data:', error);
        setLoading(false);
      }
    } else {
      // Not logged in, redirect to login
      window.location.href = '/';
    }
  }, []);

  const fetchPassByEmail = async (email: string) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/registrations`);
      if (response.ok) {
        const data = await response.json();
        // Find the visitor's registration by email
        const visitorPass = data.find((reg: PassData & { email?: string }) => reg.email === email);
        if (visitorPass) {
          setPassData(visitorPass);
        } else {
          setPassData(null);
        }
      }
    } catch (error) {
      console.error('Error fetching pass:', error);
    }
    setLoading(false);
  };

  const getExpiryDays = () => {
    if (!passData) return 0;
    const expiry = new Date(passData.qr_expiry);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isExpired = () => {
    return getExpiryDays() < 0;
  };

  const getQRCodeUrl = () => {
    if (!passData || !passData.qr_code) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(passData.qr_code)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Beautiful Header */}
      <header className="bg-white shadow-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Visitor Pass</h1>
                <p className="text-sm text-gray-500">Digital Entry Authorization</p>
              </div>
            </div>
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Back to Home
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        {/* Results */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your pass...</p>
          </div>
        ) : !passData ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-600 text-lg font-semibold">No pass found</p>
            <p className="text-gray-500 text-sm mt-2">You don't have an active visitor pass</p>
          </div>
        ) : passData && passData.status === 'pending' ? (
          /* Pending Status */
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Awaiting Approval</h2>
              <p className="text-gray-600 mb-4">Your visit request is pending approval from the company admin</p>
              <div className="bg-white rounded-lg p-4 text-left max-w-md mx-auto">
                <p className="text-sm font-semibold text-gray-900 mb-2">Visitor Details:</p>
                <div className="space-y-1 text-sm text-gray-600">
                  <p><span className="font-semibold">Name:</span> {passData.name}</p>
                  <p><span className="font-semibold">Company:</span> {passData.company}</p>
                  <p><span className="font-semibold">Purpose:</span> {passData.purpose}</p>
                </div>
              </div>
            </div>
          </div>
        ) : passData && passData.status === 'approved' ? (
          /* Approved - Show Pass */
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Pass Header */}
            <div className={`p-8 text-white ${isExpired() ? 'bg-gray-500' : 'bg-gradient-to-br from-green-500 to-emerald-600'}`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold">Visitor Pass</h2>
                  <p className="text-white/80">Access Authorized</p>
                </div>
                <div className={`px-4 py-2 rounded-full ${isExpired() ? 'bg-red-500' : 'bg-white/20'} backdrop-blur-sm`}>
                  <p className="text-sm font-semibold">{isExpired() ? 'EXPIRED' : 'ACTIVE'}</p>
                </div>
              </div>
            </div>

            {/* Pass Content */}
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Visitor Info */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Visitor Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Name</p>
                        <p className="font-semibold text-gray-900">{passData.name}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Company</p>
                        <p className="font-semibold text-gray-900">{passData.company}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Purpose</p>
                        <p className="font-semibold text-gray-900">{passData.purpose}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Valid Until</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(passData.qr_expiry).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        <p className={`text-sm ${isExpired() ? 'text-red-500' : 'text-green-600'} font-semibold mt-1`}>
                          {isExpired() ? 'Expired' : `${getExpiryDays()} days remaining`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* QR Code */}
                <div className="flex flex-col items-center justify-center">
                  <div className={`bg-white p-6 rounded-2xl border-4 ${isExpired() ? 'border-gray-300' : 'border-green-500'} shadow-lg`}>
                    <img 
                      src={getQRCodeUrl()} 
                      alt="Visitor QR Code" 
                      className={`w-64 h-64 ${isExpired() ? 'opacity-50 grayscale' : ''}`}
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-4 text-center">
                    {isExpired() ? 'This QR code has expired' : 'Scan this code at the entrance'}
                  </p>
                </div>
              </div>

              {/* Instructions */}
              {!isExpired() && (
                <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                  <h4 className="font-bold text-gray-900 mb-3">Instructions:</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>Present this QR code at the security checkpoint</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>Keep this pass accessible on your mobile device</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>This pass is valid for {passData.purpose.toLowerCase() === 'intern' ? '30 days' : '1 day'}</span>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : passData && passData.status === 'rejected' ? (
          /* Rejected Status */
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Rejected</h2>
              <p className="text-gray-600">Your visit request was not approved. Please contact the company for more information.</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
