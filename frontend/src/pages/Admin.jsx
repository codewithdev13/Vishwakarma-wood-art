import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import Dashboard from '../components/Dashboard';

const Admin = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!sessionStorage.getItem('adminToken'));

  useEffect(() => {
    document.title = 'Admin | Vishwakarma Wood Art';
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl mb-4 flex justify-start">
        <Link
          to="/"
          className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] bg-white transition-colors inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2E8F0] shadow-xs"
        >
          ← Back to Store
        </Link>
      </div>
      {!isAuthenticated ? (
        <LoginForm setAuth={setIsAuthenticated} />
      ) : (
        <Dashboard setAuth={setIsAuthenticated} />
      )}
    </div>
  );
};

export default Admin;
