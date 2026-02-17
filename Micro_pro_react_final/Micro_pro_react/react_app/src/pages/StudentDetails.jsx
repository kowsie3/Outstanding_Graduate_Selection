// src/pages/StudentDetails.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext.jsx';
import axios from "axios";

const StudentDetails = () => {
  const navigate = useNavigate();
  const { saveStudent } = useStudent();
  const { studentData, updateStudentData } = useStudent();
  
  const [formData, setFormData] = useState({
    registerNo: '',
    fullName: '',
    department: '',
    batch: '',
    gender: '',
    email: '',
    phoneNo: '',
    password: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });

  // Reset form when component mounts or studentData changes
  useEffect(() => {
    if (studentData) {
      setFormData({
        registerNo: studentData.registerNo || '',
        fullName: studentData.fullName || '',
        department: studentData.department || '',
        batch: studentData.batch || '',
        gender: studentData.gender || '',
        email: studentData.email || '',
        phoneNo: studentData.phoneNo || '',
        password: '',
        confirmPassword: ''
      });
    } else {
      setFormData({
        registerNo: '',
        fullName: '',
        department: '',
        batch: '',
        gender: '',
        email: '',
        phoneNo: '',
        password: '',
        confirmPassword: ''
      });
    }
  }, [studentData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGenderSelect = (gender) => {
    setFormData(prev => ({
      ...prev,
      gender
    }));
  };

  const validateForm = () => {
    if (!formData.registerNo.trim()) {
      return 'Register Number is required';
    }
    if (!formData.fullName.trim()) {
      return 'Full Name is required';
    }
    if (!formData.department) {
      return 'Department is required';
    }
    if (!formData.batch.trim()) {
      return 'Batch is required';
    }
    if (!formData.gender) {
      return 'Gender is required';
    }
    if (!formData.email.trim()) {
      return 'Email is required';
    }
    if (!formData.email.match(/^[a-zA-Z0-9._%+-]+@sonatech\.ac\.in$/)) {
      return 'Please use a valid sonatech.ac.in email address';
    }
    if (!formData.phoneNo.trim()) {
      return 'Phone Number is required';
    }
    // If registering (no existing student in context), require password
    if (!studentData) {
      if (!formData.password || formData.password.length < 6) {
        return 'Password is required and must be at least 6 characters';
      }
      if (formData.password !== formData.confirmPassword) {
        return 'Passwords do not match';
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  
  const validationError = validateForm();
  if (validationError) {
    setStatusMessage({ text: validationError, type: 'error' });
    return;
  }

  setLoading(true);
  setStatusMessage({ text: '', type: '' });

  try {
    // Prepare payload
    const payload = { ...formData };
    delete payload.confirmPassword;
    // Normalize registerNo
    if (payload.registerNo) payload.registerNo = payload.registerNo.trim();
    // If updating existing student and password is empty, remove it from payload
    if (studentData && !payload.password) delete payload.password;

    let response;
    if (studentData && studentData._id) {
      response = await axios.put(
        `http://localhost:5000/api/students/${studentData._id}`,
        payload
      );
    } else {
      response = await axios.post(
        "http://localhost:5000/api/students",
        payload
      );
    }

    if (response.status === 201 || response.status === 200) {
      setStatusMessage({
        text: 'Student details saved successfully! Redirecting...',
        type: 'success'
      });

      setTimeout(() => {
        // backend returns { student } on both create and update
        const savedStudent = response.data.student || response.data;
        console.log('Saved student:', savedStudent);
        // store the actual student object in context so Dashboard can read registerNo
        if (savedStudent) saveStudent(savedStudent);
        navigate('/activities');
      }, 1500);
    } else {
      setStatusMessage({ 
        text: 'Unexpected response from server.', 
        type: 'error' 
      });
    }
  } catch (error) {
    console.error('Submit error:', error);
    const errorMsg = error.response?.data?.message || error.message || 'Error saving student details. Please try again.';
    setStatusMessage({ 
      text: errorMsg, 
      type: 'error' 
    });
  } finally {
    setLoading(false);
  }
};

  const clearForm = () => {
    setFormData({
      registerNo: '',
      fullName: '',
      department: '',
      batch: '',
      gender: '',
      email: '',
      phoneNo: ''
    });
    setStatusMessage({ text: '', type: '' });
  };


  return (
    <div className="page-content">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10">
            <div className="card">
              <div className="card-header">
                <h3><i className="fas fa-user-graduate me-2"></i>
                  {studentData ? 'Update Student Details' : 'Student Registration'}
                </h3>
                <p className="mb-0 mt-2 small opacity-75">
                  {studentData 
                    ? 'Update your details below. Changes will be saved immediately.'
                    : 'Fill in your details to start uploading certificates and track your progress'
                  }
                </p>
              </div>
              <div className="card-body">
                {!studentData ? (
                  <div className="row mb-4">
                    <div className="col-12">
                      <div className="alert alert-info">
                        <i className="fas fa-info-circle me-2"></i>
                        <strong>Welcome!</strong> Please fill in all your details accurately to begin your honors journey.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="row mb-4">
                    <div className="col-12">
                      <div className="alert alert-warning">
                        <i className="fas fa-exclamation-triangle me-2"></i>
                        <strong>Updating Details:</strong> You can modify your information below. Changes will update your profile.
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label htmlFor="registerNo" className="form-label">
                        <i className="fas fa-id-card me-1"></i>Register Number *
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        id="registerNo" 
                        name="registerNo"
                        value={formData.registerNo}
                        onChange={handleInputChange}
                        placeholder="Enter your register number"
                        required 
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="fullName" className="form-label">
                        <i className="fas fa-user me-1"></i>Full Name *
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        id="fullName" 
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter your full name"
                        required 
                      />
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="department" className="form-label">
                        <i className="fas fa-building me-1"></i>Department *
                      </label>
                      <select 
                        className="form-select" 
                        id="department" 
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Department</option>
                        <option value="MCA">MCA</option>
                        <option value="B.Tech CSE">B.Tech CSE</option>
                        <option value="B.Tech IT">B.Tech IT</option>
                        <option value="B.Tech AIDS">B.Tech AIDS</option>
                        <option value="B.E EEE">B.E EEE</option>
                        <option value="B.E ECE">B.E ECE</option>
                      </select>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="batch" className="form-label">
                        <i className="fas fa-calendar-alt me-1"></i>Batch *
                      </label>
                      <input 
                        type="text" 
                        className="form-control" 
                        id="batch" 
                        name="batch"
                        value={formData.batch}
                        onChange={handleInputChange}
                        placeholder="e.g., 2021-2024"
                        required 
                      />
                    </div>
                    
                    <div className="col-12">
                      <label className="form-label">
                        <i className="fas fa-venus-mars me-1"></i>Gender *
                      </label>
                      <div className="gender-options">
                        <div 
                          className={`gender-option ${formData.gender === 'male' ? 'selected' : ''}`}
                          onClick={() => handleGenderSelect('male')}
                        >
                          <input 
                            type="radio" 
                            name="gender" 
                            id="genderMale" 
                            value="male" 
                            checked={formData.gender === 'male'}
                            onChange={() => {}}
                          />
                          <label htmlFor="genderMale" style={{ cursor: 'pointer' }}>
                            <i className="fas fa-mars me-1"></i>Male
                          </label>
                        </div>
                        <div 
                          className={`gender-option ${formData.gender === 'female' ? 'selected' : ''}`}
                          onClick={() => handleGenderSelect('female')}
                        >
                          <input 
                            type="radio" 
                            name="gender" 
                            id="genderFemale" 
                            value="female" 
                            checked={formData.gender === 'female'}
                            onChange={() => {}}
                          />
                          <label htmlFor="genderFemale" style={{ cursor: 'pointer' }}>
                            <i className="fas fa-venus me-1"></i>Female
                          </label>
                        </div>
                        <div 
                          className={`gender-option ${formData.gender === 'other' ? 'selected' : ''}`}
                          onClick={() => handleGenderSelect('other')}
                        >
                          <input 
                            type="radio" 
                            name="gender" 
                            id="genderOther" 
                            value="other" 
                            checked={formData.gender === 'other'}
                            onChange={() => {}}
                          />
                          <label htmlFor="genderOther" style={{ cursor: 'pointer' }}>
                            <i className="fas fa-transgender me-1"></i>Other
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="email" className="form-label">
                        <i className="fas fa-envelope me-1"></i>College Email *
                      </label>
                      <input 
                        type="email" 
                        className="form-control" 
                        id="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="yourname@sonatech.ac.in"
                        pattern="^[a-zA-Z0-9._%+-]+@sonatech\.ac\.in$"
                        required 
                      />
                      <div className="form-text text-muted">
                        <i className="fas fa-info-circle me-1"></i>
                        Use your official college email ID (must end with @sonatech.ac.in)
                      </div>
                    </div>
                    
                    <div className="col-md-6">
                      <label htmlFor="phoneNo" className="form-label">
                        <i className="fas fa-phone me-1"></i>Phone Number *
                      </label>
                      <input 
                        type="tel" 
                        className="form-control" 
                        id="phoneNo" 
                        name="phoneNo"
                        value={formData.phoneNo}
                        onChange={handleInputChange}
                        placeholder="Enter your phone number"
                        required 
                      />
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="password" className="form-label">
                        <i className="fas fa-lock me-1"></i>Password {studentData ? '(leave blank to keep current)' : '*'}
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder={studentData ? 'Leave blank to keep existing password' : 'Create a password (min 6 chars)'}
                        aria-describedby="passwordHelp"
                        {...(!studentData ? { required: true } : {})}
                      />
                      <div id="passwordHelp" className="form-text text-muted">
                        Use at least 6 characters. Keep it secure.
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label htmlFor="confirmPassword" className="form-label">
                        <i className="fas fa-lock me-1"></i>Confirm Password
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Confirm your password"
                        {...(!studentData ? { required: true } : {})}
                      />
                    </div>
                  </div>
                  
                  <div className="d-flex justify-content-center gap-3 mt-5 flex-wrap">
                    <button 
                      type="submit" 
                      className="btn btn-primary px-5 py-2"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          {studentData ? 'Updating...' : 'Saving...'}
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save me-2"></i>
                          {studentData ? 'Update Details' : 'Save & Continue'}
                        </>
                      )}
                    </button>
                    
                    <button 
                      type="button" 
                      className="btn btn-outline-warning px-5 py-2"
                      onClick={clearForm}
                      disabled={loading}
                    >
                      <i className="fas fa-eraser me-2"></i>Clear Form
                    </button>
                    
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary px-5 py-2"
                      onClick={() => navigate('/')}
                      disabled={loading}
                    >
                      <i className="fas fa-arrow-left me-2"></i>Back to Home
                    </button>
                  </div>
                </form>

                {statusMessage.text && (
                  <div className={`alert ${statusMessage.type === 'success' ? 'alert-success' : statusMessage.type === 'error' ? 'alert-danger' : 'alert-info'} mt-4`}>
                    <i className={`fas ${
                      statusMessage.type === 'success' ? 'fa-check-circle' : 
                      statusMessage.type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'
                    } me-2`}></i>
                    {statusMessage.text}
                  </div>
                )}

                {/* Show quick navigation if student already has data */}
                {studentData && (
                  <div className="row mt-4">
                    <div className="col-12">
                      <div className="card border-success">
                        <div className="card-body text-center">
                          <h5 className="text-success mb-3">
                            <i className="fas fa-rocket me-2"></i>
                            Quick Navigation
                          </h5>
                          <p className="text-muted mb-3">
                            Your details are saved. You can proceed directly to other sections.
                          </p>
                          <div className="d-flex justify-content-center gap-2 flex-wrap">
                            <button 
                              className="btn btn-success"
                              onClick={() => navigate('/activities')}
                            >
                              <i className="fas fa-upload me-2"></i>
                              Upload Certificates
                            </button>
                            <button 
                              className="btn btn-outline-primary"
                              onClick={() => navigate('/dashboard')}
                            >
                              <i className="fas fa-chart-bar me-2"></i>
                              View Dashboard
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetails;