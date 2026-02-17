import React, { useEffect, useState } from 'react';
import { useStudent } from '../context/StudentContext.jsx';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const CurricularUpload = () => {
  const location = useLocation();
  const { studentData } = useStudent();
  // Use studentData from context directly; local student state not needed
  // const { studentData, addCertificate } = useStudent();
  const [academicFiles, setAcademicFiles] = useState([]);
  const [attendanceFiles, setAttendanceFiles] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const navigate = useNavigate();
  const { saveStudent } = useStudent();

  useEffect(() => {
    console.log("Student Data in CurricularUpload:", studentData);
  }, [studentData]);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!studentData?.registerNo) return;

      try {
        const response = await axios.get(
          `http://localhost:5000/api/upload/files/${studentData.registerNo}`
        );
        setUploadedFiles(response.data); // will be [] if no files
      } catch (error) {
        console.error("Error fetching certificates:", error);
        setUploadedFiles([]);
      }
    };

    fetchCertificates();
  }, [studentData]);



  const handleFileUpload = (section, files) => {
    const fileArray = Array.from(files);

    if (section === 'academic') {
      setAcademicFiles(prev => [...prev, ...fileArray]);
    } else {
      setAttendanceFiles(prev => [...prev, ...fileArray]);
    }
  };

  const removeFile = (section, index) => {
    if (section === 'academic') {
      setAcademicFiles(prev => prev.filter((_, i) => i !== index));
    } else {
      setAttendanceFiles(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
  if (!studentData) return alert('No student selected!');

    if (academicFiles.length === 0 && attendanceFiles.length === 0) {
      setUploadStatus({ type: 'error', message: 'Please select at least one file to upload' });
      return;
    }

    try {
      if (academicFiles.length > 0) {
        const academicForm = new FormData();
        academicFiles.forEach(file => academicForm.append('files', file));
  academicForm.append('studentId', studentData.registerNo);
  academicForm.append('studentName', studentData.fullName);
  academicForm.append('department', studentData.department);
        academicForm.append('category', 'curricular');
        academicForm.append('status', 'pending');
        academicForm.append('section', 'academic');
        academicForm.append('eventType', 'Academic Performance');
        academicForm.append('maxMarks', '120');

        await axios.post('http://localhost:5000/api/upload', academicForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (attendanceFiles.length > 0) {
        const attendanceForm = new FormData();
        attendanceFiles.forEach(file => attendanceForm.append('files', file));
  attendanceForm.append('studentId', studentData.registerNo);
  attendanceForm.append('studentName', studentData.fullName);
  attendanceForm.append('department', studentData.department);
        attendanceForm.append('category', 'curricular');
        attendanceForm.append('status', 'pending');
        attendanceForm.append('section', 'attendance');
        attendanceForm.append('eventType', 'Attendance');
        attendanceForm.append('maxMarks', '10');

        await axios.post('http://localhost:5000/api/upload', attendanceForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${academicFiles.length + attendanceFiles.length} file(s)`
      });

      // Clear files
      setAcademicFiles([]);
      setAttendanceFiles([]);

      // Refresh student's certificates and redirect to dashboard
      if (studentData) {
        saveStudent(studentData);
      }
      navigate('/dashboard');

    } catch (error) {
      console.error('Upload error:', error);
      alert(error.response?.data?.message || 'Error uploading files. Please try again.');
    }
  };



  return (
    <div className="card">
      <div className="card-header">
        <h3><i className="fas fa-book"></i> Curricular Activities</h3>
      </div>
      <div className="card-body">
        <p className="max-marks">Maximum Marks: 130</p>

        <div className="section">
          <span className="section-title">Overall Academic Performance (Marksheets)</span>
          <div className="file-input-container">
            <input
              type="file"
              className="file-upload"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              onChange={(e) => handleFileUpload('academic', e.target.files)}
            />
          </div>
          <div className="file-list">
            {academicFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('academic', index)}>
                  <i className="fas fa-times"></i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <span className="section-title">Attendance Proof</span>
          <div className="file-input-container">
            <input
              type="file"
              className="file-upload"
              accept=".pdf,.jpg,.jpeg,.png"
              multiple
              onChange={(e) => handleFileUpload('attendance', e.target.files)}
            />
          </div>
          <div className="file-list">
            {attendanceFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('attendance', index)}>
                  <i className="fas fa-times"></i>
                </span>
              </div>
            ))}
          </div>
        </div>

        {uploadStatus && (
          <div className={`upload-status ${uploadStatus.type}`}>
            {uploadStatus.message}
          </div>
        )}

        <button className="submit-btn" onClick={handleSubmit}>
          <i className="fas fa-upload"></i> Submit Curricular Certificates
        </button>
      </div>
    </div>
  );
};

export default CurricularUpload;