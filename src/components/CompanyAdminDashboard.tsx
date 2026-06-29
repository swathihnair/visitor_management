import { useState, useEffect } from 'react';
import BackendStatus from './BackendStatus';

interface Registration {
  id: number;
  name: string;
  company: string;
  purpose: string;
  status: string;
  created_at: string;
  qr_code?: string;
  qr_expiry?: string;
}

export default function CompanyAdminDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [pendingVisitors, setPendingVisitors] = useState<Registration[]>([]);
  const [approvedVisitors, setApprovedVisitors] = useState<Registration[]>([]);
  const [groupedData, setGroupedData] = useState<Record<string, Registration[]>>({});
  const [loading, setLoading] = useState(true);
  const [userCompany, setUserCompany] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'pending' | 'approved'>('pending');

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  useEffect(() => {
    // Get logged-in user's company from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        // For company admin, we need to get their company name
        // This should be stored when they login
        if (user.company) {
          setUserCompany(user.company);
        } else if (user.email) {
          // Fetch user's company from backend
          fetchUserCompany(user.email);
        }
      } catch (e) {
        console.error('Error parsing user data:', e);
      }
    }
  }, []);

  useEffect(() => {
    // Fetch reports when userCompany is set
    if (userCompany) {
      fetchReports();
    }
  }, [userCompany]);

  const fetchUserCompany = async (email: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/users?email=${email}`);
      if (response.ok) {
        const users = await response.json();
        if (users.length > 0 && users[0].company_id) {
          // Fetch company name
          const companyResponse = await fetch(`http://localhost:3001/api/companies/${users[0].company_id}`);
          if (companyResponse.ok) {
            const company = await companyResponse.json();
            setUserCompany(company.name);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user company:', error);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/registrations');
      if (response.ok) {
        const data = await response.json();
        
        console.log('All registrations:', data);
        console.log('User company:', userCompany);
        
        // Filter registrations to only show visitors for this company admin's company
        const filteredData = userCompany 
          ? data.filter((reg: Registration) => {
              const match = reg.company.toLowerCase().trim() === userCompany.toLowerCase().trim();
              console.log(`Comparing "${reg.company}" with "${userCompany}": ${match}`);
              return match;
            })
          : [];
        
        console.log('Filtered registrations:', filteredData);
        
        // Separate pending and approved
        const pending = filteredData.filter((reg: Registration) => reg.status === 'pending');
        const approved = filteredData.filter((reg: Registration) => reg.status === 'approved');
        
        setPendingVisitors(pending);
        setApprovedVisitors(approved);
        setRegistrations(filteredData);
        
        // Group approved by date
        const grouped = approved.reduce((acc: Record<string, Registration[]>, item: Registration) => {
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

  const handleApproval = async (visitorId: number, action: 'approve' | 'reject') => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    
    const user = JSON.parse(userStr);
    
    try {
      console.log('Sending approval request:', { visitor_id: visitorId, action });
      
      const response = await fetch('http://localhost:3001/api/registrations/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          admin_id: user.id || 1,
          action: action
        })
      });

      const result = await response.json();
      console.log('Approval response:', result);

      if (response.ok) {
        alert(action === 'approve' ? '✅ Visitor approved! Pass generated.' : '❌ Visitor rejected.');
        // Wait a moment then refresh
        setTimeout(() => {
          fetchReports();
        }, 500);
      } else {
        console.error('Approval failed:', result);
        alert('Failed to ' + action + ' visitor: ' + (result.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error connecting to server');
    }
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
            <h1 className="text-3xl font-bold">Company Admin Dashboard</h1>
            <p className="text-gray-300 text-sm mt-1">
              {userCompany ? `Viewing visitors for: ${userCompany}` : 'View visitor reports grouped by date'}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchReports}
              className="bg-white text-black px-4 py-2 rounded-xl font-semibold hover:bg-gray-100 transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="bg-white text-black px-6 py-2 rounded-xl font-semibold hover:bg-gray-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b-2 border-gray-200">
            <button
              onClick={() => setActiveTab('pending')}
              className={`pb-4 px-6 font-bold transition-all ${
                activeTab === 'pending'
                  ? 'text-black border-b-4 border-black -mb-0.5'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Pending Approvals ({pendingVisitors.length})
            </button>
            <button
              onClick={() => setActiveTab('approved')}
              className={`pb-4 px-6 font-bold transition-all ${
                activeTab === 'approved'
                  ? 'text-black border-b-4 border-black -mb-0.5'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Approved Visitors ({approvedVisitors.length})
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-black border-t-transparent rounded-full mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading...</p>
            </div>
          ) : activeTab === 'pending' ? (
            /* Pending Visitors */
            pendingVisitors.length === 0 ? (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-600 text-lg font-semibold mb-2">No pending approvals</p>
                <p className="text-gray-500 text-sm">All visitor requests have been processed</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingVisitors.map((visitor) => (
                  <div key={visitor.id} className="bg-gray-50 rounded-xl p-6 border-2 border-yellow-200 hover:border-yellow-400 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                          {visitor.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 text-lg mb-1">{visitor.name}</h3>
                          <p className="text-sm text-gray-600 mb-2">{visitor.company}</p>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                              {visitor.purpose}
                            </span>
                            <span className="inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
                              Pending
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            Requested: {formatTime(visitor.created_at)} on {new Date(visitor.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleApproval(visitor.id, 'approve')}
                          className="bg-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-green-600 transition flex items-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(visitor.id, 'reject')}
                          className="bg-red-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-600 transition flex items-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* Approved Visitors */
            Object.keys(groupedData).length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-gray-600 text-lg font-semibold mb-2">No visitor data available for {userCompany}</p>
              <p className="text-gray-500 text-sm">Visitors who register with company name "{userCompany}" will appear here</p>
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
                    {visitors.map((visitor) => (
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
                            <p className="text-sm text-gray-700 ml-11">{visitor.purpose}</p>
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
          )
          )}
        </div>
      </div>
      
      <BackendStatus />
    </div>
  );
}
