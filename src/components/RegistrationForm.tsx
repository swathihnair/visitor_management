import { useState, useEffect } from 'react';

interface Company {
  id: number;
  name: string;
  building: string;
  floor: string;
}

export default function RegistrationForm() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [purpose, setPurpose] = useState('');
  const [otherPurpose, setOtherPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/companies');
      if (response.ok) {
        const data = await response.json();
        setCompanies(data);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalPurpose = purpose === 'Other' ? otherPurpose : purpose;
    
    setLoading(true);
    try {
      // First, register the visitor
      const response = await fetch('http://localhost:3001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          company, 
          purpose: finalPurpose,
          phone,
          email,
          password,
          photo: '',
          timestamp: new Date().toISOString()
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        // Success - redirect to thank you page with visitor ID
        window.location.href = `/thank-you?id=${result.id}&email=${encodeURIComponent(email)}`;
      } else {
        alert('❌ ' + (result.error || result.detail || 'Registration failed'));
        setLoading(false);
      }
    } catch (error) {
      alert('❌ Cannot connect to server. Please make sure the backend is running on port 3001.');
      console.error('Submit error:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 md:p-6">
      {/* Blurred Background Image */}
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

      {/* Form Container */}
      <div className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-2 border-gray-100 overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-gradient-to-br from-gray-900 via-black to-gray-800 p-8 md:p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Visitor Registration
                </h1>
                <p className="text-gray-300 text-sm md:text-base mt-1">
                  Please fill in your details below
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-7 bg-gradient-to-b from-white to-gray-50">
          
          {/* Name Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 placeholder-gray-400 font-medium shadow-sm hover:border-gray-300"
              required
            />
          </div>

          {/* Company Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Company Name
            </label>
            <select
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 font-medium shadow-sm hover:border-gray-300"
              required
            >
              <option value="">Select a company</option>
              {companies.map((comp) => (
                <option key={comp.id} value={comp.name}>
                  {comp.name} - {comp.building}, Floor {comp.floor}
                </option>
              ))}
            </select>
            {companies.length === 0 && (
              <p className="text-xs text-gray-500 mt-2">Loading companies...</p>
            )}
          </div>

          {/* Phone Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 placeholder-gray-400 font-medium shadow-sm hover:border-gray-300"
              required
            />
          </div>

          {/* Email Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 placeholder-gray-400 font-medium shadow-sm hover:border-gray-300"
              required
            />
          </div>

          {/* Password Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Password (for future login)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 placeholder-gray-400 font-medium shadow-sm hover:border-gray-300"
              required
              minLength={6}
            />
            <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
          </div>

          {/* Purpose Field */}
          <div className="group">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Purpose of Visit
            </label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-gray-900 font-medium shadow-sm hover:border-gray-300"
              required
            >
              <option value="">Select purpose of visit</option>
              <option value="Intern">Intern</option>
              <option value="Visitor">Visitor</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Other Purpose Field - Show only if "Other" is selected */}
          {purpose === 'Other' && (
            <div className="group">
              <label className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
                <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Please Specify
              </label>
              <textarea
                value={otherPurpose}
                onChange={(e) => setOtherPurpose(e.target.value)}
                rows={3}
                placeholder="Please describe your purpose of visit..."
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none resize-none bg-white text-gray-900 placeholder-gray-400 font-medium shadow-sm hover:border-gray-300"
                required
              />
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-gray-900 to-black text-white py-5 rounded-2xl font-bold text-lg hover:from-gray-800 hover:to-gray-900 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-3 group shadow-xl"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>Submit Registration</span>
                <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </>
            )}
          </button>

          {/* Info Text */}
          <p className="text-center text-sm text-gray-500 mt-4">
            Your information will be securely stored and processed
          </p>
        </form>
      </div>
    </div>
  );
}
