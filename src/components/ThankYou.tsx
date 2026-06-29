import { useEffect, useState } from 'react';

export default function ThankYou() {
  const [visitorId, setVisitorId] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  useEffect(() => {
    // Get visitor ID and email from URL params
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const emailParam = params.get('email');
    if (id) {
      setVisitorId(id);
    }
    if (emailParam) {
      setEmail(emailParam);
    }
  }, []);

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      {/* Blurred Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/team-working.jpg"
          alt="Background"
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to Unsplash if local image not found
            e.currentTarget.src = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2000&auto=format&fit=crop";
          }}
        />
        <div className="absolute inset-0 backdrop-blur-3xl bg-white/50"></div>
      </div>

      {/* Thank You Card */}
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-2 border-gray-100 overflow-hidden animate-fadeIn">
        
        {/* Success Icon */}
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-12 flex items-center justify-center">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center animate-pulse">
            <svg className="w-12 h-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="p-10">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Registration Submitted!
            </h1>
            <p className="text-lg text-gray-600">
              Your registration is awaiting approval from the company admin.
            </p>
          </div>

          {/* Pending Status */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-8 mb-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900">Awaiting Approval</h3>
            </div>
            <p className="text-center text-gray-700 mb-4">
              The company admin will review your request and approve it shortly.
            </p>
            
            {/* Visitor ID */}
            {visitorId && (
              <div className="bg-white rounded-xl p-6 mb-4">
                <p className="text-sm font-semibold text-gray-900 mb-2 text-center">Your Visitor ID:</p>
                <div className="bg-gray-100 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-black tracking-wider">{visitorId}</p>
                </div>
                <p className="text-xs text-gray-500 mt-3 text-center">
                  Save this ID to check your pass status later
                </p>
              </div>
            )}
            
            {/* Email and Login Info */}
            {email && (
              <div className="bg-blue-50 rounded-xl p-6 mb-4 border-2 border-blue-200">
                <p className="text-sm font-semibold text-gray-900 mb-2 text-center">📧 Account Created</p>
                <p className="text-sm text-gray-700 text-center mb-3">
                  Your account email: <span className="font-bold text-blue-600">{email}</span>
                </p>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-xs font-semibold text-gray-900 mb-2 text-center">🔐 After Approval:</p>
                  <p className="text-xs text-gray-600 text-center">
                    Once the company admin approves your registration, you can login using your email and password to check your visitor pass status.
                  </p>
                </div>
              </div>
            )}
            
            <div className="bg-white rounded-xl p-4 text-center">
              <p className="text-sm font-semibold text-gray-900 mb-2">What happens next?</p>
              <ul className="text-sm text-gray-600 space-y-2 text-left max-w-md mx-auto">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">✓</span>
                  <span>Company admin receives your registration request</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">✓</span>
                  <span>Admin reviews and approves your visit</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">✓</span>
                  <span>You'll receive your QR code access pass</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">✓</span>
                  <span>Use the QR code for entry on your visit day</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Check Pass Button */}
          {visitorId && (
            <div className="bg-gray-50 rounded-2xl p-6 mb-6 text-center">
              <p className="text-sm text-gray-600 mb-4">
                Check your pass status anytime using your Visitor ID
              </p>
              <a
                href={`/visitor-pass?id=${visitorId}`}
                className="inline-flex items-center gap-2 bg-blue-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-blue-600 transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Check Pass Status</span>
              </a>
            </div>
          )}

          {/* Home Button */}
          <div className="bg-gray-50 rounded-2xl p-6 mb-6">
            <p className="text-sm text-gray-600 text-center">
              You can close this page or return to the home page
            </p>
          </div>

          <div className="text-center">
            <a
              href="/"
              className="inline-flex items-center gap-2 bg-black text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-800 transition-all"
            >
              <span>Return to Home</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
