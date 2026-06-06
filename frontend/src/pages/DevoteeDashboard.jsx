import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Calendar, CheckCircle2, User, Mail, Phone, ExternalLink, Inbox } from 'lucide-react';
import { endpoints } from '../utils/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const DevoteeDashboard = () => {
  const [payments, setPayments] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const cachedUser = localStorage.getItem('devotee_user');
    if (!cachedUser) {
      toast.error('Please login to access your bookings dashboard.');
      navigate('/');
      return;
    }

    const parsedUser = JSON.parse(cachedUser);
    setUser(parsedUser);

    // Fetch payments
    endpoints.getUserPayments(parsedUser.email)
      .then(res => {
        setPayments(res.data.payments || []);
      })
      .catch(err => {
        console.error(err);
        toast.error('Failed to fetch transaction logs.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [navigate]);

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="bg-void min-h-screen pt-32 pb-24 text-lotus relative grain-texture">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        
        {/* Navigation Breadcrumb */}
        <nav className="font-accent text-xs text-gold uppercase tracking-widest mb-6">
          <span className="hover:text-gold-light cursor-pointer" onClick={() => navigate('/')}>Home</span> &gt; My Bookings
        </nav>

        {/* Hero Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="font-heading text-4xl md:text-5xl text-gradient-gold tracking-widest mb-2">
            Devotee Dashboard
          </h1>
          <p className="font-body text-ash text-lg">
            Manage your offerings, rituals, and astrology consultations in one place.
          </p>
        </div>

        {/* Profile Card */}
        {user && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-earth p-6 rounded-sm border border-gold/10 shadow-2xl mb-8 flex flex-col md:flex-row gap-6 items-center md:items-start relative before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px] before:bg-gold/30"
          >
            <div className="w-16 h-16 rounded-full bg-void border border-gold/20 flex items-center justify-center text-gold shadow-md">
              <User size={32} />
            </div>
            <div className="flex-1 text-center md:text-left space-y-2">
              <h2 className="font-heading text-xl text-lotus font-semibold">{user.name}</h2>
              <div className="flex flex-col md:flex-row gap-4 justify-center md:justify-start text-sm text-lotus/85 font-body">
                <span className="flex items-center justify-center md:justify-start gap-1.5">
                  <Mail size={14} className="text-gold" />
                  {user.email}
                </span>
                <span className="flex items-center justify-center md:justify-start gap-1.5">
                  <Phone size={14} className="text-gold" />
                  {user.phone}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Payments Section */}
        <div className="space-y-6">
          <div className="border-b border-gold/10 pb-3 flex justify-between items-center">
            <h3 className="font-heading text-lg text-lotus flex items-center gap-2">
              <CreditCard size={18} className="text-gold" />
              Completed Payments & Bookings
            </h3>
            <span className="bg-gold/10 border border-gold/20 text-gold text-xs font-accent uppercase tracking-widest px-3 py-1 rounded-sm">
              {payments.length} verified
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-earth/40 border border-gold/5 skeleton h-28 w-full rounded-sm animate-pulse"></div>
              ))}
            </div>
          ) : payments.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-earth rounded-sm border border-gold/10 p-12 text-center text-lotus/60 flex flex-col items-center justify-center shadow-2xl"
            >
              <Inbox size={48} className="text-gold/30 mb-4" />
              <p className="font-heading text-base text-lotus mb-2">No Transactions Found</p>
              <p className="font-body text-sm text-lotus/70 max-w-sm">
                Your bookings and donations will show up here as verified completed transactions once you make a successful offering.
              </p>
            </motion.div>
          ) : (
            <div className="grid gap-4">
              {payments.map((payment, index) => (
                <motion.div
                  key={payment.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-earth rounded-sm border border-gold/10 p-5 shadow-lg hover:border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.1)] transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-gold"
                >
                  <div className="space-y-1">
                    {/* Category Tag */}
                    <span className="text-[10px] uppercase font-bold tracking-wider font-accent text-gold">
                      {payment.category}
                    </span>
                    <h4 className="font-heading text-base text-lotus">
                      {payment.name}
                    </h4>
                    <p className="font-body text-sm text-lotus/70">
                      {payment.details}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-lotus/50 font-body pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar size={10} className="text-gold" />
                        {formatDate(payment.date)}
                      </span>
                      <span>
                        Payment ID: <strong>{payment.payment_id}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Payment Amount & Assurance Status */}
                  <div className="flex md:flex-col justify-between items-end w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-gold/10">
                    <span className="font-heading text-lg text-gold-glow">
                      ₹{payment.amount.toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-accent uppercase tracking-wider mt-1">
                      <CheckCircle2 size={12} />
                      <span>Verified Payment</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DevoteeDashboard;
