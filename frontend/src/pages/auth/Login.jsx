import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginFarmer, loginOwner, loginBuyer } from '../../services/api';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [userType, setUserType] = useState('buyer');
  const [nic, setNic] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nic || !password) {
      setError('NIC and password are required');
      return;
    }

    setError('');
    setLoading(true);

    try {
      let response;
      const userKey = userType === 'buyer' ? 'buyer' : userType === 'farmer' ? 'farmer' : 'owner';

      if (userType === 'farmer') {
        response = await loginFarmer(nic, password);
      } else if (userType === 'owner') {
        response = await loginOwner(nic, password);
      } else {
        response = await loginBuyer(nic, password);
      }

      if (response.data.success) {
        const userData = response.data[userKey];
        login(userData.nic, userType, userData.name);

        const redirectUrl = {
          farmer: '/farmerhome',
          owner: '/ownerhome',
          buyer: '/buyer/home'
        }[userType];

        navigate(redirectUrl);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background page-wrapper flex">
      {/* Left Column - Branding (Desktop Only) */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-dark via-primary to-primary flex-col items-center justify-center px-8 py-12">
        <div className="text-center max-w-sm">
          <div className="text-8xl mb-8">🌾</div>
          <h1 className="font-display text-white text-5xl font-bold mb-3">CropMaster</h1>
          <p className="text-mist text-lg mb-12">Premium Agriculture Management</p>
          
          <div className="space-y-5 text-left">
            <div className="flex gap-4">
              <span className="text-3xl">🌱</span>
              <div>
                <p className="text-white font-semibold">Smart Farmland</p>
                <p className="text-mist text-sm">Track and manage all your crops</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-3xl">📊</span>
              <div>
                <p className="text-white font-semibold">Real-Time Data</p>
                <p className="text-mist text-sm">Weather, soil, and irrigation insights</p>
              </div>
            </div>
            <div className="flex gap-4">
              <span className="text-3xl">💰</span>
              <div>
                <p className="text-white font-semibold">Marketplace</p>
                <p className="text-mist text-sm">Connect with buyers directly</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="w-full lg:w-3/5 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="text-6xl mb-3">🌾</div>
            <h1 className="font-display text-stone text-3xl font-bold">CropMaster</h1>
          </div>

          {/* Login Form Card */}
          <div className="card shadow-2xl border border-light/20">
            <h2 className="font-display text-stone text-4xl font-bold mb-2">Welcome Back</h2>
            <p className="text-stone/60 text-base mb-8">Sign in to your agricultural management dashboard</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Type Selection */}
              <div>
                <label className="block mb-4 font-semibold text-stone">Select Account Type</label>
                <div className="space-y-2 grid grid-cols-3 gap-3">
                  {[
                    { value: 'farmer', label: 'Farmer' },
                    { value: 'owner', label: 'Landowner' },
                    { value: 'buyer', label: 'Buyer' }
                  ].map(type => (
                    <label
                      key={type.value}
                      className={`flex items-center justify-center px-4 py-4 rounded-xl border-2 cursor-pointer transition-all transform hover:scale-105 ${
                        userType === type.value
                          ? 'bg-gradient-to-br from-primary to-secondary text-white border-primary shadow-lg'
                          : 'bg-smoke text-stone border-light hover:border-primary hover:bg-light'
                      }`}
                    >
                      <input
                        type="radio"
                        value={type.value}
                        checked={userType === type.value}
                        onChange={(e) => setUserType(e.target.value)}
                        className="accent-primary cursor-pointer hidden"
                      />
                      <span className="font-semibold text-base">{type.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* NIC Input */}
              <div>
                <label htmlFor="nic" className="font-semibold text-stone">National ID</label>
                <input
                  id="nic"
                  type="text"
                  value={nic}
                  onChange={(e) => setNic(e.target.value)}
                  placeholder="Enter your NIC number"
                  className="input-field mt-2 py-3 text-base"
                />
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="password" className="font-semibold text-stone">Password</label>
                <div className="relative mt-2">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="input-field pr-12 py-3 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-4 text-primary hover:text-dark text-lg transition"
                  >
                    {showPassword ? '●' : '○'}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="alert-error py-3 text-base">
                  {error}
                </div>
              )}

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-8 py-3 text-lg font-bold transition-all hover:shadow-lg"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Sign Up Links */}
            <div className="mt-10 pt-8 border-t border-light">
              <p className="text-stone/60 text-base text-center mb-5 font-medium">New to CropMaster?</p>
              <div className="space-y-3 grid grid-cols-3 gap-3">
                <a href="/signupfarmer" className="block text-center text-primary font-semibold text-sm bg-light/50 hover:bg-primary hover:text-white px-4 py-3 rounded-lg transition transform hover:scale-105">Farmer</a>
                <a href="/signupowner" className="block text-center text-primary font-semibold text-sm bg-light/50 hover:bg-primary hover:text-white px-4 py-3 rounded-lg transition transform hover:scale-105">Landowner</a>
                <a href="/signupbuyer" className="block text-center text-primary font-semibold text-sm bg-light/50 hover:bg-primary hover:text-white px-4 py-3 rounded-lg transition transform hover:scale-105">Buyer</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
