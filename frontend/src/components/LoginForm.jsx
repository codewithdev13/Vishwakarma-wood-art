import React, { useState } from 'react';
import axios from 'axios';

const LoginForm = ({ setAuth }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const trimmedUser = username.trim();
      const trimmedPass = password.trim();

      const { data } = await axios.post('/api/auth/login', {
        username: trimmedUser,
        password: trimmedPass
      });

      if (data && data.token) {
        sessionStorage.setItem('adminToken', data.token);
        setAuth(true);
      } else {
        setError('Login failed: Token not received.');
      }
    } catch (err) {
      console.error('Login error:', err);
      const serverMsg = err.response?.data?.message;
      if (serverMsg) {
        setError(serverMsg);
      } else if (err.message && err.message.includes('Network Error')) {
        setError('Network Error: Unable to reach backend API. Please try again.');
      } else {
        setError('Invalid username or password. Please verify credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md w-full bg-white border border-[#E2E8F0] shadow-sm rounded-2xl p-8 space-y-6">
      <div className="text-center space-y-1">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
          Vishwakarma Wood Art
        </span>
        <h2 className="text-2xl font-bold text-[#0F172A]">Admin Portal Login</h2>
      </div>

      {error && (
        <div className="text-red-600 text-center text-sm bg-red-50 p-3 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Username
          </label>
          <input
            type="text"
            autoComplete="username"
            className="block w-full bg-[#F8FAFC] border-[#E2E8F0] rounded-xl focus:bg-white focus:border-[#D97706] text-sm p-3 border outline-none transition-colors text-[#0F172A]"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder="e.g. admin"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-1.5">
            Password
          </label>
          <input
            type="password"
            autoComplete="current-password"
            className="block w-full bg-[#F8FAFC] border-[#E2E8F0] rounded-xl focus:bg-white focus:border-[#D97706] text-sm p-3 border outline-none transition-colors text-[#0F172A]"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`w-full flex justify-center py-3 px-4 rounded-xl shadow-sm text-sm font-semibold text-white transition-colors cursor-pointer ${
            loading ? 'bg-slate-400 cursor-not-allowed' : 'bg-[#1E293B] hover:bg-[#0F172A]'
          }`}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
