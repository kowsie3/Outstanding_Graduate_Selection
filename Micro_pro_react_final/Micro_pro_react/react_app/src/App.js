// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import Home from './pages/Home.jsx';
import StudentDetails from './pages/StudentDetails.jsx';
import Activities from './pages/Activities.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminReview from './pages/AdminReview.jsx';
import { StudentProvider } from './context/StudentContext.jsx';
import './styles/App.css';

function App() {
  return (
    <StudentProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/student-details" element={<StudentDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-review" element={<AdminReview />} />
          </Routes>
        </Layout>
      </Router>
    </StudentProvider>
  );
}

export default App;