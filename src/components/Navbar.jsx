import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Bars3Icon, UserCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useUser } from '../contexts/UserContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUser();
  const [hasToken, setHasToken] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('Token');
    setHasToken(!!token);

    const handleStorageChange = () => {
      const token = localStorage.getItem('Token');
      setHasToken(!!token);

      if (token && (location.pathname === '/signin' || location.pathname === '/signup')) {
        navigate('/');
      } else if (!token && location.pathname !== '/signin' && location.pathname !== '/signup') {
        navigate('/signin');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    handleStorageChange();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [location.pathname, navigate]);

  useEffect(() => {
    const controlNavbar = () => {
      if (window.scrollY > lastScrollY && window.scrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(window.scrollY);
    };

    window.addEventListener('scroll', controlNavbar);
    return () => window.removeEventListener('scroll', controlNavbar);
  }, [lastScrollY]);

  const getPages = (hasToken) => {
    if (hasToken) {
      return [
        { text: 'Home', path: '/' },
        { text: 'Profile', path: '/profile' },
        { text: 'Logout', path: '/signin' },
      ];
    }
    return [
      { text: 'Sign in', path: '/signin' },
      { text: 'Sign up', path: '/signup' },
    ];
  };

  const handleNavigation = (path, text) => {
    if (text === 'Logout') {
      localStorage.removeItem('Token');
      setHasToken(false);
    }
    navigate(path);
    setMobileMenuOpen(false);
  };

  const handleSettingClick = (setting) => {
    if (setting === 'Account') {
      navigate('/account');
    } else if (setting === 'Profile') {
      navigate('/profile');
    }
    setUserMenuOpen(false);
  };

  const pages = getPages(hasToken);
  const isAuthPage = location.pathname === '/signin' || location.pathname === '/signup';

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700 transition-transform duration-300 ${
          isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <span className="text-black font-bold text-base">Social</span>
                </div>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {pages.map((page) => (
                  <button
                    key={page.path}
                    onClick={() => handleNavigation(page.path, page.text)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                      page.text === 'Logout'
                        ? 'text-red-400 hover:text-red-300 hover:bg-red-900/20'
                        : location.pathname === page.path
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:text-white hover:bg-gray-700'
                    }`}
                  >
                    {page.text}
                  </button>
                ))}
              </div>
            </div>

            {/* User Menu & Mobile Menu Button */}
            <div className="flex items-center space-x-4">
              {hasToken && (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors duration-200"
                  >
                    {userData?.photo ? (
                      <img
                        src={userData.photo}
                        alt="Profile"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <UserCircleIcon className="w-8 h-8" />
                    )}
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg py-1 z-50">
                      <button
                        onClick={() => handleSettingClick('Account')}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                      >
                        Account
                      </button>
                      <button
                        onClick={() => handleSettingClick('Profile')}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
                      >
                        Profile
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile menu button */}
              <div className="md:hidden">
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                >
                  {mobileMenuOpen ? (
                    <XMarkIcon className="block h-6 w-6" />
                  ) : (
                    <Bars3Icon className="block h-6 w-6" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-800">
              {pages.map((page) => (
                <button
                  key={page.path}
                  onClick={() => handleNavigation(page.path, page.text)}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
                    page.text === 'Logout'
                      ? 'text-red-400 hover:text-red-300 hover:bg-red-900/20'
                      : location.pathname === page.path
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700'
                  }`}
                >
                  {page.text}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>
      <div className="h-16"></div> {/* Spacer for fixed navbar */}
    </>
  );
};

export default Navbar;