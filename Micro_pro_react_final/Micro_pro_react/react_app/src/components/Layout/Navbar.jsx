// src/components/Layout/Navbar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStudent } from '../../context/StudentContext.jsx';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { adminLoggedIn, logoutAdmin, studentData, logoutStudent } = useStudent();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/');
  };

  const handleStudentLogout = () => {
    logoutStudent();
    navigate('/');
  };

  // Check if student can access activities/dashboard
  const canAccessStudentFeatures = studentData || adminLoggedIn;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark fixed-top">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold fs-4" to="/">
          🎓 Student Portal
        </Link>
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} 
                to="/"
              >
                <i className="fas fa-home me-1"></i>Home
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/student-details' ? 'active' : ''}`} 
                to="/student-details"
              >
                <i className="fas fa-user-graduate me-1"></i>Student Details
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/activities' ? 'active' : ''}`} 
                to={canAccessStudentFeatures ? "/activities" : "/student-details"}
                onClick={(e) => {
                  if (!canAccessStudentFeatures) {
                    e.preventDefault();
                    alert('Please complete your student details first!');
                    navigate('/student-details');
                  }
                }}
              >
                <i className="fas fa-tasks me-1"></i>Activities
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`} 
                to={canAccessStudentFeatures ? "/dashboard" : "/student-details"}
                onClick={(e) => {
                  if (!canAccessStudentFeatures) {
                    e.preventDefault();
                    alert('Please complete your student details first!');
                    navigate('/student-details');
                  }
                }}
              >
                <i className="fas fa-chart-bar me-1"></i>Dashboard
              </Link>
            </li>
            {adminLoggedIn && (
              <>
                <li className="nav-item">
                  <Link 
                    className={`nav-link ${location.pathname === '/admin-review' ? 'active' : ''}`} 
                    to="/admin-review"
                  >
                    <i className="fas fa-clipboard-check me-1"></i>Review Panel
                  </Link>
                </li>
              </>
            )}

            {/* Admin login/logout (separate from student login) */}
            {!adminLoggedIn ? (
              <li className="nav-item">
                <Link 
                  className={`nav-link ${location.pathname === '/admin-login' ? 'active' : ''}`} 
                  to="/admin-login"
                >
                  <i className="fas fa-user-shield me-1"></i>Admin Login
                </Link>
              </li>
            ) : (
              <li className="nav-item">
                <button 
                  className="nav-link btn btn-link" 
                  onClick={handleLogout}
                  style={{ border: 'none', background: 'none' }}
                >
                  <i className="fas fa-sign-out-alt me-1"></i>Admin Logout
                </button>
              </li>
            )}

            {/* Student login/logout */}
            {!studentData ? (
              <li className="nav-item">
                <Link 
                  className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`} 
                  to="/login"
                >
                  <i className="fas fa-sign-in-alt me-1"></i>Student Login
                </Link>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <span className="nav-link disabled">
                    <i className="fas fa-user me-1"></i>{studentData.fullName}
                  </span>
                </li>
                <li className="nav-item">
                  <button 
                    className="nav-link btn btn-link" 
                    onClick={handleStudentLogout}
                    style={{ border: 'none', background: 'none' }}
                  >
                    <i className="fas fa-sign-out-alt me-1"></i>Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;