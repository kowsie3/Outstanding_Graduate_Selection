// pages/AdminReview.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';

const AdminReview = () => {
  const navigate = useNavigate();
  const { certificates, adminLoggedIn, updateCertificate } = useStudent();

  const [filteredCertificates, setFilteredCertificates] = useState([]);
  const [filters, setFilters] = useState({
    department: '',
    category: '',
    status: '',
    studentSearch: ''
  });
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [evaluationForm, setEvaluationForm] = useState({
    marks: '',
    status: 'approved',
    notes: ''
  });

  useEffect(() => {
    if (!adminLoggedIn) {
      navigate('/admin-login');
    }
  }, [adminLoggedIn, navigate]);

  useEffect(() => {
    applyFilters();
  }, [filters, certificates]);


  const applyFilters = () => {
    let filtered = certificates;

    if (filters.department) {
      filtered = filtered.filter(cert => cert.department === filters.department);
    }

    if (filters.category) {
      filtered = filtered.filter(cert => cert.category === filters.category);
    }

    if (filters.status) {
      filtered = filtered.filter(cert => cert.status === filters.status);
    }

    if (filters.studentSearch) {
      const searchTerm = filters.studentSearch.toLowerCase();
      filtered = filtered.filter(cert =>
        cert.studentId.toLowerCase().includes(searchTerm) ||
        cert.studentName.toLowerCase().includes(searchTerm)
      );
    }

    setFilteredCertificates(filtered);
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      department: '',
      category: '',
      status: '',
      studentSearch: ''
    });
  };

  const openEvaluationModal = (certificate) => {
    setCurrentEvaluation(certificate);
    setEvaluationForm({
      marks: certificate.adminMarks || '',
      status: certificate.status || 'approved',
      notes: certificate.adminNotes || ''
    });
  };

  const submitEvaluation = async () => {
    if (!currentEvaluation) return;

    const marks = parseFloat(evaluationForm.marks);
    const maxMarks = getMaxMarks(currentEvaluation);

    if (isNaN(marks) || marks < 0 || marks > maxMarks) {
      alert(`Please enter valid marks between 0 and ${maxMarks}`);
      return;
    }

    try {
      await updateCertificate(currentEvaluation._id, {
        adminMarks: marks,
        status: "approved",
        adminNotes: evaluationForm.notes
      });

      setCurrentEvaluation(null); // Close modal
    } catch (error) {
      alert("Failed to update certificate. Try again.");
    }
  };


  const getMaxMarks = (certificate) => {
    if (certificate.category === 'curricular') {
      if (certificate.section === 'academic-files') return 120;
      if (certificate.section === 'attendance-files') return 10;
    } else if (certificate.category === 'co-curricular' || certificate.category === 'coCurricular') {
      if (certificate.section === 'outside-event-files') return 10;
      if (certificate.section === 'sona-event-files') return 5;
    } else if (certificate.category === 'extra-curricular' || certificate.category === 'extraCurricular') {
      if (certificate.section === 'sports-files') return 10;
      if (certificate.section === 'cultural-files') return 7;
      if (certificate.section === 'service-files') return 15;
    }
    return 10;
  };

  const getCategoryBadge = (category) => {
    const badgeClasses = {
      'curricular': 'category-badge category-curricular',
      'co-curricular': 'category-badge category-cocurricular',
      'coCurricular': 'category-badge category-cocurricular',
      'extra-curricular': 'category-badge category-extracurricular',
      'extraCurricular': 'category-badge category-extracurricular'
    };

    const badgeText = {
      'curricular': 'Curricular',
      'co-curricular': 'Co-Curricular',
      'coCurricular': 'Co-Curricular',
      'extra-curricular': 'Extra-Curricular',
      'extraCurricular': 'Extra-Curricular'
    };

    return (
      <span className={badgeClasses[category] || 'category-badge'}>
        {badgeText[category] || category}
      </span>
    );
  };

  const getStatusClass = (status) => {
    return `status-${status}`;
  };

  if (!adminLoggedIn) {
    return null;
  }

  return (
    <div className="container page-content">
      <div className="row">
        <div className="col-12">
          <h2 className="mb-4"><i className="fas fa-tasks me-2"></i>Student Certificate Review Panel</h2>

          {/* Criteria Guide */}
          <div className="criteria-guide">
            <h5><i className="fas fa-info-circle me-2"></i>Evaluation Criteria Guide</h5>
            <div className="row">
              <div className="col-md-4">
                <strong>Curricular Activities:</strong>
                <ul className="small">
                  <li>Academic Performance: Max 120 marks</li>
                  <li>Attendance: Max 10 marks</li>
                </ul>
              </div>
              <div className="col-md-4">
                <strong>Co-Curricular Activities:</strong>
                <ul className="small">
                  <li>Outside Institutions: Max 10 marks per event</li>
                  <li>Sona College Events: Max 5 marks per event</li>
                </ul>
              </div>
              <div className="col-md-4">
                <strong>Extra-Curricular Activities:</strong>
                <ul className="small">
                  <li>Sports: Level-based marks (3-10)</li>
                  <li>Cultural: Level-based marks (1-7)</li>
                  <li>NSS/NCC/Blood Donation: Level-based marks</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0"><i className="fas fa-filter me-2"></i>Filters</h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-3">
                  <label htmlFor="filterDepartment" className="form-label">Department</label>
                  <select
                    className="form-select"
                    id="filterDepartment"
                    value={filters.department}
                    onChange={(e) => handleFilterChange('department', e.target.value)}
                  >
                    <option value="">All Departments</option>
                    <option value="MCA">MCA</option>
                    <option value="B.Tech CSE">B.Tech CSE</option>
                    <option value="B.Tech IT">B.Tech IT</option>
                    <option value="B.Tech AIDS">B.Tech AIDS</option>
                    <option value="B.E EEE">B.E EEE</option>
                    <option value="B.E ECE">B.E ECE</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label htmlFor="filterCategory" className="form-label">Category</label>
                  <select
                    className="form-select"
                    id="filterCategory"
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                  >
                    <option value="">All Categories</option>
                    <option value="curricular">Curricular</option>
                    <option value="co-curricular">Co-Curricular</option>
                    <option value="extra-curricular">Extra-Curricular</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label htmlFor="filterStatus" className="form-label">Status</label>
                  <select
                    className="form-select"
                    id="filterStatus"
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label htmlFor="filterStudent" className="form-label">Student ID/Name</label>
                  <div className="search-container">
                    <input
                      type="text"
                      className="form-control"
                      id="filterStudent"
                      value={filters.studentSearch}
                      onChange={(e) => handleFilterChange('studentSearch', e.target.value)}
                      placeholder="Enter student ID or name"
                    />
                    <span className="search-icon"><i className="fas fa-search"></i></span>
                  </div>
                </div>
                <div className="col-12 text-end">
                  <button className="btn btn-secondary" onClick={resetFilters}>
                    <i className="fas fa-redo me-1"></i>Reset Filters
                  </button>
                  <button className="btn btn-primary" onClick={applyFilters}>
                    <i className="fas fa-sync me-1"></i>Refresh
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Submissions Table */}
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0"><i className="fas fa-list-alt me-2"></i>Student Submissions</h5>
              <span className="badge bg-info badge-count">
                {filteredCertificates?.length} submissions
              </span>
            </div>
            <div className="card-body">
              {filteredCertificates?.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-inbox fa-3x mb-3 text-muted"></i>
                  <h5 className="text-muted">No submissions found</h5>
                  <p className="text-muted">There are no certificate submissions to review at this time.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-striped table-hover">
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Department</th>
                        <th>Category</th>
                        <th>Activity</th>
                        <th>Certificate</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCertificates?.map(certificate => (
                        <tr key={certificate.id}>
                          <td>{certificate.studentId}</td>
                          <td>{certificate.studentName}</td>
                          <td>{certificate.department || 'Not specified'}</td>
                          <td>{getCategoryBadge(certificate.category)}</td>
                          <td>{certificate.eventType || certificate.section}</td>
                          <td>
                            <a
                              href={certificate.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-sm btn-outline-primary me-1"
                            >
                              View
                            </a>
                            {/* <a
                              href={certificate.fileUrl}
                              download={certificate.fileName}
                              className="btn btn-sm btn-outline-success"
                            >
                              Download
                            </a> */}
                          </td>

                          <td>
                            <span className={getStatusClass(certificate.status)}>
                              {certificate.status}
                            </span>
                          </td>
                          <td>
                            {certificate.status === 'pending' ? (
                              <button
                                className="btn btn-sm btn-success action-btn"
                                onClick={() => openEvaluationModal(certificate)}
                              >
                                <i className="fas fa-check-circle me-1"></i>Evaluate
                              </button>
                            ) : (
                              <button className="btn btn-sm btn-outline-secondary action-btn" disabled>
                                <i className="fas fa-check me-1"></i>Evaluated
                              </button>
                            )}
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

      {/* Evaluation Modal */}
      {currentEvaluation && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Evaluate Certificate</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setCurrentEvaluation(null)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="student-info mb-3">
                  <strong>Student:</strong> <span>{currentEvaluation.studentName}</span><br />
                  <strong>Register No:</strong> <span>{currentEvaluation.studentId}</span><br />
                  <strong>Department:</strong> <span>{currentEvaluation.department || 'Not specified'}</span><br />
                  <strong>Activity:</strong> <span>{currentEvaluation.eventType || currentEvaluation.section}</span><br />
                  <strong>Category:</strong> <span>{currentEvaluation.category}</span>
                </div>

                <div className="mb-3">
                  <label htmlFor="marks" className="form-label">
                    Marks Awarded <span className="max-marks">(Max: {getMaxMarks(currentEvaluation)} marks)</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    id="marks"
                    value={evaluationForm.marks}
                    onChange={(e) => setEvaluationForm(prev => ({ ...prev, marks: e.target.value }))}
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="status" className="form-label">Status</label>
                  <select
                    className="form-select"
                    id="status"
                    value={evaluationForm.status}
                    onChange={(e) => setEvaluationForm(prev => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="notes" className="form-label">Admin Notes</label>
                  <textarea
                    className="form-control"
                    id="notes"
                    rows="3"
                    value={evaluationForm.notes}
                    onChange={(e) => setEvaluationForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Add comments about this submission..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentEvaluation(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={submitEvaluation}
                >
                  Submit Evaluation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReview;