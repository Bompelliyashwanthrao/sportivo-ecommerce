import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register, authLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      return setError('Please enter your full name.');
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      return setError('Please enter a valid 10-digit phone number.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    const result = await register(form);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#101010] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#181818] border border-white/15 p-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C6F432] mb-1">
            JOIN THE TEAM
          </p>
          <h1 className="font-heading text-4xl font-extrabold uppercase text-white">
            CREATE ACCOUNT
          </h1>
          <p className="text-sm text-[#888888] mt-1">
            Track orders, build custom kits, and save your favorite gear.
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
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Rahul Sharma"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="rahul@example.com"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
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
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#888888] mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                name="confirmPassword"
                required
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="w-full bg-[#101010] border border-white/15 pl-10 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#C6F432]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-[#C6F432] text-[#101010] font-bold uppercase tracking-wider text-xs py-4 hover:bg-white transition-colors disabled:opacity-60"
          >
            {authLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-[#888888] mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-[#C6F432] font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
