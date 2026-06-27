import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';
import { endpoints } from '../utils/api';
import { toast } from 'sonner';

const AuthModal = ({ isOpen, onClose, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleSignupChange = (e) => {
    if (e.target.name === 'phone') {
      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
      setSignupData({ ...signupData, phone: value });
    } else {
      setSignupData({ ...signupData, [e.target.name]: e.target.value });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast.error('Please enter all required fields.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await endpoints.login(loginData);
      toast.success(`Welcome back, ${response.data.user.name}!`);
      localStorage.setItem('devotee_user', JSON.stringify(response.data.user));
      localStorage.setItem('auth_token', response.data.access_token);
      onSuccess(response.data.user);
      onClose();
    } catch (err) {
      toast.error('Username or password is wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (!signupData.name || !signupData.email || !signupData.phone || !signupData.password) {
      toast.error('Please fill in all fields.');
      return;
    }
    if (signupData.phone.length !== 10) {
      toast.error('Mobile number must be exactly 10 digits.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await endpoints.signup(signupData);
      toast.success('Thanks for signing up! Your account has been created.');
      localStorage.setItem('devotee_user', JSON.stringify(response.data.user));
      localStorage.setItem('auth_token', response.data.access_token);
      onSuccess(response.data.user);
      onClose();
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Registration failed. Please try again.';
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-void/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-earth border border-gold/20 p-8 rounded-sm shadow-2xl relative max-w-md w-full grain-texture"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-text-muted hover:text-gold transition-colors p-1 cursor-pointer focus:outline-none"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="font-heading text-lotus text-2xl mb-2">
              {isLogin ? 'Devotee Login' : 'Devotee Sign Up'}
            </h2>
            <p className="font-body text-lotus/60 text-sm">
              {isLogin
                ? 'Access your bookings and completed payments'
                : 'Create an account to manage your puja bookings & services'}
            </p>
          </div>

          {/* Form */}
          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Email or Mobile</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Mail size={16} />
                  </span>
                  <input
                    type="text"
                    name="email"
                    required
                    placeholder="Enter email or mobile"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    className="w-full pl-10 pr-4 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    placeholder="Enter password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    className="w-full pl-10 pr-10 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-gold cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-crimson to-[#5A0000] border border-gold/30 text-lotus py-2.5 mt-6 font-accent text-sm tracking-widest uppercase rounded-sm hover:border-gold/60 transition-all cursor-pointer flex justify-center items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Enter full name"
                    value={signupData.name}
                    onChange={handleSignupChange}
                    className="w-full pl-10 pr-4 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Enter email"
                    value={signupData.email}
                    onChange={handleSignupChange}
                    className="w-full pl-10 pr-4 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Mobile Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="Enter 10-digit mobile"
                    value={signupData.phone}
                    onChange={handleSignupChange}
                    className="w-full pl-10 pr-4 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-accent text-gold text-xs uppercase tracking-widest block">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-muted">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    placeholder="Create a password"
                    value={signupData.password}
                    onChange={handleSignupChange}
                    className="w-full pl-10 pr-10 py-2 bg-void border border-gold/10 text-lotus rounded-sm focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-gold cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-crimson to-[#5A0000] border border-gold/30 text-lotus py-2.5 mt-6 font-accent text-sm tracking-widest uppercase rounded-sm hover:border-gold/60 transition-all cursor-pointer flex justify-center items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Creating account...
                  </>
                ) : (
                  'Sign Up'
                )}
              </button>
            </form>
          )}

          {/* Toggle */}
          <div className="text-center mt-6 pt-4 border-t border-gold/10 flex flex-col gap-2">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setShowPassword(false);
              }}
              className="text-xs font-accent uppercase tracking-widest text-gold hover:text-gold-light transition-colors cursor-pointer focus:outline-none"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : 'Already have an account? Login'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;
