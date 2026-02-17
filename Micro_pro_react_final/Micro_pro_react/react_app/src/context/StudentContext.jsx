import axios from 'axios';
import { createContext, useContext, useState } from 'react';

const StudentContext = createContext();

export const useStudent = () => useContext(StudentContext);

const API_BASE = 'http://localhost:5000/api';

export const StudentProvider = ({ children }) => {
  const [studentData, setStudentData] = useState(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [certificates, setCertificates] = useState([]);

  const loginAdmin = () => {
    setAdminLoggedIn(true);
    loadAllCertificates();
  };

  const logoutAdmin = () => {
    setAdminLoggedIn(false);
    setCertificates([]);
  };

  const saveStudent = (data) => {
    console.log("Saving Student Data:", data);
    setStudentData(data)
    // After saving student, load only that student's certificates so Dashboard shows accurate counts
    if (data && data.registerNo) {
      loadCertificatesForStudent(data.registerNo);
    }
  };

  const loginStudent = async (registerNo, password) => {
    try {
      const res = await axios.post(`${API_BASE}/students/login`, { registerNo, password });
      const { student } = res.data;
      // Save student to context and load their certificates
      saveStudent(student);
      return student;
    } catch (err) {
      console.error('Student login failed:', err);
      throw err;
    }
  };

  const logoutStudent = () => {
    // No token stored for this simple flow
    setStudentData(null);
    setCertificates([]);
  };

  const loadCertificatesForStudent = async (registerNo) => {
    if (!registerNo) return;
    try {
      const response = await axios.get(`${API_BASE}/certificates`);
      const normalized = (response.data || [])
        .map((cert) => {
          const rawCategory = (cert.category || '').toString();
          const lc = rawCategory.toLowerCase();
          let category = rawCategory;
          if (lc.includes('co') && lc.includes('curr')) category = 'co-curricular';
          else if (lc.includes('extra')) category = 'extra-curricular';
          else if (lc.includes('curr')) category = 'curricular';
          const uploadDate = cert.uploadedAt || cert.uploadDate || cert.createdAt || cert.createdAt;
          const id = cert._id || cert.id || String(cert._id || cert.id || '');

          return {
            ...cert,
            _id: cert._id || id,
            id,
            uploadDate,
            adminMarks: cert.adminMarks ?? 0,
            category,
          };
        })
        .filter((c) => String(c.studentId) === String(registerNo));

      setCertificates(normalized);
    } catch (error) {
      console.error('Error loading student certificates:', error);
    }
  };

  const loadAllCertificates = async () => {
    try {
      const response = await axios.get(`${API_BASE}/certificates`);

      // Normalize certificates so frontend has consistent fields:
      // - provide both _id and id
      // - provide uploadDate (backend may use uploadedAt or createdAt)
      // - ensure adminMarks exists (default 0)
      // - normalize category names to the forms used by the UI
      const normalized = (response.data || []).map((cert) => {
        const rawCategory = (cert.category || '').toString();
        const lc = rawCategory.toLowerCase();
        let category = rawCategory;
        if (lc.includes('co') && lc.includes('curr')) category = 'co-curricular';
        else if (lc.includes('extra')) category = 'extra-curricular';
        else if (lc.includes('curr')) category = 'curricular';
        // choose an upload date field if available
        const uploadDate = cert.uploadedAt || cert.uploadDate || cert.createdAt || cert.createdAt;
        const id = cert._id || cert.id || String(cert._id || cert.id || '');

        return {
          ...cert,
          _id: cert._id || id,
          id,
          uploadDate,
          adminMarks: cert.adminMarks ?? 0,
          category,
        };
      });

      setCertificates(normalized);
    } catch (error) {
      console.error('Error loading certificates:', error);
    }
  };

  const updateCertificate = async (_id, updateData) => {
    try {
      const res = await axios.put(`${API_BASE}/certificates/${_id}`, updateData);
      setCertificates(prev =>
        prev.map(cert => (cert._id === _id ? res.data : cert))
      );
      return res.data;
    } catch (err) {
      console.error("Failed to update certificate:", err);
      throw err;
    }
  };

  return (
    <StudentContext.Provider value={{
      adminLoggedIn,
      studentData,
      certificates,
      loginAdmin,
      logoutAdmin,
      saveStudent,
      loginStudent,
      logoutStudent,
      updateCertificate
    }}>
      {children}
    </StudentContext.Provider>
  );
};
