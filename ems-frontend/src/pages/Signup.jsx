import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, UserPlus, ShieldAlert, User, Briefcase, DollarSign } from 'lucide-react';
import API from '../api/axiosConfig';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ROLE_EMPLOYEE',
    department: 'Engineering',
    salary: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'salary' ? (value === '' ? '' : parseFloat(value)) : value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Extra validation
    if (!formData.name || !formData.email || !formData.password || !formData.salary) {
      setError('All fields are required.');
      setLoading(false);
      return;
    }

    if (isNaN(formData.salary) || formData.salary <= 0) {
      setError('Salary must be a positive number.');
      setLoading(false);
      return;
    }

    // Create a new payload object from the form state to ensure exact matches with the backend
    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      department: formData.department,
      salary: Number(formData.salary)
    };

    try {
      await API.post('/api/auth/signup', payload);
      // Redirect to login page with registered flag
      navigate('/login?registered=true');
    } catch (err) {
      console.error(err);
      if (err.response?.data) {
        if (typeof err.response.data === 'string' && err.response.data.startsWith('<')) {
          setError('Invalid signup details. Please check your inputs and ensure all fields are formatted correctly.');
        } else if (typeof err.response.data === 'string') {
          setError(err.response.data);
        } else {
          setError('Registration failed. Check your data.');
        }
      } else {
        setError('Failed to connect to the backend server. Make sure it is running on port 8080.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg animate-slide-up">
        {/* Branding header */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 pulse-glow mb-4">
            <UserPlus className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight text-white font-sans">
            Create Account
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Register a new profile in the Employee Management System
          </p>
        </div>

        {/* Form Container */}
        <div className="mt-8 glass rounded-3xl p-8 shadow-2xl">
          {/* Alerts */}
          {error && (
            <div className="mb-6 flex items-start space-x-2 rounded-xl bg-red-950/50 border border-red-500/30 p-4 text-sm text-red-200 animate-fade-in">
              <ShieldAlert className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSignup}>
            {/* Grid Layout for compact styling */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="name">
                  Full Name
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <User className="h-5 w-5 text-slate-400" />
                  </span>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@company.com"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-11 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Corporate Role */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="role">
                  Corporate Role
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <ShieldAlert className="h-5 w-5 text-slate-400" />
                  </span>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm appearance-none cursor-pointer"
                  >
                    <option value="ROLE_EMPLOYEE">Employee (General)</option>
                    <option value="ROLE_MANAGER">Manager</option>
                    <option value="ROLE_HR">HR Specialist</option>
                    <option value="ROLE_ADMIN">Administrator</option>
                  </select>
                  <span className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                    ▼
                  </span>
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="department">
                  Department
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <Briefcase className="h-5 w-5 text-slate-400" />
                  </span>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-4 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm appearance-none cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Human Resources">Human Resources</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                  </select>
                  <span className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                    ▼
                  </span>
                </div>
              </div>

              {/* Annual Salary */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-1.5" htmlFor="salary">
                  Annual Salary (USD)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                    <DollarSign className="h-5 w-5 text-slate-400" />
                  </span>
                  <input
                    id="salary"
                    name="salary"
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder="85000"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-700/50 py-3 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all font-sans text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="group relative flex w-full justify-center rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 py-3.5 px-4 text-sm font-semibold text-white hover:brightness-110 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-all shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Creating profile...</span>
                  </div>
                ) : (
                  <span className="flex items-center justify-center font-sans font-semibold tracking-wide">
                    Create Profile
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center border-t border-slate-800/80 pt-5">
            <p className="text-sm text-slate-400 font-sans">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300 hover:underline transition-all">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
