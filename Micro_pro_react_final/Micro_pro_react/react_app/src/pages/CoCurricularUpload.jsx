import React, { useEffect, useState } from 'react';
import { useStudent } from '../context/StudentContext.jsx';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CoCurricularUpload = () => {
  const { studentData } = useStudent();
  const [outsideEventFiles, setOutsideEventFiles] = useState([]);
  const [sonaEventFiles, setSonaEventFiles] = useState([]);
  const [outsideEventType, setOutsideEventType] = useState('');
  const [sonaEventType, setSonaEventType] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const navigate = useNavigate();
  const { saveStudent } = useStudent();

  useEffect(() => {
    console.log("Student Data in CoCurricularUpload:", studentData);
  }, [studentData]);

  const handleFileUpload = (section, files) => {
    const fileArray = Array.from(files);
    
    if (section === 'outside') {
      setOutsideEventFiles(prev => [...prev, ...fileArray]);
    } else {
      setSonaEventFiles(prev => [...prev, ...fileArray]);
    }
  };

  const removeFile = (section, index) => {
    if (section === 'outside') {
      setOutsideEventFiles(prev => prev.filter((_, i) => i !== index));
    } else {
      setSonaEventFiles(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
  if (!studentData) return alert('No student selected!');

    if (outsideEventFiles.length === 0 && sonaEventFiles.length === 0) {
      setUploadStatus({ type: 'error', message: 'Please select at least one file to upload' });
      return;
    }

    try {
      if (outsideEventFiles.length > 0) {
        const outsideEventForm = new FormData();
        outsideEventFiles.forEach(file => outsideEventForm.append('files', file));
  outsideEventForm.append('studentId', studentData.registerNo);
  outsideEventForm.append('studentName', studentData.fullName);
  outsideEventForm.append('department', studentData.department);
        outsideEventForm.append('category', 'co-curricular');
        outsideEventForm.append('status', 'pending');
        outsideEventForm.append('section', 'outside-event-files');
        outsideEventForm.append('eventType', outsideEventType);
        outsideEventForm.append('maxMarks', '10');

        await axios.post('http://localhost:5000/api/upload', outsideEventForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      if (sonaEventFiles.length > 0) {
        const eventForm = new FormData();
        sonaEventFiles.forEach(file => eventForm.append('files', file));
  eventForm.append('studentId', studentData.registerNo);
  eventForm.append('studentName', studentData.fullName);
  eventForm.append('department', studentData.department);
        eventForm.append('category', 'co-curricular');
        eventForm.append('status', 'pending');
        eventForm.append('section', 'sona-event-files');
        eventForm.append('eventType', sonaEventType);
        eventForm.append('maxMarks', '5');

        await axios.post('http://localhost:5000/api/upload', eventForm, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      setUploadStatus({
        type: 'success',
        message: `Successfully uploaded ${outsideEventFiles.length + sonaEventFiles.length} file(s)`
      });

      // Clear files
      setOutsideEventFiles([]);
      setSonaEventFiles([]);

      if (studentData) saveStudent(studentData);
      navigate('/dashboard');
      setOutsideEventType('');
      setSonaEventType('');

    } catch (error) {
      console.error('Upload error:', error);
      alert(error.response?.data?.message || 'Error uploading files. Please try again.');
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3><i className="fas fa-trophy"></i> Co-Curricular Activities</h3>
      </div>
      <div className="card-body">
        <p className="max-marks">Maximum Marks: 15</p>

        <div className="section">
          <span className="section-title">Outside Institution Event</span>
          <select 
            value={outsideEventType}
            onChange={(e) => setOutsideEventType(e.target.value)}
            className="form-select"
          >
            <option value="" disabled>Select Event Type</option>
            <option value="PPT">PPT</option>
            <option value="Debugging">Debugging</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Project Presentation">Project Presentation</option>
            <option value="Technical Quiz">Technical Quiz</option>
          </select>
          <div className="file-input-container">
            <input 
              type="file" 
              className="file-upload" 
              accept=".pdf,.jpg,.jpeg,.png" 
              multiple
              onChange={(e) => handleFileUpload('outside', e.target.files)}
            />
          </div>
          <div className="file-list">
            {outsideEventFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('outside', index)}>
                  <i className="fas fa-times"></i>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="section">
          <span className="section-title">Sona College Event</span>
          <select 
            value={sonaEventType}
            onChange={(e) => setSonaEventType(e.target.value)}
            className="form-select"
          >
            <option value="" disabled>Select Event Type</option>
            <option value="Paper Presentation">Paper Presentation</option>
            <option value="Technical Quiz">Technical Quiz</option>
            <option value="Coding Contest">Coding Contest</option>
            <option value="Workshop">Workshop</option>
          </select>
          <div className="file-input-container">
            <input 
              type="file" 
              className="file-upload" 
              accept=".pdf,.jpg,.jpeg,.png" 
              multiple
              onChange={(e) => handleFileUpload('sona', e.target.files)}
            />
          </div>
          <div className="file-list">
            {sonaEventFiles.map((file, index) => (
              <div key={index} className="file-item">
                <span>{file.name}</span>
                <span className="remove-file" onClick={() => removeFile('sona', index)}>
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
          <i className="fas fa-upload"></i> Submit Co-Curricular Certificates
        </button>
      </div>
    </div>
  );
};

export default CoCurricularUpload;