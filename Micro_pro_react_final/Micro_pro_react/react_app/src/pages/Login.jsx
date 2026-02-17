import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStudent } from '../context/StudentContext.jsx';

const Login = () => {
  const navigate = useNavigate();
  const { loginStudent } = useStudent();

  const [form, setForm] = useState({ registerNo: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.registerNo || !form.password) return setError('Please enter register number and password');
    setLoading(true);
    try {
      await loginStudent(form.registerNo.trim(), form.password);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check credentials';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-6">
            <div className="card">
              <div className="card-header">
                <h3><i className="fas fa-sign-in-alt me-2"></i>Student Login</h3>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Register Number</label>
                    <input name="registerNo" value={form.registerNo} onChange={handleChange} className="form-control" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input name="password" value={form.password} onChange={handleChange} type="password" className="form-control" />
                  </div>

                  {error && <div className="alert alert-danger">{error}</div>}

                  <div className="d-flex justify-content-between">
                    <button className="btn btn-primary" type="submit" disabled={loading}>
                      {loading ? 'Logging in...' : 'Login'}
                    </button>
                    <button type="button" className="btn btn-link" onClick={() => navigate('/student-details')}>
                      Register
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
