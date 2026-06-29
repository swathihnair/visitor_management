export function ScanForm() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-8 md:p-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          Visitor Registration
        </h1>

        <p className="text-gray-500 mb-8">
          Fill in your details after scanning the QR code.
        </p>

        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name
            </label>
            <input
              type="text"
              placeholder="Enter company name"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload / Take Photo
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white"
            />
          </div>
 
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Proposal
            </label>
            <textarea
              rows="5"
              placeholder="Write your proposal here..."
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black resize-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition"
          >
            Submit Details
          </button>
        </form>
      </div>
    </div>
  );
}
