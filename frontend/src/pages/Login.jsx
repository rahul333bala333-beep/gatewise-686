import React, { useState } from 'react';
import LoginForm from '../components/LoginForm';
import ForgotPassword from '../components/ForgotPassword';

const Login = () => {
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (credentials) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // TODO: Connect to the backend API when ready.
      // const response = await fetch('http://localhost:8000/api/auth/login', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(credentials),
      // });
      // const data = await response.json();
      // if (response.ok) {
      //   setLoginData(data);
      //   localStorage.setItem('authToken', data.token);
      //   window.location.href = '/dashboard';
      // } else {
      //   setError(data.message || 'Login failed');
      // }
      
      // Using mock data for now
      setTimeout(() => {
        if (credentials.email === 'admin@buildingsecure.com' && credentials.password === 'password123') {
          const mockData = {
            token: 'mock-jwt-token-123',
            user: {
              id: 1,
              name: 'Security Administrator',
              email: 'admin@buildingsecure.com',
              role: 'admin'
            }
          };
          setLoginData(mockData);
          setSuccess('Login successful! Redirecting...');
          localStorage.setItem('authToken', mockData.token);
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 1500);
        } else {
          setError('Invalid email or password');
        }
        setLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Login error:', error);
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  const handleForgotPassword = async (email) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // TODO: Connect to the backend API when ready.
      // const response = await fetch('http://localhost:8000/api/auth/forgot-password', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({ email }),
      // });
      // const data = await response.json();
      // if (response.ok) {
      //   setSuccess('Password reset instructions sent to your email.');
      // } else {
      //   setError(data.message || 'Failed to send reset email');
      // }
      
      // Using mock response for now
      setTimeout(() => {
        setSuccess('Password reset instructions have been sent to your email.');
        setLoading(false);
        setTimeout(() => {
          setShowForgotPassword(false);
          setSuccess('');
        }, 3000);
      }, 1500);
    } catch (error) {
      console.error('Forgot password error:', error);
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 p-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">B</span>
              </div>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              BuildingSecure
            </h1>
            <p className="text-gray-600 mt-2">
              {showForgotPassword ? 'Reset your password' : 'Sign in to your account'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 text-sm">{success}</p>
            </div>
          )}

          {!showForgotPassword ? (
            <LoginForm 
              onSubmit={handleLogin} 
              loading={loading}
              onForgotPassword={() => setShowForgotPassword(true)}
            />
          ) : (
            <ForgotPassword 
              onSubmit={handleForgotPassword}
              loading={loading}
              onBack={() => setShowForgotPassword(false)}
            />
          )}

          <div className="mt-8 text-center">
            <p className="text-xs text-gray-500">
              © 2024 BuildingSecure. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;