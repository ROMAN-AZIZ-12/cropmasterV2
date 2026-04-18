import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerFarmer } from '../../services/api';

export default function SignupFarmer() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nic: '',
    name: '',
    age: '',
    mobile: '',
    password: '',
    experience: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nic || !formData.name || !formData.password) {
      setError('NIC, name, and password are required');
      return;
    }

    setLoading(true);
    try {
      const response = await registerFarmer({
        ...formData,
        age: formData.age ? parseInt(formData.age) : null
      });

      if (response.data.success) {
        setSuccess('Farmer registration successful!');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      console.error('Registration error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen page-wrapper flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="card border-t-4 border-primary">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">👨‍🌾</div>
            <h1 className="font-display text-stone text-3xl font-bold">Create Farmer Account</h1>
            <p className="text-stone/60 text-sm mt-2">Join CropMaster and start managing your farmlands</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="nic">National ID *</label>
              <input
                id="nic"
                type="text"
                name="nic"
                value={formData.nic}
                onChange={handleChange}
                placeholder="Enter your NIC"
                className="input-field mt-1"
                required
              />
            </div>

            <div>
              <label htmlFor="name">Full Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your full name"
                className="input-field mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="age">Age</label>
                <input
                  id="age"
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="Years"
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label htmlFor="mobile">Mobile</label>
                <input
                  id="mobile"
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="Phone number"
                  className="input-field mt-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="experience">Experience (Years)</label>
              <input
                id="experience"
                type="text"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="e.g., 5 years or beginner"
                className="input-field mt-1"
              />
            </div>

            <div>
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="input-field mt-1"
                required
              />
            </div>

            {error && <div className="alert-error">{error}</div>}
            {success && <div className="alert-success">{success}</div>}

            <button type="submit" disabled={loading} className="btn-primary mt-6">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            <div className="text-center pt-4 border-t border-light">
              <p className="text-stone/60 text-sm">
                Already have an account? 
                <a href="/" className="text-primary font-medium hover:underline ml-1">Sign In</a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
