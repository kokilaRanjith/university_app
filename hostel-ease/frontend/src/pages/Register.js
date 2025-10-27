import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to login page since registration is disabled
    navigate('/login');
  }, [navigate]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🏠 HostelEase</h1>
          <p>Redirecting to Login...</p>
        </div>
      </div>
    </div>
  );
};

export default Register;