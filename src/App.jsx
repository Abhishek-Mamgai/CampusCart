import { useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

const initialUser = {
  email: '',
  isAuthenticated: false,
  isVerified: false,
  verificationStatus: 'idle',
};

const universityKeywords = ['university', 'college', 'institute', 'campus'];

const mockScanStudentId = async (file) => {
  await new Promise((resolve) => setTimeout(resolve, 1400));
  const normalizedName = file.name.toLowerCase();
  const containsStudent = normalizedName.includes('student');
  const containsUniversity = universityKeywords.some((keyword) => normalizedName.includes(keyword));
  return containsStudent && containsUniversity;
};

const AuthCard = ({ title, subtitle, children }) => (
  <div className="mx-auto w-full max-w-md rounded-2xl border border-blue-100 bg-white p-8 shadow-xl shadow-blue-100/60">
    <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
    <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
    <div className="mt-6">{children}</div>
  </div>
);

const LoginSignupPage = ({ onStart }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const isUniversityEmail = /.+@.+\.(edu|ac\.[a-z]{2,})$/i.test(email.trim());
    if (!isUniversityEmail) {
      setError('Please use a valid university email (e.g., name@school.edu).');
      return;
    }
    setError('');
    onStart(email.trim());
  };

  return (
    <AuthCard
      title="Welcome to UniTrade"
      subtitle="Buy and sell safely with verified students only."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700" htmlFor="email">
          University email
        </label>
        <input
          id="email"
          className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-uniBlue focus:ring-2 focus:ring-blue-200"
          placeholder="you@university.edu"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          className="w-full rounded-lg bg-uniBlue px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          Continue to Verification
        </button>
      </form>
    </AuthCard>
  );
};

const VerificationStep = ({ onVerify, isSubmitting, scanResult }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');

  const badgeText = useMemo(() => 'Student ID Required for Safety', []);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    setFile(selected ?? null);
    if (selected) {
      setPreview(URL.createObjectURL(selected));
    } else {
      setPreview('');
    }
  };

  return (
    <AuthCard
      title="Identity Verification"
      subtitle="Upload your student ID so we can keep UniTrade secure."
    >
      <div className="mb-4 inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-xs font-semibold text-uniBlue">
        {badgeText}
      </div>
      <label className="mb-3 block text-sm font-medium text-slate-700" htmlFor="id-upload">
        Upload Student ID Card
      </label>
      <input
        id="id-upload"
        accept="image/*"
        className="w-full rounded-lg border border-dashed border-blue-300 bg-blue-50 px-3 py-3 text-sm"
        type="file"
        onChange={handleFileChange}
      />
      {preview ? (
        <img src={preview} alt="Student ID preview" className="mt-4 h-48 w-full rounded-lg object-cover" />
      ) : null}
      {scanResult === false ? (
        <p className="mt-3 text-sm text-red-600">
          Could not validate a student ID. Ensure filename includes "student" and university name.
        </p>
      ) : null}
      <button
        type="button"
        disabled={!file || isSubmitting}
        className="mt-5 w-full rounded-lg bg-uniBlue px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-blue-300"
        onClick={() => file && onVerify(file)}
      >
        {isSubmitting ? 'Analyzing ID...' : 'Submit for AI Verification'}
      </button>
    </AuthCard>
  );
};

const VerificationPending = () => (
  <AuthCard
    title="Verification Pending"
    subtitle="Your student ID is under review. You will be redirected once approved."
  >
    <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900">
      We are running an AI safety scan on your ID card. This usually takes just a few seconds.
    </div>
  </AuthCard>
);

const MarketplaceFeed = () => (
  <section className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-lg">
    <h2 className="text-2xl font-bold text-uniBlue">Marketplace Feed</h2>
    <p className="mt-2 text-slate-600">Browse textbooks, bikes, dorm essentials, and more.</p>
  </section>
);

const SellPage = () => (
  <section className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-lg">
    <h2 className="text-2xl font-bold text-uniBlue">Sell an Item</h2>
    <p className="mt-2 text-slate-600">Post your listing for verified students at your campus.</p>
  </section>
);

const ProtectedRoute = ({ user, children }) => {
  if (!user.isAuthenticated || !user.isVerified) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AppShell = ({ children, user, onLogout }) => {
  const location = useLocation();
  const showNav = location.pathname !== '/login';

  return (
    <main className="min-h-screen bg-gradient-to-b from-skyMist to-white px-4 py-10">
      <div className="mx-auto max-w-5xl">
        {showNav ? (
          <nav className="mb-8 flex items-center justify-between rounded-xl border border-blue-100 bg-white px-5 py-3 shadow-sm">
            <div className="text-sm font-semibold text-uniBlue">UniTrade</div>
            <div className="flex items-center gap-5 text-sm text-slate-700">
              <a href="/feed">Feed</a>
              <a href="/sell">Sell</a>
              {user.isAuthenticated ? (
                <button type="button" onClick={onLogout} className="rounded bg-blue-100 px-3 py-1 text-uniBlue">
                  Logout
                </button>
              ) : null}
            </div>
          </nav>
        ) : null}
        {children}
      </div>
    </main>
  );
};

export default function App() {
  const [user, setUser] = useState(initialUser);
  const [scanResult, setScanResult] = useState(null);

  const startOnboarding = (email) => {
    setUser({
      email,
      isAuthenticated: true,
      isVerified: false,
      verificationStatus: 'required',
    });
    setScanResult(null);
  };

  const verifyIdentity = async (file) => {
    setUser((current) => ({ ...current, verificationStatus: 'pending' }));
    const isMatch = await mockScanStudentId(file);
    setScanResult(isMatch);
    setUser((current) => ({
      ...current,
      isVerified: isMatch,
      verificationStatus: isMatch ? 'approved' : 'required',
    }));
  };

  const logout = () => {
    setUser(initialUser);
    setScanResult(null);
  };

  return (
    <AppShell user={user} onLogout={logout}>
      <Routes>
        <Route
          path="/login"
          element={
            !user.isAuthenticated ? (
              <LoginSignupPage onStart={startOnboarding} />
            ) : user.verificationStatus === 'required' ? (
              <VerificationStep
                onVerify={verifyIdentity}
                isSubmitting={user.verificationStatus === 'pending'}
                scanResult={scanResult}
              />
            ) : user.verificationStatus === 'pending' ? (
              <VerificationPending />
            ) : (
              <Navigate to="/feed" replace />
            )
          }
        />
        <Route
          path="/feed"
          element={
            <ProtectedRoute user={user}>
              <MarketplaceFeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sell"
          element={
            <ProtectedRoute user={user}>
              <SellPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AppShell>
  );
}
