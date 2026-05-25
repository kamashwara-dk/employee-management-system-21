import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    // Redirect to login page if unauthorized
    return <Navigate to="/login" replace />;
  }

  // Render children or fallback to routing Outlet
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
