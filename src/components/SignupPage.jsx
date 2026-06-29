export default function SignupPage() {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const role = formData.get('role');
    const email = formData.get('email');
    const password = formData.get('password');
    
    if (!role) {
      alert('Please select a role');
      return;
    }

    try {
      // Verify user credentials
      const response = await fetch(`http://localhost:3001/api/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });

      if (response.ok) {
        const userData = await response.json();
        console.log('Login successful:', userData);
        
        // Store user info in localStorage
        localStorage.setItem('user', JSON.stringify({ 
          name: userData.name || email,
          email: userData.email,
          role: userData.role,
          company: userData.company_name,
          id: userData.user_id
        }));

        // Redirect based on role
        if (role === 'admin') {
          window.location.href = '/admin';
        } else if (role === 'company-admin') {
          window.location.href = '/company-admin';
        } else if (role === 'security') {
          window.location.href = '/security';
        } else if (role === 'visitor') {
          window.location.href = '/visitor-pass';
        }
      } else {
        const error = await response.json();
        console.error('Login failed:', error);
        
        // If visitor login fails, check if they need approval
        if (role === 'visitor' && error.detail === 'User not found') {
          alert('⏳ Your account is pending approval from the company admin. Please wait for approval before logging in.');
        } else {
          alert('❌ ' + (error.detail || 'Invalid credentials'));
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('❌ Error connecting to server');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-0">
      <div className="w-full w-full h-screen bg-white overflow-hidden grid grid-cols-1 md:grid-cols-[1.8fr_1fr]">
        {/* Left Side - Image Section */}
        <div className="relative bg-gray-200 flex items-center justify-end h-screen pr-16 md:pr-28">
          <img
            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop"
            alt="Signup Visual"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-black/40"></div>

          
        </div>

        {/* Right Side - Signup / Scan */}
        <div className="flex items-center justify-end p-8 md:p-12">
          <div className="w-full max-w-lg mr-6 md:mr-20">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Sign In
            </h2>

            <p className="text-gray-500 mb-8">
              Fill in your details to create an account.
            </p>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter password"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  name="role"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black bg-white"
                  required
                >
                  <option value="">Select role</option>
                  <option value="admin">Admin</option>
                  <option value="company-admin">Company Admin</option>
                  <option value="security">Security</option>
                  <option value="visitor">Visitor</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition"
              >
                log in
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-4 my-8">
              <div className="flex-1 h-px bg-gray-300"></div>
              <span className="text-gray-400 text-sm">OR</span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>

            {/* Scan Section */}
            <div className="border border-dashed border-gray-400 rounded-2xl p-6 text-center bg-gray-50">
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Scan QR Code
              </h3>

              <a href="/scan-form" className="block w-40 h-40 mx-auto bg-white rounded-xl border flex items-center justify-center overflow-hidden hover:shadow-lg transition cursor-pointer">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://localhost:4321/scan-form"
                  alt="QR Code"
                  className="w-full h-full"
                />
              </a>

              <p className="text-sm text-gray-500 mt-4">
                Scan using your mobile device to open the visitor registration form page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
