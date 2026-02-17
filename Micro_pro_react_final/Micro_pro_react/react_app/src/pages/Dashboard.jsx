// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext.jsx';

const Dashboard = () => {
  const navigate = useNavigate();
  const { studentData, certificates, adminLoggedIn } = useStudent();
  const [dashboardData, setDashboardData] = useState({
    totalScore: 0,
    approvedCount: 0,
    pendingCount: 0,
    rejectedCount: 0,
    categoryScores: {
      curricular: 0,
      cocurricular: 0,
      extracurricular: 0
    }
  });
  const [topStudents, setTopStudents] = useState([]);
  const [rankingSort, setRankingSort] = useState('marks_desc');
  const [rankingDepartment, setRankingDepartment] = useState('');
  const [rankingBatch, setRankingBatch] = useState('');
  const [rankingBatchRange, setRankingBatchRange] = useState('');
  const [batches, setBatches] = useState([]);
  const [rankingSearch, setRankingSearch] = useState('');

  // Filter certificates to show only current student's certificates
  const currentStudentCertificates = certificates.filter(
    cert => cert.studentId === studentData?.registerNo
  );

  // Calculate dashboard data from current student's certificates only
  useEffect(() => {
    if (currentStudentCertificates.length > 0) {
      const approvedCerts = currentStudentCertificates.filter(cert => cert.status === 'approved');
      const pendingCerts = currentStudentCertificates.filter(cert => cert.status === 'pending');
      const rejectedCerts = currentStudentCertificates.filter(cert => cert.status === 'rejected');
      
      const totalScore = approvedCerts.reduce((sum, cert) => sum + (cert.adminMarks || 0), 0);
      
      const curricularScore = approvedCerts
        .filter(cert => cert.category === 'curricular')
        .reduce((sum, cert) => sum + (cert.adminMarks || 0), 0);
      
      const cocurricularScore = approvedCerts
        .filter(cert => cert.category === 'co-curricular' || cert.category === 'coCurricular')
        .reduce((sum, cert) => sum + (cert.adminMarks || 0), 0);
      
      const extracurricularScore = approvedCerts
        .filter(cert => cert.category === 'extra-curricular' || cert.category === 'extraCurricular')
        .reduce((sum, cert) => sum + (cert.adminMarks || 0), 0);

      setDashboardData({
        totalScore,
        approvedCount: approvedCerts.length,
        pendingCount: pendingCerts.length,
        rejectedCount: rejectedCerts.length,
        categoryScores: {
          curricular: curricularScore,
          cocurricular: cocurricularScore,
          extracurricular: extracurricularScore
        }
      });
    } else {
      // Reset if no certificates
      setDashboardData({
        totalScore: 0,
        approvedCount: 0,
        pendingCount: 0,
        rejectedCount: 0,
        categoryScores: {
          curricular: 0,
          cocurricular: 0,
          extracurricular: 0
        }
      });
    }
  }, [currentStudentCertificates]);

  // Redirect if no student data
  useEffect(() => {
    if (!studentData && !adminLoggedIn) {
      const timer = setTimeout(() => {
        navigate('/student-details');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [studentData, adminLoggedIn, navigate]);

  // Load rankings when admin is logged in or sort changes
  const loadRankings = async () => {
    if (!adminLoggedIn) return;
    try {
      const params = { sort: rankingSort };
  const dept = (rankingDepartment || '').toString().trim();
  const batch = (rankingBatch || '').toString().trim();
  const batchRange = (rankingBatchRange || '').toString().trim();
  if (dept) params.department = dept;
  if (batchRange) params.batchRange = batchRange;
  else if (batch) params.batch = batch;
      const res = await axios.get('http://localhost:5000/api/certificates/rankings', { params });
      setTopStudents(res.data || []);
    } catch (err) {
      console.error('Failed to load rankings:', err);
    }
  };

  useEffect(() => {
    // Load available batches for admin dropdown
    const loadBatches = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/students/batches');
        setBatches(res.data || []);
      } catch (err) {
        console.error('Failed to load batches:', err);
      }
    };
    if (adminLoggedIn) loadBatches();

    // Auto-load when admin becomes active or sort/filters change
    loadRankings();
  }, [adminLoggedIn, rankingSort, rankingDepartment, rankingBatch]);

  // Derived: numeric year-like batches (e.g., '2021')
  const numericBatches = (batches || []).map(b => String(b).trim()).filter(b => /^[0-9]{4}$/.test(b));

  // Admin View
  if (adminLoggedIn) {
    return (
      <div className="page-content">
        <div className="container">
          <div className="row mb-4">
            <div className="col-12">
              <h2><i className="fas fa-tachometer-alt me-2"></i>Admin Dashboard</h2>
              <p className="text-muted">Manage and view all student records</p>
            </div>
          </div>

          {/* Top Students */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="card mb-4">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h5 className="mb-0"><i className="fas fa-star me-2"></i>Top Students</h5>
                  <div className="d-flex gap-2" style={{width: '420px'}}>
                    <select className="form-select form-select-sm" value={rankingDepartment} onChange={(e) => setRankingDepartment(e.target.value)}>
                      <option value="">All Departments</option>
                      <option value="MCA">MCA</option>
                      <option value="B.Tech CSE">B.Tech CSE</option>
                      <option value="B.Tech IT">B.Tech IT</option>
                      <option value="B.Tech AIDS">B.Tech AIDS</option>
                      <option value="B.E EEE">B.E EEE</option>
                      <option value="B.E ECE">B.E ECE</option>
                    </select>

                    <select className="form-select form-select-sm" value={rankingBatch} onChange={(e) => setRankingBatch(e.target.value)}>
                      <option value="">All Batches</option>
                      {batches && batches.length > 0 ? (
                        batches.map((b) => (
                          <option key={b} value={b}>{b}</option>
                        ))
                      ) : (
                        // fallback static options
                        <>
                          <option value="2020">2020</option>
                          <option value="2021">2021</option>
                          <option value="2022">2022</option>
                          <option value="2023">2023</option>
                          <option value="2024">2024</option>
                          <option value="2025">2025</option>
                        </>
                      )}
                    </select>

                    {/* Show batch-range input only when there are numeric year-like batches */}
                    {numericBatches.length >= 2 && (
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Batch range e.g. 2021-2024"
                        value={rankingBatchRange}
                        onChange={(e) => setRankingBatchRange(e.target.value)}
                        style={{width: '160px'}}
                      />
                    )}

                    <select className="form-select form-select-sm" value={rankingSort} onChange={(e) => setRankingSort(e.target.value)}>
                      <option value="marks_desc">Marks: High → Low</option>
                      <option value="marks_asc">Marks: Low → High</option>
                      <option value="name_asc">Name: A → Z</option>
                      <option value="name_desc">Name: Z → A</option>
                    </select>
                  </div>
                  <div style={{width: '260px'}} className="ms-2 d-flex gap-2 align-items-center">
                    <input className="form-control form-control-sm" placeholder="Search name or register" value={rankingSearch} onChange={(e) => setRankingSearch(e.target.value)} />
                    <button className="btn btn-sm btn-primary" onClick={loadRankings}>Search</button>
                  </div>
                </div>
                <div className="card-body">
                  {topStudents.length === 0 ? (
                    <div className="text-center py-3">No ranking data available</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm table-striped">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Register No</th>
                            <th>Name</th>
                            <th>Department</th>
                            <th>Total Marks</th>
                            <th>Certificates</th>
                          </tr>
                        </thead>
                        <tbody>
                          {topStudents
                            .filter(r => {
                              if (!rankingSearch) return true;
                              const s = rankingSearch.toLowerCase();
                              return (r.student?.fullName || '').toLowerCase().includes(s) || String(r.studentId || '').toLowerCase().includes(s);
                            })
                            .map((row, idx) => (
                            <tr key={row.studentId + '-' + idx}>
                              <td>{idx + 1}</td>
                              <td>{row.student?.registerNo || row.studentId}</td>
                              <td>{row.student?.fullName || row.studentName || 'Unknown'}</td>
                              <td>{row.student?.department || row.department || '-'}</td>
                              <td>{row.totalMarks}</td>
                              <td>{row.certificatesCount}</td>
                              <td>
                                {adminLoggedIn && (
                                  <button className="btn btn-sm btn-outline-primary" onClick={() => navigate(`/admin-review?student=${encodeURIComponent(row.student?.registerNo || row.studentId)}`)}>
                                    View
                                  </button>
                                )}
                              </td>
                              <td>
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => navigate(`/admin-review?student=${encodeURIComponent(row.studentId)}&department=${encodeURIComponent(row.department || '')}`)}
                                >
                                  View Submissions
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Admin Stats */}
          <div className="row mb-4">
            <div className="col-md-3 mb-4">
              <div className="card stat-card">
                <div className="card-body text-center">
                  <i className="fas fa-users fa-2x text-primary mb-3"></i>
                  <div className="stat-number text-primary">{certificates.length}</div>
                  <div className="stat-label">Total Submissions</div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card stat-card">
                <div className="card-body text-center">
                  <i className="fas fa-check-circle fa-2x text-success mb-3"></i>
                  <div className="stat-number text-success">{certificates.filter(c => c.status === 'approved').length}</div>
                  <div className="stat-label">Approved</div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card stat-card">
                <div className="card-body text-center">
                  <i className="fas fa-clock fa-2x text-warning mb-3"></i>
                  <div className="stat-number text-warning">{certificates.filter(c => c.status === 'pending').length}</div>
                  <div className="stat-label">Pending Review</div>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-4">
              <div className="card stat-card">
                <div className="card-body text-center">
                  <i className="fas fa-times-circle fa-2x text-danger mb-3"></i>
                  <div className="stat-number text-danger">{certificates.filter(c => c.status === 'rejected').length}</div>
                  <div className="stat-label">Rejected</div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h4><i className="fas fa-list me-2"></i>All Student Submissions</h4>
                </div>
                <div className="card-body">
                  {certificates.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-hover">
                        <thead>
                          <tr>
                            <th>Student ID</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Activity</th>
                            <th>Status</th>
                            <th>Marks</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {certificates.slice(0, 10).map(cert => (
                            <tr key={cert.id}>
                              <td>{cert.studentId}</td>
                              <td>{cert.studentName}</td>
                              <td>
                                <span className={`badge ${
                                  cert.category === 'curricular' ? 'bg-primary' :
                                  cert.category === 'co-curricular' ? 'bg-warning' : 'bg-success'
                                }`}>
                                  {cert.category}
                                </span>
                              </td>
                              <td>{cert.eventType}</td>
                              <td>
                                <span className={`status-badge ${
                                  cert.status === 'approved' ? 'status-approved' :
                                  cert.status === 'rejected' ? 'status-rejected' : 'status-pending'
                                }`}>
                                  {cert.status}
                                </span>
                              </td>
                              <td>{cert.adminMarks || '-'}</td>
                              <td>{new Date(cert.uploadDate).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                      <h5 className="text-muted">No submissions yet</h5>
                      <p className="text-muted">Students haven't uploaded any certificates yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Student View - Show loading/redirect if no data
  if (!studentData) {
    return (
      <div className="page-content">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6">
              <div className="card">
                <div className="card-body text-center py-5">
                  <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}></div>
                  <h4 className="text-primary">Student Details Required</h4>
                  <p className="text-muted">Please complete your student details first to access the dashboard.</p>
                  <p className="text-muted small mb-3">
                    Redirecting to student details form...
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/student-details')}
                  >
                    <i className="fas fa-user-graduate me-2"></i>
                    Go to Student Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Student View with Data - Show profile, performance summary and reviews (no Top Students)
  return (
    <div className="page-content">
      <div className="container">
        <div className="row mb-4">
          <div className="col-12">
            <h2><i className="fas fa-user-graduate me-2"></i>Student Dashboard</h2>
            <p className="text-muted">Welcome back — this is your student dashboard.</p>
          </div>
        </div>

        {/* Profile Header */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card p-3">
              <div className="d-flex align-items-center">
                <div className="me-3">
                  <i className="fas fa-user-graduate fa-3x text-primary"></i>
                </div>
                <div className="flex-grow-1">
                  <h5 className="mb-1">{studentData.fullName}</h5>
                  <div className="small text-muted">Register Number: {studentData.registerNo}</div>
                  <div className="small text-muted">Department: {studentData.department} • Batch: {studentData.batch}</div>
                </div>
                <div className="text-end">
                  <div className="small text-muted">Email:{studentData.email}</div>
                  <div className="small text-muted">Gender:{studentData.gender}</div>
                  <div><span className="badge bg-success">Active Student</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* My Performance Summary */}
        <div className="row mb-4">
          <div className="col-12">
            <h4 className="mb-2"><i className="fas fa-chart-line me-2"></i>My Performance Summary</h4>
          </div>
        </div>

        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card stat-main-card bg-primary text-white">
              <div className="card-body text-center">
                <i className="fas fa-trophy fa-2x mb-2"></i>
                <div className="stat-number h3">{dashboardData.totalScore}</div>
                <div className="stat-label">Total Honors Score</div>
                <small className="d-block">Based on your approved certificates</small>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card stat-main-card bg-success text-white">
              <div className="card-body text-center">
                <i className="fas fa-check-circle fa-2x mb-2"></i>
                <div className="stat-number h3">{dashboardData.approvedCount}</div>
                <div className="stat-label">Approved Certificates</div>
                <small className="d-block">Your successful submissions</small>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card stat-main-card bg-info text-white">
              <div className="card-body text-center">
                <i className="fas fa-upload fa-2x mb-2"></i>
                <div className="stat-number h3">{currentStudentCertificates.length}</div>
                <div className="stat-label">Total Uploaded</div>
                <small className="d-block">Your certificate submissions</small>
              </div>
            </div>
          </div>
        </div>

        {/* Category Progress */}
        <div className="row mb-4">
          <div className="col-md-4 mb-3">
            <div className="card h-100">
              <div className="card-header bg-primary text-white">Curricular Activities</div>
              <div className="card-body">
                <h6>Max: 130 points</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span>Your Score:</span>
                  <strong>{dashboardData.categoryScores.curricular}</strong>
                </div>
                <div className="progress" style={{height: '12px'}}>
                  <div className="progress-bar bg-primary" style={{width: `${(dashboardData.categoryScores.curricular / 130) * 100}%`}}></div>
                </div>
                <small className="text-muted d-block mt-2">{Math.round((dashboardData.categoryScores.curricular / 130) * 100)}% Complete</small>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card h-100">
              <div className="card-header bg-warning text-dark">Co-Curricular Activities</div>
              <div className="card-body">
                <h6>Max: 15 points</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span>Your Score:</span>
                  <strong>{dashboardData.categoryScores.cocurricular}</strong>
                </div>
                <div className="progress" style={{height: '12px'}}>
                  <div className="progress-bar bg-warning" style={{width: `${(dashboardData.categoryScores.cocurricular / 15) * 100}%`}}></div>
                </div>
                <small className="text-muted d-block mt-2">{Math.round((dashboardData.categoryScores.cocurricular / 15) * 100)}% Complete</small>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div className="card h-100">
              <div className="card-header bg-success text-white">Extra-Curricular Activities</div>
              <div className="card-body">
                <h6>Max: 32 points</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span>Your Score:</span>
                  <strong>{dashboardData.categoryScores.extracurricular}</strong>
                </div>
                <div className="progress" style={{height: '12px'}}>
                  <div className="progress-bar bg-success" style={{width: `${(dashboardData.categoryScores.extracurricular / 32) * 100}%`}}></div>
                </div>
                <small className="text-muted d-block mt-2">{Math.round((dashboardData.categoryScores.extracurricular / 32) * 100)}% Complete</small>
              </div>
            </div>
          </div>
        </div>

        {/* My Certificate Reviews */}
        <div className="row">
          <div className="col-12">
            <div className="card">
              <div className="card-header bg-dark text-white">
                <h4 className="mb-0"><i className="fas fa-star me-2"></i>My Certificate Reviews & Admin Feedback</h4>
              </div>
              <div className="card-body">
                {currentStudentCertificates.length > 0 ? (
                  <div className="certificate-reviews">
                    {currentStudentCertificates.map((cert, index) => (
                      <div key={cert.id} className={`review-item ${index !== currentStudentCertificates.length - 1 ? 'mb-4 pb-4 border-bottom' : ''}`}>
                        <div className="row">
                          <div className="col-md-8">
                            <div className="review-header mb-3">
                              <span className={`category-badge ${cert.category === 'curricular' ? 'bg-primary' : cert.category === 'co-curricular' ? 'bg-warning' : 'bg-success'}`}>{cert.category}</span>
                              <h5 className="d-inline-block ms-2 mb-0">{cert.eventType}</h5>
                            </div>
                            <div className="review-details">
                              <div className="row">
                                <div className="col-sm-6">
                                  <div className="detail-item"><strong>Activity Type:</strong><span>{cert.eventType}</span></div>
                                  <div className="detail-item"><strong>Upload Date:</strong><span>{new Date(cert.uploadDate).toLocaleDateString()}</span></div>
                                </div>
                                <div className="col-sm-6">
                                  <div className="detail-item"><strong>Status:</strong><span className={`status-badge ${cert.status === 'approved' ? 'status-approved' : cert.status === 'rejected' ? 'status-rejected' : 'status-pending'}`}>{cert.status}</span></div>
                                  <div className="detail-item"><strong>Max Possible Marks:</strong><span>{cert.maxMarks || 'N/A'}</span></div>
                                </div>
                              </div>
                            </div>
                            {cert.adminNotes && (
                              <div className="admin-feedback-section mt-3">
                                <h6 className="text-info"><i className="fas fa-comment-dots me-2"></i>Admin Feedback:</h6>
                                <div className="feedback-content"><p className="mb-0">{cert.adminNotes}</p></div>
                              </div>
                            )}
                          </div>
                          <div className="col-md-4">
                            <div className="review-score text-center">
                              <div className={`score-display ${cert.status === 'approved' ? 'score-approved' : cert.status === 'rejected' ? 'score-rejected' : 'score-pending'}`}>
                                {cert.adminMarks ? (
                                  <>
                                    <div className="score-value">{cert.adminMarks}</div>
                                    <div className="score-label">Marks Awarded</div>
                                    {cert.maxMarks && <div className="score-max">out of {cert.maxMarks}</div>}
                                  </>
                                ) : (
                                  <>
                                    <div className="score-value">-</div>
                                    <div className="score-label">Awaiting Review</div>
                                  </>
                                )}
                              </div>
                              {cert.status === 'rejected' && (
                                <button className="btn btn-outline-danger btn-sm mt-3 w-100"><i className="fas fa-redo me-1"></i>Resubmit Certificate</button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <i className="fas fa-upload fa-3x text-muted mb-3"></i>
                    <h4 className="text-muted">No Certificates Uploaded</h4>
                    <p className="text-muted mb-4">You haven't uploaded any certificates yet. Upload your certificates to receive marks and feedback from the admin.</p>
                    <button className="btn btn-primary btn-lg" onClick={() => navigate('/activities')}><i className="fas fa-upload me-2"></i>Upload Certificates</button>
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

export default Dashboard;