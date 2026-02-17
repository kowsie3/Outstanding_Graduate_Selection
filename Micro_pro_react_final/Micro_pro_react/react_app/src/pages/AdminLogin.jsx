// pages/AdminLogin.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';

const AdminLogin = () => {
  const navigate = useNavigate();
  const { loginAdmin, adminLoggedIn } = useStudent();
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (adminLoggedIn) {
      navigate('/admin-review');
    }
  }, [adminLoggedIn, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simple authentication
    if (formData.username === 'admin' && formData.password === 'admin123') {
      loginAdmin();
      setNotification({ message: 'Login successful! Redirecting to review panel...', type: 'success' });
      
      setTimeout(() => {
        navigate('/admin-review');
      }, 1500);
    } else {
      setNotification({ message: 'Invalid username or password! Please try again.', type: 'error' });
    }
  };

  return (
    <div className="login-container">
      <div className="card">
        <div className="card-header">
          <h3><i className="fas fa-lock"></i> Admin Login</h3>
        </div>
        <div className="card-body">
          <div className="text-center">
            <div className="admin-icon">
              <i className="fas fa-user-shield"></i>
            </div>
          </div>
          
          <div className="login-instructions">
            <h5><i className="fas fa-info-circle"></i> Login Instructions</h5>
            <p className="mb-0">Use your admin credentials to access the review panel. Contact system administrator if you've forgotten your login details.</p>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="username" className="form-label">Username</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-user"></i></span>
                <input 
                  type="text" 
                  className="form-control" 
                  id="username" 
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="Enter admin username" 
                  required 
                />
              </div>
            </div>
            
            <div className="mb-4">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-key"></i></span>
                <input 
                  type="password" 
                  className="form-control" 
                  id="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password" 
                  required 
                />
              </div>
            </div>
            
            <div className="d-grid gap-2 mb-3">
              <button type="submit" className="btn btn-primary btn-lg">
                <i className="fas fa-sign-in-alt"></i> Login
              </button>
            </div>
            
            <div className="d-grid">
              <button 
                type="button" 
                className="btn btn-outline-secondary"
                onClick={() => navigate('/')}
              >
                <i className="fas fa-home"></i> Back to Home
              </button>
            </div>
          </form>

          {notification && (
            <div className={`alert alert-${notification.type === 'success' ? 'success' : 'danger'} alert-dismissible fade show mt-3`}>
              <i className={`fas fa-${notification.type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2`}></i>
              {notification.message}
              <button type="button" className="btn-close" onClick={() => setNotification(null)}></button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;