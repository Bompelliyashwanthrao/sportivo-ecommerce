import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login, authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

  const quickFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[80vh] bg-[#101010] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#181818] border border-white/15 p-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            WELCOME BACK
          </p>
          <h1 className="font-heading text-4xl font-extrabold uppercase text-white">
            SIGN IN TO SPORTIVO
          </h1>
          <p className="text-sm text-[#888888] mt-1">
            Access your orders, saved wishlist, and faster checkout.
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-red-500/10 border border-red-500/40 text-red-300 text-xs p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs py-4 hover:bg-white transition-colors disabled:opacity-60"
          >
            {authLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Quick Login Helpers */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-[11px] uppercase tracking-wider text-[#888888] font-bold mb-2">
            Demo Accounts (Seeded &amp; Demo Mode)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickFill('rahul@sportivo.in', 'Player@123')}
              className="bg-[#242424] hover:bg-[#303030] text-xs text-neutral-200 py-2 px-3 border border-white/10 text-left"
            >
              <strong className="block text-white">Customer Demo</strong>
              rahul@sportivo.in
            </button>
            <button
              type="button"
              onClick={() => quickFill('admin@sportivo.in', 'Admin@123')}
              className="bg-[#242424] hover:bg-[#303030] text-xs text-neutral-200 py-2 px-3 border border-white/10 text-left"
            >
              <strong className="block text-[#C6F432]">Admin Demo</strong>
              admin@sportivo.in
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-[#888888] mt-6">
          New to SPORTIVO?{' '}
          <Link to="/register" className="text-[#C6F432] font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
