import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedTypes = [] }) {
  const { isAuthenticated, auth, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedTypes.length > 0 && !allowedTypes.includes(auth.userType)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
