import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon, CalendarIcon } from '@heroicons/react/24/outline';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    rePassword: '',
    dateOfBirth: '',
    gender: 'female',
  });

  const [errors, setErrors] = useState({
    name: { error: false, message: '' },
    email: { error: false, message: '' },
    password: { error: false, message: '' },
    rePassword: { error: false, message: '' },
    dateOfBirth: { error: false, message: '' },
    general: { error: false, message: '' },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({
      ...prev,
      [name]: { error: false, message: '' },
      general: { error: false, message: '' },
    }));
  };

  const validateInputs = () => {
    const newErrors = {
      name: { error: false, message: '' },
      email: { error: false, message: '' },
      password: { error: false, message: '' },
      rePassword: { error: false, message: '' },
      dateOfBirth: { error: false, message: '' },
      general: { error: false, message: '' },
    };

    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name.error = true;
      newErrors.name.message = 'Name is required.';
      isValid = false;
    }

    if (!formData.email) {
      newErrors.email.error = true;
      newErrors.email.message = 'Email is required.';
      isValid = false;
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      newErrors.email.error = true;
      newErrors.email.message = 'Please enter a valid email address.';
      isValid = false;
    }

    const passwordRegex = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;
    if (!formData.password) {
      newErrors.password.error = true;
      newErrors.password.message = 'Password is required.';
      isValid = false;
    } else if (!passwordRegex.test(formData.password)) {
      newErrors.password.error = true;
      newErrors.password.message = 'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.';
      isValid = false;
    }

    if (formData.password !== formData.rePassword) {
      newErrors.rePassword.error = true;
      newErrors.rePassword.message = 'Passwords do not match.';
      isValid = false;
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth.error = true;
      newErrors.dateOfBirth.message = 'Date of birth is required.';
      isValid = false;
    } else {
      const birthDate = new Date(formData.dateOfBirth);
      const minDate = new Date('1910-01-01');
      const maxDate = new Date('2020-12-31');

      if (birthDate < minDate || birthDate > maxDate) {
        newErrors.dateOfBirth.error = true;
        newErrors.dateOfBirth.message = 'Please enter a valid date of birth.';
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const formatDateForAPI = (dateStr) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}-${date.getDate()}-${date.getFullYear()}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateInputs()) return;

    try {
      setLoading(true);
      const response = await fetch('https://linked-posts.routemisr.com/users/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          dateOfBirth: formatDateForAPI(formData.dateOfBirth),
        }),
      });

      const data = await response.json();

      if (data.message === 'success') {
        navigate('/signin');
      } else {
        if (data.message === 'Email already exists') {
          setErrors(prev => ({
            ...prev,
            email: { error: true, message: 'This email is already registered' },
          }));
        } else {
          setErrors(prev => ({
            ...prev,
            general: { error: true, message: data.message || 'An error occurred during sign up' },
          }));
        }
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        general: { error: true, message: 'Network error. Please try again later.' },
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4 py-8">
      <div className="max-w-lg w-full space-y-8">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-700">
          <div className="text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-black font-bold text-xl">Social</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
            <p className="text-gray-400">Join our community today</p>
          </div>

          {errors.general.error && (
            <div className="mt-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-center text-sm">{errors.general.message}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 bg-gray-700/50 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                  errors.name.error
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                }`}
                placeholder="John Doe"
              />
              {errors.name.error && (
                <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 bg-gray-700/50 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 ${
                  errors.email.error
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                }`}
                placeholder="john@example.com"
              />
              {errors.email.error && (
                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    id="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-gray-700/50 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 pr-12 ${
                      errors.password.error
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password.error && (
                  <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="rePassword" className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showRePassword ? 'text' : 'password'}
                    name="rePassword"
                    id="rePassword"
                    value={formData.rePassword}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-gray-700/50 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 transition-all duration-200 pr-12 ${
                      errors.rePassword.error
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRePassword(!showRePassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {showRePassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                  </button>
                </div>
                {errors.rePassword.error && (
                  <p className="mt-1 text-sm text-red-400">{errors.rePassword.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-300 mb-2">
                  Date of Birth
                </label>
                <div className="relative">
                  <input
                    type="date"
                    name="dateOfBirth"
                    id="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    min="1910-01-01"
                    max="2020-12-31"
                    className={`w-full px-4 py-3 bg-gray-700/50 border rounded-lg text-white focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.dateOfBirth.error
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-600 focus:ring-blue-500 focus:border-transparent'
                    }`}
                  />
                  <CalendarIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
                {errors.dateOfBirth.error && (
                  <p className="mt-1 text-sm text-red-400">{errors.dateOfBirth.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Gender
                </label>
                <div className="flex space-x-4 mt-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={handleInputChange}
                      className="mr-2 text-blue-500 focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="text-gray-300">Female</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={handleInputChange}
                      className="mr-2 text-blue-500 focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="text-gray-300">Male</span>
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </div>
              ) : (
                'Create Account'
              )}
            </button>

            <div className="text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;