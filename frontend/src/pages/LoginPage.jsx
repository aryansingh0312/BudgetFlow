import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

const InputField = ({ label, type, name, value, onChange, placeholder, hint }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      required
      placeholder={placeholder}
      className="w-full px-4 py-3 rounded-xl bg-white/4 border border-white/8
        text-white placeholder-gray-600 text-sm
        focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20
        hover:border-white/15 transition-all"
    />
    {hint && <p className="mt-1 text-xs text-gray-600">{hint}</p>}
  </div>
);

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left decorative panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative overflow-hidden flex-col items-center justify-center p-12">
        {/* bg orbs */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/20 blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-purple-600/20 blur-[80px]" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '48px 48px' }} />

        <div className="relative text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/30">
            <span className="text-white text-2xl font-bold">B</span>
          </div>
          <h2 className="font-heading text-4xl font-700 text-white mb-3">
            Budget<span className="text-indigo-400">Flow</span>
          </h2>
          <p className="text-gray-400 text-lg mb-10 max-w-xs mx-auto">
            Your personal finance dashboard, beautifully crafted.
          </p>

          {/* Feature pills */}
          <div className="space-y-3 text-left max-w-xs mx-auto">
            {[
              { icon: '📊', text: 'Real-time spending analytics' },
              { icon: '🎯', text: 'Smart monthly budget alerts' },
              { icon: '🤖', text: 'AI-powered financial insights' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/6">
                <span className="text-xl">{icon}</span>
                <span className="text-sm text-gray-300">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-8 h-8 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">B</span>
            </div>
            <span className="font-heading font-700 text-white text-lg">Budget<span className="text-indigo-400">Flow</span></span>
          </div>

          <div className="mb-8">
            <h1 className="font-heading text-3xl font-700 text-white">Welcome back</h1>
            <p className="text-gray-500 mt-1 text-sm">Sign in to your account to continue</p>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-white/8 bg-white/2 backdrop-blur-sm p-8 shadow-2xl">
            {error && (
              <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <InputField label="Email address" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
              <InputField label="Password" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Enter your password" />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-linear-to-r from-indigo-500 to-purple-600
                  text-white font-semibold text-sm shadow-lg shadow-indigo-500/25
                  hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0
                  transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                  flex items-center justify-center gap-2 mt-2"
              >
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Signing in…</>
                  : 'Sign in'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Create one free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
