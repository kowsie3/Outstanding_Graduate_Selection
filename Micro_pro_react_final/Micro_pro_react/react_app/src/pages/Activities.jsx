// src/pages/Activities.jsx
import React from 'react';
import CurricularUpload from './CurricularUpload.jsx';
import CoCurricularUpload from './CoCurricularUpload.jsx';
import ExtraCurricularUpload from './ExtraCurricularUpload.jsx';

const Activities = () => {
  return (
    <div className="page-content">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="instructions">
              <h4><i className="fas fa-info-circle"></i> Upload Instructions</h4>
              <ul>
                <li>Select the appropriate category for your certificate</li>
                <li>Upload clear, legible copies of your certificates (PDF, JPG, PNG)</li>
                <li>You can upload multiple certificates in each section</li>
                <li>Each certificate will be reviewed by the admin</li>
                <li>Maximum marks for each category are shown below</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-4 col-md-6 mb-4">
            <CurricularUpload />
          </div>
          
          <div className="col-lg-4 col-md-6 mb-4">
            <CoCurricularUpload />
          </div>
          
          <div className="col-lg-4 col-md-12 mb-4">
            <ExtraCurricularUpload />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Activities;