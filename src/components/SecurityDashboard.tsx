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
  approved_at?: string;
  checked_in_at?: string;
}

export default function SecurityDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [passId, setPassId] = useState('');
  const [checkoutId, setCheckoutId] = useState('');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [checkoutResult, setCheckoutResult] = useState<string | null>(null);

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  useEffect(() => {
    fetchReports();
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchReports, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/registrations');
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
    setLoading(false);
  };

  const handleScanPass = async () => {
    if (!passId.trim()) {
      setScanResult('⚠️ Please enter a Pass ID');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/registrations/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_id: parseInt(passId) })
      });

      if (response.ok) {
        const result = await response.json();
        setScanResult(`✅ ${result.visitor_name} checked in successfully!`);
        setPassId('');
        setTimeout(() => {
          fetchReports();
          setScanResult(null);
        }, 3000);
      } else {
        const error = await response.json();
        setScanResult(`❌ ${error.detail || 'Invalid pass or already used'}`);
      }
    } catch (error) {
      setScanResult('❌ Error connecting to server');
    }
  };

  const handleScanCheckout = async () => {
    if (!checkoutId.trim()) {
      setCheckoutResult('⚠️ Please enter a Pass ID');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/registrations/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_id: parseInt(checkoutId) })
      });

      if (response.ok) {
        const result = await response.json();
        setCheckoutResult(`✅ ${result.visitor_name} checked out! Duration: ${result.duration_minutes} min`);
        setCheckoutId('');
        setTimeout(() => {
          fetchReports();
          setCheckoutResult(null);
        }, 3000);
      } else {
        const error = await response.json();
        setCheckoutResult(`❌ ${error.detail || 'Check-out failed'}`);
      }
    } catch (error) {
      setCheckoutResult('❌ Error connecting to server');
    }
  };

  const handleApprove = async (visitorId: number, visitorName: string) => {
    if (!confirm(`Approve ${visitorName} for entry?`)) {
      return;
    }

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { id: 1 };

    try {
      const response = await fetch('http://localhost:3001/api/registrations/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          admin_id: user.id || 1,
          action: 'approve'
        })
      });

      if (response.ok) {
        alert(`✅ ${visitorName} approved! Pass generated.`);
        fetchReports();
      } else {
        const error = await response.json();
        alert(`❌ ${error.detail || 'Approval failed'}`);
      }
    } catch (error) {
      alert('❌ Error connecting to server');
    }
  };

  const handleReject = async (visitorId: number, visitorName: string) => {
    if (!confirm(`Reject ${visitorName}'s entry request?`)) {
      return;
    }

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { id: 1 };

    try {
      const response = await fetch('http://localhost:3001/api/registrations/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_id: visitorId,
          admin_id: user.id || 1,
          action: 'reject'
        })
      });

      if (response.ok) {
        alert(`❌ ${visitorName} rejected.`);
        fetchReports();
      } else {
        const error = await response.json();
        alert(`❌ ${error.detail || 'Rejection failed'}`);
      }
    } catch (error) {
      alert('❌ Error connecting to server');
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Filter registrations by status
  const pendingApprovals = registrations.filter(r => r.status === 'pending');
  const awaitingEntry = registrations.filter(r => r.status === 'approved' && !r.checked_in_at);
  const insideBuilding = registrations.filter(r => r.checked_in_at);
  
  // Live feed - recent activity (last 10)
  const liveFeed = [...registrations]
    .sort((a, b) => new Date(b.approved_at || b.created_at).getTime() - new Date(a.approved_at || a.created_at).getTime())
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-black text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Security Dashboard</h1>
            <p className="text-gray-300 text-sm mt-1">Real-time visitor monitoring and gate control</p>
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
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Desk Scanner Simulator */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Desk Scanner Simulator</h2>
              </div>
              <p className="text-sm text-gray-600 mb-4">Simulates scanning a visitor's QR entry pass code</p>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ENTER PASS ID</label>
                  <input
                    type="text"
                    value={passId}
                    onChange={(e) => setPassId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleScanPass()}
                    placeholder="e.g., V-171665..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-black focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleScanPass}
                  className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition"
                >
                  Scan Pass
                </button>
                {scanResult && (
                  <div className={`p-3 rounded-lg text-sm font-semibold ${
                    scanResult.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {scanResult}
                  </div>
                )}
              </div>
            </div>

            {/* Checkout Scanner */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-red-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Checkout Scanner</h2>
              </div>
              <p className="text-sm text-gray-600 mb-4">Scan visitor's pass to check them out</p>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ENTER PASS ID</label>
                  <input
                    type="text"
                    value={checkoutId}
                    onChange={(e) => setCheckoutId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleScanCheckout()}
                    placeholder="e.g., V-171665..."
                    className="w-full px-4 py-3 border-2 border-red-300 rounded-xl focus:border-red-600 focus:outline-none"
                  />
                </div>
                <button
                  onClick={handleScanCheckout}
                  className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 transition"
                >
                  Check Out
                </button>
                {checkoutResult && (
                  <div className={`p-3 rounded-lg text-sm font-semibold ${
                    checkoutResult.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {checkoutResult}
                  </div>
                )}
              </div>
            </div>

            {/* Live Gate Feed */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
              <h2 className="text-lg font-bold text-gray-900 mb-4">LIVE GATE FEED</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {liveFeed.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No recent activity</p>
                ) : (
                  liveFeed.map((visitor) => (
                    <div key={visitor.id} className="border-l-4 border-black pl-4 py-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {visitor.company} (Floor {visitor.purpose})
                      </p>
                      <p className="text-xs text-gray-600">
                        {visitor.status === 'approved' ? 'approved entry' : 'pending approval'} for {visitor.name}. 
                        {visitor.checked_in_at ? ' Checked in' : ' Awaiting gate check-in'} at Main Tower (HQ).
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{formatTime(visitor.approved_at || visitor.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* 1. Lobby Approvals Required */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  ● 1. Lobby Approvals Required ({pendingApprovals.length})
                </h2>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Company administrators have approved entry. Verify credentials to issue the Digital Pass.
              </p>
              {pendingApprovals.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No visitors awaiting security desk clearance.</p>
              ) : (
                <div className="space-y-3">
                  {pendingApprovals.map((visitor) => (
                    <div key={visitor.id} className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 hover:border-yellow-400 transition-all">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                            {visitor.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 mb-1">{visitor.name}</h3>
                            <p className="text-sm text-gray-600 mb-1">{visitor.company}</p>
                            <p className="text-sm text-gray-700 mb-2">{visitor.purpose}</p>
                            <p className="text-xs text-gray-500">
                              Requested: {formatTime(visitor.created_at)}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleApprove(visitor.id, visitor.name)}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition text-sm flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(visitor.id, visitor.name)}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition text-sm flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Passes Active (Awaiting Gate Entry) */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  ● 2. Passes Active (Awaiting Gate Entry) ({awaitingEntry.length})
                </h2>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Cleared visitors who have digital entry passes but haven't scanned in.
              </p>
              {awaitingEntry.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No active entry passes issued.</p>
              ) : (
                <div className="space-y-2">
                  {awaitingEntry.map((visitor) => (
                    <div key={visitor.id} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                      <span className="font-semibold">{visitor.name}</span> - {visitor.company} - Pass ID: V-{visitor.id}
                      <span className="text-gray-500 ml-2">({formatTime(visitor.approved_at || visitor.created_at)})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Currently Inside Building */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  ● 3. Currently Inside Building ({insideBuilding.length})
                </h2>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Visitors who scanned their entry QR code and are inside the corporate levels.
              </p>
              {insideBuilding.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No checked-in visitors in the facility.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-2 text-left font-bold text-gray-700">VISITOR</th>
                        <th className="px-4 py-2 text-left font-bold text-gray-700">DEST</th>
                        <th className="px-4 py-2 text-left font-bold text-gray-700">ENTRY TIME</th>
                        <th className="px-4 py-2 text-left font-bold text-gray-700">STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {insideBuilding.map((visitor) => (
                        <tr key={visitor.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold">{visitor.name}</td>
                          <td className="px-4 py-3">{visitor.company}</td>
                          <td className="px-4 py-3 text-gray-600">{formatTime(visitor.checked_in_at!)}</td>
                          <td className="px-4 py-3">
                            <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                              ✓ Checked In
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <BackendStatus />
    </div>
  );
}
