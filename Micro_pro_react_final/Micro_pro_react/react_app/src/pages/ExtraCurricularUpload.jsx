// src/pages/ExtraCurricularUpload.jsx
import React, { useEffect, useState } from 'react';
import { useStudent } from '../context/StudentContext.jsx';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ExtraCurricularUpload = () => {
  const { studentData } = useStudent();
  const [sportsFiles, setSportsFiles] = useState([]);
  const [culturalFiles, setCulturalFiles] = useState([]);
  const [serviceFiles, setServiceFiles] = useState([]);
  const [sportsLevel, setSportsLevel] = useState('');
  const [culturalType, setCulturalType] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const navigate = useNavigate();
  const { saveStudent } = useStudent();

  useEffect(() => {
    console.log("Student Data in ExtraCurricularUpload:", studentData);
  }, [studentData]);
  
  const handleFileUpload = (section, files) => {
    const fileArray = Array.from(files);
    
    if (section === 'sports') {
      setSportsFiles(prev => [...prev, ...fileArray]);
    } else if (section === 'cultural') {
      setCulturalFiles(prev => [...prev, ...fileArray]);
    } else {
      setServiceFiles(prev => [...prev, ...fileArray]);
    }
  };

  const removeFile = (section, index) => {
    if (section === 'sports') {
      setSportsFiles(prev => prev.filter((_, i) => i !== index));
    } else if (section === 'cultural') {
      setCulturalFiles(prev => prev.filter((_, i) => i !== index));
    } else {
      setServiceFiles(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
   if (!studentData) return alert('No student selected!');

    if (sportsFiles.length === 0 && culturalFiles.length === 0 && serviceFiles.length === 0) {
      setUploadStatus({ type: 'error', message: 'Please select at least one file to upload' });
      return;
    }

    try {
      if (sportsFiles.length > 0) {
        const sportsForm = new FormData();
        sportsFiles.forEach(file => sportsForm.append('files', file));
  sportsForm.append('studentId', studentData.registerNo);
  sportsForm.append('studentName', studentData.fullName);
  sportsForm.append('department', studentData.department);
        sportsForm.append('category', 'extra-curricular');
        sportsForm.append('status', 'pending');
        sportsForm.append('section', 'sports-files');
        sportsForm.append('eventType', sportsLevel);
        sportsForm.append('maxMarks', '10');

        await axios.post('http://localhost:5000/api/upload', sportsForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (culturalFiles.length > 0) {
        const culturalForm = new FormData();
        culturalFiles.forEach(file => culturalForm.append('files', file));
  culturalForm.append('studentId', studentData.registerNo);
  culturalForm.append('studentName', studentData.fullName);
  culturalForm.append('department', studentData.department);
        culturalForm.append('category', 'co-curricular');
        culturalForm.append('status', 'pending');
        culturalForm.append('section', 'cultural-files');
        culturalForm.append('eventType', culturalType);
        culturalForm.append('maxMarks', '7');

        await axios.post('http://localhost:5000/api/upload', culturalForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (serviceFiles.length > 0) {
        const serviceForm = new FormData();
        serviceFiles.forEach(file => serviceForm.append('files', file));
  serviceForm.append('studentId', studentData.registerNo);
  serviceForm.append('studentName', studentData.fullName);
  serviceForm.append('department', studentData.department);
        serviceForm.append('category', 'co-curricular');
        serviceForm.append('status', 'pending');
        serviceForm.append('section', 'service-files');
        serviceForm.append('eventType', serviceType);
        serviceForm.append('maxMarks', '7');

        await axios.post('http://localhost:5000/api/upload', serviceForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${sportsFiles.length + culturalFiles.length + serviceFiles.length} file(s)`
      });

      // Clear files
      setSportsFiles([]);
      setCulturalFiles([]);
      setServiceFiles([]);
      setSportsLevel('');
      setCulturalType('');
      setServiceType('');

      if (studentData) saveStudent(studentData);
      navigate('/dashboard');

    } catch (error) {
      console.error('Upload error:', error);
      alert(error.response?.data?.message || 'Error uploading files. Please try again.');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><i className="fas fa-music"></i> Extra-Curricular Activities</h3>
      </div>
      <div className="card-body">
        <p className="max-marks">Maximum Marks: 32</p>

        <div className="section">
          <span className="section-title">Sports</span>
          <select 
            value={sportsLevel}
            onChange={(e) => setSportsLevel(e.target.value)}
            className="form-select"
          >
            <option value="" disabled>Select Level</option>
            <option value="National Level">National Level</option>
            <option value="University">University</option>
            <option value="Zonal">Zonal</option>
            <option value="College">College</option>
          </select>
          <div className="file-input-container">
            <input 
              type="file" 
              className="file-upload" 
              accept=".pdf,.jpg,.jpeg,.png" 
              multiple
              onChange={(e) => handleFileUpload('sports', e.target.files)}
            />
          </div>
          <div className="file-list">
            {sportsFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('sports', index)}>
                  <i className="fas fa-times"></i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <span className="section-title">Cultural</span>
          <select 
            value={culturalType}
            onChange={(e) => setCulturalType(e.target.value)}
            className="form-select"
          >
            <option value="" disabled>Select Type</option>
            <option value="Music">Music</option>
            <option value="Dance">Dance</option>
            <option value="Drama">Drama</option>
          </select>
          <div className="file-input-container">
            <input 
              type="file" 
              className="file-upload" 
              accept=".pdf,.jpg,.jpeg,.png" 
              multiple
              onChange={(e) => handleFileUpload('cultural', e.target.files)}
            />
          </div>
          <div className="file-list">
            {culturalFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('cultural', index)}>
                  <i className="fas fa-times"></i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <span className="section-title">NCC / NSS / YRC / RRC / NSO / Blood Donation / Office Bearer</span>
          <select 
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="form-select"
          >
            <option value="" disabled>Select Type</option>
            <option value="NCC">NCC</option>
            <option value="NSS">NSS</option>
            <option value="YRC">YRC</option>
            <option value="RRC">RRC</option>
            <option value="NSO">NSO</option>
            <option value="Blood Donation">Blood Donation</option>
            <option value="Office Bearer">Office Bearer</option>
          </select>
          <div className="file-input-container">
            <input 
              type="file" 
              className="file-upload" 
              accept=".pdf,.jpg,.jpeg,.png" 
              multiple
              onChange={(e) => handleFileUpload('service', e.target.files)}
            />
          </div>
          <div className="file-list">
            {serviceFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('service', index)}>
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
          <i className="fas fa-upload"></i> Submit Extra-Curricular Certificates
        </button>
      </div>
    </div>
  );
};

export default ExtraCurricularUpload;