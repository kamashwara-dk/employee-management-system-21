import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Briefcase, DollarSign, ShieldAlert, LogOut, 
  Search, Filter, Plus, Edit, Trash2, X, AlertTriangle, 
  User, CheckCircle, RefreshCw, Key
} from 'lucide-react';
import API from '../api/axiosConfig';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Current logged in user info
  const userEmail = localStorage.getItem('email') || '';
  const userRole = localStorage.getItem('role') || 'ROLE_EMPLOYEE';
  const isAdmin = userRole === 'ROLE_ADMIN';
  const isHR = userRole === 'ROLE_HR';
  const isManager = userRole === 'ROLE_MANAGER';
  const canModify = isAdmin || isHR; // Admin and HR can add/edit
  const canDelete = isAdmin; // Only admin can delete
  const isRestricted = userRole === 'ROLE_EMPLOYEE'; // Employees cannot view all

  const navigate = useNavigate();

  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  // Modals visibility states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Modal forms states
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ROLE_EMPLOYEE',
    department: 'Engineering',
    salary: '',
  });

  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    role: 'ROLE_EMPLOYEE',
    department: 'Engineering',
    salary: '',
  });

  useEffect(() => {
    if (!isRestricted) {
      fetchEmployees();
    }
  }, [isRestricted]);

  const fetchEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/api/employees');
      setEmployees(response.data || []);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 403) {
        setError('Access Forbidden: You do not have permissions to view this directory.');
      } else {
        setError('Failed to fetch employee directory from the database.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    navigate('/login');
  };

  // Helper to format salary as currency
  const formatCurrency = (value) => {
    if (value === null || value === undefined) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  // Helper to format role name for display
  const getRoleLabel = (role) => {
    switch (role) {
      case 'ROLE_ADMIN': return 'Administrator';
      case 'ROLE_HR': return 'HR Specialist';
      case 'ROLE_MANAGER': return 'Manager';
      case 'ROLE_EMPLOYEE': return 'Employee';
      default: return role ? role.replace('ROLE_', '') : '';
    }
  };

  // Helper to get role color classes
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'ROLE_ADMIN': return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case 'ROLE_HR': return 'bg-teal-500/10 text-teal-400 border border-teal-500/20';
      case 'ROLE_MANAGER': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'ROLE_EMPLOYEE': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  // --- CRUD Operations ---

  const onAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!addForm.name || !addForm.email || !addForm.password || !addForm.salary) {
      setError('All fields are required.');
      return;
    }

    const payload = {
      ...addForm,
      salary: parseFloat(addForm.salary)
    };

    if (isNaN(payload.salary) || payload.salary <= 0) {
      setError('Salary must be a positive number.');
      return;
    }

    try {
      await API.post('/api/employees', payload);
      setSuccess(`Employee "${payload.name}" added successfully!`);
      setShowAddModal(false);
      // Reset form
      setAddForm({
        name: '',
        email: '',
        password: '',
        role: 'ROLE_EMPLOYEE',
        department: 'Engineering',
        salary: '',
      });
      fetchEmployees();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(typeof err.response.data === 'string' ? err.response.data : 'Failed to add employee.');
      } else {
        setError('Server communication failed.');
      }
    }
  };

  const openEditModal = (emp) => {
    setSelectedEmployee(emp);
    setEditForm({
      name: emp.name,
      email: emp.email,
      role: emp.role,
      department: emp.department || 'Engineering',
      salary: emp.salary || '',
    });
    setShowEditModal(true);
  };

  const onEditSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!editForm.name || !editForm.email || !editForm.salary) {
      setError('Name, email, and salary are required.');
      return;
    }

    const payload = {
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
      department: editForm.department,
      salary: parseFloat(editForm.salary)
    };

    if (isNaN(payload.salary) || payload.salary <= 0) {
      setError('Salary must be a positive number.');
      return;
    }

    try {
      await API.put(`/api/employees/${selectedEmployee.id}`, payload);
      setSuccess(`Employee details updated successfully.`);
      setShowEditModal(false);
      fetchEmployees();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        setError(typeof err.response.data === 'string' ? err.response.data : 'Failed to update employee.');
      } else {
        setError('Server communication failed.');
      }
    }
  };

  const openDeleteConfirm = (emp) => {
    setSelectedEmployee(emp);
    setShowDeleteModal(true);
  };

  const onDeleteConfirm = async () => {
    setError('');
    setSuccess('');
    try {
      await API.delete(`/api/employees/${selectedEmployee.id}`);
      setSuccess(`Employee "${selectedEmployee.name}" deleted successfully.`);
      setShowDeleteModal(false);
      fetchEmployees();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.status === 403) {
        setError('Unauthorized: Only Administrators are allowed to delete records.');
      } else {
        setError('Failed to delete employee.');
      }
      setShowDeleteModal(false);
    }
  };

  // --- Filtering Calculations ---

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      emp.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept = selectedDept === '' || emp.department === selectedDept;
    const matchesRole = selectedRole === '' || emp.role === selectedRole;

    return matchesSearch && matchesDept && matchesRole;
  });

  // Departments list for filter dropdown
  const departments = [...new Set(employees.map(emp => emp.department).filter(Boolean))];

  // --- Analytics Stats Calculations ---

  const totalStaff = employees.length;
  const uniqueDepts = departments.length;
  const avgSalary = totalStaff > 0 
    ? employees.reduce((sum, emp) => sum + (emp.salary || 0), 0) / totalStaff 
    : 0;
  const managementCount = employees.filter(emp => 
    emp.role === 'ROLE_ADMIN' || emp.role === 'ROLE_HR' || emp.role === 'ROLE_MANAGER'
  ).length;

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      {/* Top Navbar */}
      <nav className="glass border-b border-slate-800/80 sticky top-0 z-40 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Logo brand */}
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 pulse-glow">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-sans font-bold text-xl tracking-tight text-white">EMS Portal</span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700/50 text-slate-400">
                v1.0.0
              </span>
            </div>
          </div>

          {/* User profile & logout */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-3 text-right">
              <div>
                <div className="text-sm font-semibold text-slate-100 font-sans">{userEmail}</div>
                <div className="text-xs text-slate-400 font-sans flex items-center justify-end space-x-1.5 mt-0.5">
                  <span className={`h-1.5 w-1.5 rounded-full bg-brand-400`}></span>
                  <span>{getRoleLabel(userRole)}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center justify-center space-x-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:text-white px-4 py-2 text-sm text-slate-300 transition-all font-sans font-medium"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 animate-fade-in">
        {/* Dynamic Alerts */}
        {error && (
          <div className="mb-6 flex items-start justify-between space-x-2 rounded-2xl bg-red-950/40 border border-red-500/25 p-4 text-sm text-red-200 animate-slide-up">
            <div className="flex items-start space-x-2.5">
              <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start justify-between space-x-2 rounded-2xl bg-emerald-950/40 border border-emerald-500/25 p-4 text-sm text-emerald-200 animate-slide-up">
            <div className="flex items-start space-x-2.5">
              <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
            <button onClick={() => setSuccess('')} className="text-emerald-400 hover:text-emerald-200">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* 1. RESTRICTED VIEW FOR EMPLOYEES */}
        {isRestricted ? (
          <div className="mt-8 text-center max-w-3xl mx-auto">
            <div className="glass rounded-3xl p-10 shadow-2xl flex flex-col items-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-900 border border-slate-800 text-brand-400 mb-6 shadow-inner">
                <User className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-extrabold text-white font-sans tracking-tight">
                Employee Profile Dashboard
              </h2>
              <p className="mt-4 text-base text-slate-400 max-w-xl font-sans leading-relaxed">
                Welcome back! Your account session is fully authenticated. However, general corporate directory viewing is restricted to managers, HR, and system administrators.
              </p>
              
              {/* Profile Card */}
              <div className="mt-8 w-full max-w-md bg-slate-900/60 border border-slate-850 rounded-2xl p-6 text-left space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">My Session Details</h3>
                <div className="flex justify-between border-b border-slate-800 pb-3">
                  <span className="text-slate-400 text-sm">Account Email</span>
                  <span className="text-slate-200 font-semibold text-sm">{userEmail}</span>
                </div>
                <div className="flex justify-between border-b border-slate-800 pb-3">
                  <span className="text-slate-400 text-sm">Security Role</span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${getRoleBadgeClass(userRole)}`}>
                    {getRoleLabel(userRole)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">API Scope</span>
                  <span className="text-yellow-400/90 text-sm font-medium">Self-Read Scope Only</span>
                </div>
              </div>

              <div className="mt-8 flex space-x-4">
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 rounded-xl bg-slate-900 border border-slate-800 px-5 py-3 text-sm text-slate-300 hover:text-white hover:bg-slate-850 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out of portal</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* 2. ADMIN/HR/MANAGER DATA DASHBOARD */
          <>
            {/* Page Title & Add Button */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
                  Employee Registry
                </h1>
                <p className="text-sm text-slate-400 mt-1">
                  Manage profiles, update salaries, and control organizational roles.
                </p>
              </div>

              {canModify && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 hover:brightness-110 active:scale-[0.98] px-5 py-3 text-sm font-semibold text-white transition-all shadow-lg shadow-brand-500/20"
                >
                  <Plus className="h-5 w-5" />
                  <span>Add Employee</span>
                </button>
              )}
            </div>

            {/* Analytics Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Card 1: Total Staff */}
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-400">Total Employees</p>
                    <h3 className="text-3xl font-bold text-white mt-2 font-sans">
                      {loading ? '...' : totalStaff}
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                    <Users className="h-6 w-6" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-teal-500/30"></div>
              </div>

              {/* Card 2: Departments */}
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-400">Active Departments</p>
                    <h3 className="text-3xl font-bold text-white mt-2 font-sans">
                      {loading ? '...' : uniqueDepts}
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                    <Briefcase className="h-6 w-6" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500/30"></div>
              </div>

              {/* Card 3: Average Salary */}
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-400">Average Salary</p>
                    <h3 className="text-2xl font-bold text-white mt-2.5 font-sans">
                      {loading ? '...' : formatCurrency(avgSalary)}
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <DollarSign className="h-6 w-6" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/30"></div>
              </div>

              {/* Card 4: Admin/HR Roles */}
              <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-400">Management & HR</p>
                    <h3 className="text-3xl font-bold text-white mt-2 font-sans">
                      {loading ? '...' : managementCount}
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500/30"></div>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="glass-card rounded-2xl p-5 mb-6 flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Search */}
              <div className="relative w-full lg:max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                  <Search className="h-5 w-5 text-slate-500" />
                </span>
                <input
                  type="text"
                  placeholder="Search by employee name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-3 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all font-sans text-sm"
                />
              </div>

              {/* Dropdown filters & refresh */}
              <div className="flex flex-col sm:flex-row w-full lg:w-auto items-center gap-4">
                {/* Department filter */}
                <div className="relative w-full sm:w-48">
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-3 px-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all font-sans text-sm appearance-none cursor-pointer"
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <span className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                    ▼
                  </span>
                </div>

                {/* Role filter */}
                <div className="relative w-full sm:w-48">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-3 px-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all font-sans text-sm appearance-none cursor-pointer"
                  >
                    <option value="">All Roles</option>
                    <option value="ROLE_EMPLOYEE">Employee</option>
                    <option value="ROLE_MANAGER">Manager</option>
                    <option value="ROLE_HR">HR Specialist</option>
                    <option value="ROLE_ADMIN">Administrator</option>
                  </select>
                  <span className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                    ▼
                  </span>
                </div>

                {/* Refresh button */}
                <button
                  onClick={fetchEmployees}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:text-white text-slate-400 transition-all shadow-inner"
                  title="Refresh directory data"
                >
                  <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Data Table */}
            <div className="glass-card rounded-2xl overflow-hidden shadow-2xl">
              {loading && employees.length === 0 ? (
                <div className="py-24 text-center">
                  <svg className="animate-spin h-10 w-10 text-brand-500 mx-auto" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <p className="mt-4 text-sm text-slate-400 font-sans">Retrieving records from servers...</p>
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center">
                  <div className="h-16 w-16 bg-slate-900 border border-slate-800/80 rounded-2xl flex items-center justify-center text-slate-500 mb-4">
                    <Search className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-200">No profiles found</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-sm font-sans">
                    We couldn't find any employees matching your search or filters. Try adjusting your search query.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-sans font-bold text-xs uppercase tracking-wider">
                        <th className="px-6 py-4">ID</th>
                        <th className="px-6 py-4">Employee</th>
                        <th className="px-6 py-4">Security Role</th>
                        <th className="px-6 py-4">Department</th>
                        <th className="px-6 py-4 text-right">Annual Salary</th>
                        {canModify && <th className="px-6 py-4 text-center">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {filteredEmployees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-slate-900/30 transition-colors">
                          {/* ID */}
                          <td className="px-6 py-4 font-mono text-sm text-slate-400 font-bold">
                            #{emp.id}
                          </td>

                          {/* Profile details */}
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              {/* Avatar placeholder with initials */}
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 font-sans font-bold text-sm text-white">
                                {emp.name ? emp.name.charAt(0).toUpperCase() : '?'}
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-white font-sans">{emp.name}</div>
                                <div className="text-xs text-slate-400 font-sans mt-0.5">{emp.email}</div>
                              </div>
                            </div>
                          </td>

                          {/* Role tag */}
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${getRoleBadgeClass(emp.role)}`}>
                              {getRoleLabel(emp.role)}
                            </span>
                          </td>

                          {/* Department */}
                          <td className="px-6 py-4 text-sm font-medium text-slate-300 font-sans">
                            {emp.department || 'N/A'}
                          </td>

                          {/* Salary */}
                          <td className="px-6 py-4 text-sm font-semibold text-slate-200 text-right font-mono">
                            {formatCurrency(emp.salary)}
                          </td>

                          {/* Actions buttons */}
                          {canModify && (
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center space-x-2">
                                <button
                                  onClick={() => openEditModal(emp)}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 hover:bg-amber-500/10 hover:text-amber-400 border border-slate-800 text-slate-400 transition-colors"
                                  title="Edit Employee profile"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                
                                <button
                                  onClick={() => openDeleteConfirm(emp)}
                                  disabled={!canDelete}
                                  className={`flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-400 transition-colors ${
                                    canDelete 
                                      ? 'hover:bg-orange-500/10 hover:text-orange-400 cursor-pointer' 
                                      : 'opacity-40 cursor-not-allowed'
                                  }`}
                                  title={canDelete ? "Delete Employee record" : "Only Admins can delete"}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500 font-sans">
        © 2026 EMS Corporate Registry. Designed for visual excellence. Fully connected to local Spring Boot services.
      </footer>

      {/* --- OVERLAY MODALS --- */}

      {/* 1. ADD EMPLOYEE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg glass rounded-3xl p-6 shadow-2xl relative border border-slate-850 animate-slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white font-sans flex items-center space-x-2">
                <Plus className="h-5 w-5 text-brand-400" />
                <span>Add New Employee</span>
              </h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={onAddSubmit} className="mt-6 space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={addForm.name}
                  onChange={(e) => setAddForm({...addForm, name: e.target.value})}
                  placeholder="Employee's Name"
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                />
              </div>

              {/* Grid 2 Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={addForm.email}
                    onChange={(e) => setAddForm({...addForm, email: e.target.value})}
                    placeholder="email@company.com"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Account Password</label>
                  <input
                    type="password"
                    required
                    value={addForm.password}
                    onChange={(e) => setAddForm({...addForm, password: e.target.value})}
                    placeholder="••••••••"
                    className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                  />
                </div>

                {/* Security Role */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Security Role</label>
                  <div className="relative">
                    <select
                      value={addForm.role}
                      onChange={(e) => setAddForm({...addForm, role: e.target.value})}
                      className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans appearance-none cursor-pointer"
                    >
                      <option value="ROLE_EMPLOYEE">Employee (General)</option>
                      <option value="ROLE_MANAGER">Manager</option>
                      <option value="ROLE_HR">HR Specialist</option>
                      <option value="ROLE_ADMIN">Administrator</option>
                    </select>
                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                      ▼
                    </span>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                  <div className="relative">
                    <select
                      value={addForm.department}
                      onChange={(e) => setAddForm({...addForm, department: e.target.value})}
                      className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans appearance-none cursor-pointer"
                    >
                      <option value="Engineering">Engineering</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                    </select>
                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                      ▼
                    </span>
                  </div>
                </div>
              </div>

              {/* Annual Salary */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Annual Salary (USD)</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={addForm.salary}
                  onChange={(e) => setAddForm({...addForm, salary: e.target.value})}
                  placeholder="e.g. 75000"
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors font-sans"
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 text-sm font-semibold text-white hover:brightness-110 active:scale-[0.98] transition-all font-sans"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT EMPLOYEE MODAL (no password field) */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg glass rounded-3xl p-6 shadow-2xl relative border border-slate-850 animate-slide-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h2 className="text-xl font-bold text-white font-sans flex items-center space-x-2">
                <Edit className="h-5 w-5 text-emerald-400" />
                <span>Edit Employee Profile</span>
              </h2>
              <button 
                onClick={() => setShowEditModal(false)}
                className="text-slate-400 hover:text-slate-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={onEditSubmit} className="mt-6 space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                />
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                />
              </div>

              {/* Role & Dept Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Security Role */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Security Role</label>
                  <div className="relative">
                    <select
                      value={editForm.role}
                      onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                      className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans appearance-none cursor-pointer"
                    >
                      <option value="ROLE_EMPLOYEE">Employee (General)</option>
                      <option value="ROLE_MANAGER">Manager</option>
                      <option value="ROLE_HR">HR Specialist</option>
                      <option value="ROLE_ADMIN">Administrator</option>
                    </select>
                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                      ▼
                    </span>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                  <div className="relative">
                    <select
                      value={editForm.department}
                      onChange={(e) => setEditForm({...editForm, department: e.target.value})}
                      className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans appearance-none cursor-pointer"
                    >
                      <option value="Engineering">Engineering</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                    </select>
                    <span className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500">
                      ▼
                    </span>
                  </div>
                </div>
              </div>

              {/* Annual Salary */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Annual Salary (USD)</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={editForm.salary}
                  onChange={(e) => setEditForm({...editForm, salary: e.target.value})}
                  className="block w-full rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all text-sm font-sans"
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors font-sans"
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 via-emerald-600 to-teal-600 text-sm font-semibold text-white hover:brightness-110 active:scale-[0.98] transition-all font-sans"
                >
                  Update Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md glass rounded-3xl p-6 shadow-2xl relative border border-slate-850 animate-slide-up">
            <div className="flex flex-col items-center text-center">
              {/* Warn Icon */}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-400 mb-4 animate-pulse-subtle">
                <AlertTriangle className="h-8 w-8" />
              </div>
              
              <h3 className="text-xl font-bold text-white font-sans">Delete Employee Record</h3>
              <p className="mt-2 text-sm text-slate-400 font-sans leading-relaxed">
                Are you absolutely sure you want to delete the record for{' '}
                <strong className="text-slate-200">"{selectedEmployee?.name}"</strong>? This will permanently erase their information from the registry database. This action is irreversible.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center w-full justify-center space-x-4 mt-6">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-800 text-sm text-slate-400 hover:text-slate-200 transition-colors font-sans"
                >
                  No, Keep Record
                </button>
                
                <button
                  onClick={onDeleteConfirm}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-sm font-semibold text-white active:scale-[0.98] transition-all font-sans"
                >
                  Yes, Delete Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
