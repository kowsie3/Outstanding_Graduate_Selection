// pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="hero-section">
      <div id="heroCarousel" className="carousel slide position-absolute w-100 h-100" data-bs-ride="carousel" data-bs-interval="3500">
        <div className="carousel-inner h-100">
          <div className="carousel-item active h-100">
            <img 
              src="https://www.sonatech.ac.in/photo-gallery/students/images/students-sona-college.jpg" 
              className="d-block w-100 h-100 object-fit-cover" 
              alt="Campus Students" 
            />
          </div>
          <div className="carousel-item h-100">
            <img 
              src="https://www.sonatech.ac.in/photo-gallery/students/images/sona-college-students.jpg" 
              className="d-block w-100 h-100 object-fit-cover" 
              alt="Student Activities" 
            />
          </div>
          <div className="carousel-item h-100">
            <img 
              src="https://www.sonatech.ac.in/photo-gallery/conference-hall/images/mba-conference-hall.jpg" 
              className="d-block w-100 h-100 object-fit-cover" 
              alt="Events & Seminars" 
            />
          </div>
        </div>
      </div>

      <div className="hero-overlay"></div>

      <div className="hero-content d-flex flex-column justify-content-center align-items-center h-100">
        <h1>OUTSTANDING GRADUATE SELECTION PLATFORM</h1>
        <p>Celebrate achievements · Track activities · Empower success</p>
        <Link to="/student-details" className="btn btn-custom">
          🚀 Get Started
        </Link>
      </div>
    </div>
  );
};

export default Home;