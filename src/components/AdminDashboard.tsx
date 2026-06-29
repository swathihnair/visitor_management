import { useState, useEffect } from 'react';
import BackendStatus from './BackendStatus';

interface Company {
  id: number;
  name: string;
  building: string;
  floor: string;
  created_at: string;
}

interface Building {
  id: number;
  name: string;
  address: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'companies' | 'buildings' | 'reports' | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [companyBuilding, setCompanyBuilding] = useState('');
  const [companyFloor, setCompanyFloor] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPassword, setCompanyPassword] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [buildingAddress, setBuildingAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [groupedData, setGroupedData] = useState<Record<string, any[]>>({});
  const [companies, setCompanies] = useState<Company[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  useEffect(() => {
    // Fetch companies and buildings on initial load for main dashboard
    fetchCompanies();
    fetchBuildings();
  }, []);

  useEffect(() => {
    if (activeTab === 'companies') {
      fetchCompanies();
    } else if (activeTab === 'buildings') {
      fetchBuildings();
    }
  }, [activeTab]);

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

  const fetchBuildings = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/buildings');
      if (response.ok) {
        const data = await response.json();
        setBuildings(data);
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/registrations');
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data);
        
        // Group by date
        const grouped = data.reduce((acc: Record<string, any[]>, item: any) => {
          const date = new Date(item.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          if (!acc[date]) {
            acc[date] = [];
          }
          acc[date].push(item);
          return acc;
        }, {});
        
        setGroupedData(grouped);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
    setLoading(false);
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName.trim()) {
      alert('⚠️ Please enter a company name');
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: companyName,
          building: companyBuilding,
          floor: companyFloor,
          email: companyEmail,
          password: companyPassword
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('✅ Company added successfully!\n\nCompany admin account created:\nEmail: ' + companyEmail + '\nPassword: ' + companyPassword);
        setCompanyName('');
        setCompanyBuilding('');
        setCompanyFloor('');
        setCompanyEmail('');
        setCompanyPassword('');
        fetchCompanies(); // Refresh the list
      } else {
        console.error('Error response:', result);
        const errorMsg = result.detail || result.error || 'Unknown error';
        alert(`❌ Failed to add company\n\nError: ${errorMsg}\n\nPlease check:\n1. Backend is running (START_DJANGO.bat)\n2. Supabase tables are created\n3. Supabase key is correct in backend/.env`);
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('❌ Cannot connect to backend server!\n\nPlease:\n1. Start the backend: START_DJANGO.bat\n2. Make sure it\'s running on port 3001\n3. Check for any errors in the terminal');
    }
    setLoading(false);
  };

  const handleDeleteCompany = async (companyId: number, companyName: string) => {
    if (!confirm(`Are you sure you want to delete "${companyName}"?`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/companies/${companyId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('✅ Company deleted successfully!');
        fetchCompanies(); // Refresh the list
      } else {
        alert('❌ Failed to delete company');
      }
    } catch (error) {
      console.error('Error deleting company:', error);
      alert('❌ Error connecting to server');
    }
  };

  const handleAddBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/buildings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: buildingName, address: buildingAddress })
      });
      
      if (response.ok) {
        alert('✅ Building added successfully!');
        setBuildingName('');
        setBuildingAddress('');
        fetchBuildings(); // Refresh the list
      } else {
        alert('❌ Failed to add building');
      }
    } catch (error) {
      alert('❌ Error connecting to server');
    }
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-black text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-300 text-sm mt-1">Manage companies and buildings</p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-white text-black px-6 py-2 rounded-xl font-semibold hover:bg-gray-100 transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        {!activeTab ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Add Company Card */}
              <button
                onClick={() => setActiveTab('companies')}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-black group"
              >
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Add Company</h3>
                <p className="text-gray-600">Register new companies to the system</p>
              </button>

              {/* Add Building Card */}
              <button
                onClick={() => setActiveTab('buildings')}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-black group"
              >
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Add Building</h3>
                <p className="text-gray-600">Register new buildings to the system</p>
              </button>

              {/* View Reports Card */}
              <button
                onClick={() => {
                  setActiveTab('reports');
                  fetchReports();
                }}
                className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all border-2 border-gray-100 hover:border-black group"
              >
                <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">View Reports</h3>
                <p className="text-gray-600">View visitor details grouped by date</p>
              </button>
            </div>

            {/* Registered Companies List */}
            <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Registered Companies</h2>
                <button
                  onClick={fetchCompanies}
                  className="text-black hover:bg-black hover:text-white p-2 rounded-lg transition"
                  title="Refresh list"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>

              {companies.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <p className="text-gray-600">No companies registered yet</p>
                  <button
                    onClick={() => setActiveTab('companies')}
                    className="mt-4 bg-black text-white px-6 py-2 rounded-xl font-semibold hover:bg-gray-800 transition"
                  >
                    Add Your First Company
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {companies.map((company) => (
                    <div key={company.id} className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200 hover:border-black transition-all relative group">
                      <button
                        onClick={() => handleDeleteCompany(company.id, company.name)}
                        className="absolute top-4 right-4 w-8 h-8 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 flex items-center justify-center"
                        title="Delete company"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                          {company.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 text-lg mb-2 truncate">{company.name}</h3>
                          
                          {company.building && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                              <span className="truncate">{company.building}</span>
                            </div>
                          )}
                          
                          {company.floor && (
                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                              </svg>
                              <span>Floor {company.floor}</span>
                            </div>
                          )}
                          
                          <p className="text-xs text-gray-500 mt-2">
                            Added {formatDate(company.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
            <button
              onClick={() => setActiveTab(null)}
              className="mb-6 text-gray-600 hover:text-black flex items-center gap-2 font-semibold"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>

            {activeTab === 'companies' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Manage Companies</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Add Company Form */}
                  <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Company</h3>
                    <form onSubmit={handleAddCompany} className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Enter company name"
                          className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                          Building
                        </label>
                        <input
                          type="text"
                          value={companyBuilding}
                          onChange={(e) => setCompanyBuilding(e.target.value)}
                          placeholder="Enter building name"
                          className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                          Floor
                        </label>
                        <input
                          type="text"
                          value={companyFloor}
                          onChange={(e) => setCompanyFloor(e.target.value)}
                          placeholder="e.g., 5th Floor"
                          className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                        />
                      </div>

                      <div className="border-t-2 border-gray-300 pt-4 mt-4">
                        <p className="text-sm font-bold text-gray-700 mb-3">Company Admin Login</p>
                        
                        <div className="mb-4">
                          <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                            Admin Email *
                          </label>
                          <input
                            type="email"
                            value={companyEmail}
                            onChange={(e) => setCompanyEmail(e.target.value)}
                            placeholder="admin@company.com"
                            className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                            Admin Password *
                          </label>
                          <input
                            type="password"
                            value={companyPassword}
                            onChange={(e) => setCompanyPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                            required
                          />
                          <p className="text-xs text-gray-500 mt-2">This will be used by company admin to login and view visitor notifications</p>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition disabled:opacity-50"
                      >
                        {loading ? 'Adding...' : 'Add Company & Create Admin'}
                      </button>
                    </form>
                  </div>

                  {/* Companies List */}
                  <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-gray-900">Registered Companies</h3>
                      <button
                        onClick={fetchCompanies}
                        className="text-black hover:bg-black hover:text-white p-2 rounded-lg transition"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {companies.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No companies registered yet</p>
                      ) : (
                        companies.map((company) => (
                          <div key={company.id} className="bg-white rounded-lg p-4 border border-gray-200 group hover:border-red-200 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white font-bold flex-shrink-0">
                                {company.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold text-gray-900">{company.name}</p>
                                {company.building && (
                                  <p className="text-sm text-gray-600">{company.building}</p>
                                )}
                                {company.floor && (
                                  <p className="text-xs text-gray-500">Floor: {company.floor}</p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">Added {formatDate(company.created_at)}</p>
                              </div>
                              <button
                                onClick={() => handleDeleteCompany(company.id, company.name)}
                                className="w-8 h-8 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 flex items-center justify-center flex-shrink-0"
                                title="Delete"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'buildings' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Manage Buildings</h2>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Add Building Form */}
                  <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Building</h3>
                    <form onSubmit={handleAddBuilding} className="space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                          Building Name
                        </label>
                        <input
                          type="text"
                          value={buildingName}
                          onChange={(e) => setBuildingName(e.target.value)}
                          placeholder="Enter building name"
                          className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                          Address
                        </label>
                        <textarea
                          value={buildingAddress}
                          onChange={(e) => setBuildingAddress(e.target.value)}
                          placeholder="Enter building address"
                          rows={3}
                          className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:border-black focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white resize-none"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition disabled:opacity-50"
                      >
                        {loading ? 'Adding...' : 'Add Building'}
                      </button>
                    </form>
                  </div>

                  {/* Buildings List */}
                  <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-bold text-gray-900">Registered Buildings</h3>
                      <button
                        onClick={fetchBuildings}
                        className="text-black hover:bg-black hover:text-white p-2 rounded-lg transition"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {buildings.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No buildings registered yet</p>
                      ) : (
                        buildings.map((building) => (
                          <div key={building.id} className="bg-white rounded-lg p-4 border border-gray-200">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white flex-shrink-0">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-gray-900">{building.name}</p>
                                <p className="text-sm text-gray-600 mt-1">{building.address}</p>
                                <p className="text-xs text-gray-500 mt-1">Added {formatDate(building.created_at)}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Visitor Reports</h2>
                
                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin w-12 h-12 border-4 border-black border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-gray-600 mt-4">Loading reports...</p>
                  </div>
                ) : Object.keys(groupedData).length === 0 ? (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600">No visitor data available</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(groupedData).map(([date, visitors]) => (
                      <div key={date} className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{date}</h3>
                            <p className="text-sm text-gray-600">{visitors.length} visitor{visitors.length !== 1 ? 's' : ''}</p>
                          </div>
                        </div>
                        
                        <div className="space-y-3">
                          {visitors.map((visitor: any) => (
                            <div key={visitor.id} className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center text-white text-sm font-bold">
                                      {visitor.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="font-bold text-gray-900">{visitor.name}</p>
                                      <p className="text-sm text-gray-600">{visitor.company}</p>
                                    </div>
                                  </div>
                                  <p className="text-sm text-gray-700 ml-11">{visitor.proposal}</p>
                                </div>
                                <div className="text-right">
                                  <span className="inline-block bg-black text-white px-3 py-1 rounded-full text-xs font-semibold">
                                    {formatTime(visitor.created_at)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      
      <BackendStatus />
    </div>
  );
}
