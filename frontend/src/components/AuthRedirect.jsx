import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import { CheckSquareIcon } from 'lucide-react';

const AuthRedirect = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/auth/login', { replace: true });
      }
    }
  }, [isAuthenticated, loading, navigate]);

  return (
    <div className="loading-screen">
      <div className="loading-screen-content">
        <div className="brand-mark" aria-hidden="true">
          <CheckSquareIcon size={18} />
        </div>
        <h1>TaskPilot</h1>
        <LoadingSpinner size="lg" />
        <p>Loading your workspace</p>
      </div>
    </div>
  );
};

export default AuthRedirect;