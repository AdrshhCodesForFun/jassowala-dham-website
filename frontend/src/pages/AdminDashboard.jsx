import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Calendar, User, ShieldAlert, BookOpen, Image, Video, Trash2, Plus, Play, X, Users } from 'lucide-react';
import { endpoints } from '../utils/api';
import { normalizeYouTubeEmbedUrl } from '../utils/youtube';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('auth_token'));
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('contacts');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  
  // Data states
  const [contacts, setContacts] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [donations, setDonations] = useState([]);
  const [seva, setSeva] = useState([]);
  const [kundali, setKundali] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [videos, setVideos] = useState([]);

  // Form states for adding items
  const [photoForm, setPhotoForm] = useState({ title: '', description: '', image_url: '', category: 'Temple' });
  const [videoForm, setVideoForm] = useState({ title: '', description: '', youtube_url: '', category: 'darshan', is_live: false });
  const [editingPhotoId, setEditingPhotoId] = useState(null);
  const [editingVideoId, setEditingVideoId] = useState(null);

  // Home Images Edit State
  const [homeImagesForm, setHomeImagesForm] = useState({
    hero_bg: '',
    about_guru: '',
    seva_bg: ''
  });
  const [savingHomeImages, setSavingHomeImages] = useState(false);

  // Events CRUD State
  const [eventsList, setEventsList] = useState([]);
  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Festival',
    date: '',
    time: '',
    location: '',
    description: '',
    image_url: ''
  });
  const [editingEventId, setEditingEventId] = useState(null);

  // Products CRUD State
  const [productsList, setProductsList] = useState([]);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Rudraksh',
    image_url: ''
  });
  const [editingProductId, setEditingProductId] = useState(null);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Event Registrations Viewer State
  const [selectedEventForRegistrations, setSelectedEventForRegistrations] = useState(null);
  const [registrationsList, setRegistrationsList] = useState([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    contacts: 0,
    bookings: 0,
    donations: 0,
    seva: 0,
    kundali: 0,
    subscribers: 0,
    gallery: 0,
    videos: 0,
    events: 0,
    products: 0
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    if (cooldown > 0) return;
    try {
      const response = await endpoints.adminLogin(password);
      if (response.data && response.data.access_token) {
        localStorage.setItem('auth_token', response.data.access_token);
        setIsAuthenticated(true);
        setFailedAttempts(0);
        toast.success('Successfully logged into Admin Panel');
      } else {
        toast.error('Login failed: Invalid response from server');
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 429) {
        toast.error('Too many login attempts. Locked out for 60 seconds.');
        setCooldown(60);
      } else {
        const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Invalid Administrator password';
        toast.error(errorMsg);
        
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 3) {
          toast.warning('Too many failed attempts. Locked out for 30 seconds.');
          setCooldown(30);
          setFailedAttempts(0);
        }
      }
    }
  };


  const fetchData = async () => {
    setLoading(true);
    try {
      const [resContacts, resBookings, resDonations, resSeva, resKundali, resSubscribers, resGallery, resVideos, resEvents, resHomeImages, resProducts] = await Promise.all([
        endpoints.getContacts().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { contacts: [] } };
        }),
        endpoints.getPujaBookings().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { bookings: [] } };
        }),
        endpoints.getDonations().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { donations: [] } };
        }),
        endpoints.getSevaRegistrations().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { registrations: [] } };
        }),
        endpoints.getKundaliRequests().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { requests: [] } };
        }),
        endpoints.getNewsletterSubscribers().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { subscribers: [] } };
        }),
        endpoints.getGallery().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { gallery: [] } };
        }),
        endpoints.getVideos().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { videos: [] } };
        }),
        endpoints.getEvents().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { events: [] } };
        }),
        endpoints.getHomeImages().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: null };
        }),
        endpoints.getProducts().catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: { products: [] } };
        })
      ]);

      const dataContacts = resContacts.data.contacts || [];
      const dataBookings = resBookings.data.bookings || [];
      const dataDonations = resDonations.data.donations || [];
      const dataSeva = resSeva.data.registrations || [];
      const dataKundali = resKundali.data.requests || [];
      const dataSubscribers = resSubscribers.data.subscribers || [];
      const dataGallery = resGallery.data.gallery || [];
      const dataVideos = resVideos.data.videos || [];
      const dataEvents = resEvents.data.events || [];
      const dataHomeImages = resHomeImages ? resHomeImages.data : null;
      const dataProducts = resProducts.data.products || [];

      setContacts(dataContacts);
      setBookings(dataBookings);
      setDonations(dataDonations);
      setSeva(dataSeva);
      setKundali(dataKundali);
      setSubscribers(dataSubscribers);
      setGalleryItems(dataGallery);
      setVideos(dataVideos);
      setEventsList(dataEvents);
      setProductsList(dataProducts);

      if (dataHomeImages) {
        setHomeImagesForm({
          hero_bg: dataHomeImages.hero_bg || '',
          about_guru: dataHomeImages.about_guru || '',
          seva_bg: dataHomeImages.seva_bg || ''
        });
      }

      setStats({
        contacts: dataContacts.length,
        bookings: dataBookings.length,
        donations: dataDonations.length,
        seva: dataSeva.length,
        kundali: dataKundali.length,
        subscribers: dataSubscribers.length,
        gallery: dataGallery.length,
        videos: dataVideos.length,
        events: dataEvents.length,
        products: dataProducts.length
      });
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem('auth_token');
        setIsAuthenticated(false);
        toast.error('Session expired. Please log in again.');
      } else {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPhotoForm = async (e) => {
    e.preventDefault();
    if (!photoForm.title || !photoForm.image_url) {
      toast.error('Title and Image URL are required');
      return;
    }
    try {
      if (editingPhotoId) {
        await endpoints.updateGalleryItem(editingPhotoId, photoForm);
        toast.success('Photo updated successfully');
        setEditingPhotoId(null);
      } else {
        await endpoints.addGalleryItem(photoForm);
        toast.success('Photo added to gallery successfully');
      }
      setPhotoForm({ title: '', description: '', image_url: '', category: 'Temple' });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(editingPhotoId ? 'Failed to update photo' : 'Failed to add photo');
    }
  };

  const handleStartEditPhoto = (item) => {
    setPhotoForm({
      title: item.title,
      description: item.description || '',
      image_url: item.image_url,
      category: item.category
    });
    setEditingPhotoId(item.id);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditPhoto = () => {
    setPhotoForm({ title: '', description: '', image_url: '', category: 'Temple' });
    setEditingPhotoId(null);
  };

  const handleDeletePhoto = async (id) => {
    if (!window.confirm('Are you sure you want to delete this photo from the gallery?')) return;
    try {
      await endpoints.deleteGalleryItem(id);
      toast.success('Photo deleted from gallery');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete photo');
    }
  };

  const handleSubmitVideoForm = async (e) => {
    e.preventDefault();
    if (!videoForm.title || !videoForm.youtube_url) {
      toast.error('Title and YouTube URL are required');
      return;
    }
    try {
      const normalizedPayload = {
        ...videoForm,
        youtube_url: normalizeYouTubeEmbedUrl(videoForm.youtube_url),
      };
      if (editingVideoId) {
        await endpoints.updateVideo(editingVideoId, normalizedPayload);
        toast.success('Video updated successfully');
        setEditingVideoId(null);
      } else {
        await endpoints.addVideo(normalizedPayload);
        toast.success('Video added successfully');
      }
      setVideoForm({ title: '', description: '', youtube_url: '', category: 'darshan', is_live: false });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(editingVideoId ? 'Failed to update video' : 'Failed to add video');
    }
  };

  const handleStartEditVideo = (item) => {
    setVideoForm({
      title: item.title,
      description: item.description || '',
      youtube_url: item.youtube_url,
      category: item.category,
      is_live: item.is_live || false
    });
    setEditingVideoId(item.id);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditVideo = () => {
    setVideoForm({ title: '', description: '', youtube_url: '', category: 'darshan', is_live: false });
    setEditingVideoId(null);
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    try {
      await endpoints.deleteVideo(id);
      toast.success('Video deleted successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete video');
    }
  };

  const handleSubmitHomeImages = async (e) => {
    e.preventDefault();
    setSavingHomeImages(true);
    try {
      await endpoints.updateHomeImages(homeImagesForm);
      toast.success('Home images updated successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update home images');
    } finally {
      setSavingHomeImages(false);
    }
  };

  const handleSubmitEventForm = async (e) => {
    e.preventDefault();
    if (!eventForm.title || !eventForm.date || !eventForm.time || !eventForm.description || !eventForm.location) {
      toast.error('All fields except Image URL are required');
      return;
    }
    try {
      if (editingEventId) {
        await endpoints.updateEvent(editingEventId, eventForm);
        toast.success('Event updated successfully');
        setEditingEventId(null);
      } else {
        await endpoints.createEvent(eventForm);
        toast.success('Event created successfully');
      }
      setEventForm({
        title: '',
        category: 'Festival',
        date: '',
        time: '',
        location: '',
        description: '',
        image_url: ''
      });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(editingEventId ? 'Failed to update event' : 'Failed to create event');
    }
  };

  const handleStartEditEvent = (event) => {
    setEventForm({
      title: event.title,
      category: event.category,
      date: event.date,
      time: event.time,
      location: event.location,
      description: event.description,
      image_url: event.image_url || ''
    });
    setEditingEventId(event.id);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditEvent = () => {
    setEventForm({
      title: '',
      category: 'Festival',
      date: '',
      time: '',
      location: '',
      description: '',
      image_url: ''
    });
    setEditingEventId(null);
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await endpoints.deleteEvent(id);
      toast.success('Event deleted successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete event');
    }
  };

  const handleSubmitProductForm = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.description || !productForm.price || !productForm.category || !productForm.image_url) {
      toast.error('All fields are required');
      return;
    }
    setSubmittingProduct(true);
    try {
      const priceNum = parseFloat(productForm.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        toast.error('Price must be a valid positive number');
        return;
      }
      const payload = { ...productForm, price: priceNum };
      if (editingProductId) {
        await endpoints.updateProduct(editingProductId, payload);
        toast.success('Product updated successfully');
        setEditingProductId(null);
      } else {
        await endpoints.createProduct(payload);
        toast.success('Product created successfully');
      }
      setProductForm({
        name: '',
        description: '',
        price: '',
        category: 'Rudraksh',
        image_url: ''
      });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error(editingProductId ? 'Failed to update product' : 'Failed to create product');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleStartEditProduct = (prod) => {
    setProductForm({
      name: prod.name,
      description: prod.description,
      price: String(prod.price),
      category: prod.category,
      image_url: prod.image_url
    });
    setEditingProductId(prod.id);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditProduct = () => {
    setProductForm({
      name: '',
      description: '',
      price: '',
      category: 'Rudraksh',
      image_url: ''
    });
    setEditingProductId(null);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await endpoints.deleteProduct(id);
      toast.success('Product deleted successfully');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete product');
    }
  };

  const handleViewRegistrations = async (event) => {
    setSelectedEventForRegistrations(event);
    setLoadingRegistrations(true);
    try {
      const res = await endpoints.getEventRegistrations(event.id);
      setRegistrationsList(res.data.registrations || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load event registrations');
    } finally {
      setLoadingRegistrations(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center py-20 px-4 texture-overlay">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-earth border border-gold/20 rounded-sm p-8 text-center shadow-2xl"
        >
          <div className="w-16 h-16 bg-crimson rounded-full flex items-center justify-center mx-auto mb-6 text-lotus shadow-md">
            <ShieldAlert size={32} />
          </div>
          <h2 className="font-heading text-gold text-3xl mb-2">Admin Portal</h2>
          <p className="font-body text-lotus/70 mb-6 text-sm">
            Enter administrator credentials to manage requests and customer interactions.
          </p>
          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div>
              <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">Password *</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={cooldown > 0 ? `Locked out for ${cooldown}s` : "Enter admin password"}
                className={`w-full bg-void border ${cooldown > 0 ? 'border-crimson/30 text-crimson/50 cursor-not-allowed' : 'border-gold/25 text-lotus focus:border-gold focus:ring-1 focus:ring-gold'} rounded-sm px-4 py-3 transition-all duration-300 font-body text-center tracking-widest text-lg focus:outline-none`}
                disabled={cooldown > 0}
                required
              />
            </div>
            {cooldown > 0 && (
              <div className="bg-crimson/5 border border-crimson/25 rounded-sm p-3 text-crimson text-xs font-body text-center">
                Too many attempts. Lockout active. Please wait {cooldown} seconds.
              </div>
            )}
            <button 
              type="submit" 
              disabled={cooldown > 0}
              className={`w-full ${cooldown > 0 ? 'bg-void text-crimson/40 border border-crimson/20 cursor-not-allowed' : 'bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] cursor-pointer'} transition-all duration-300 rounded-sm py-3 uppercase tracking-widest font-accent text-sm`}
            >
              Verify Credentials
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Helper functions for action links
  const getMailTo = (email, subject, body) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const getTel = (phone) => `tel:${phone}`;
  const getWhatsApp = (phone, msg) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`;

  // Filter items based on active tab and search query
  const getFilteredItems = () => {
    const query = searchQuery.toLowerCase();
    switch (activeTab) {
      case 'contacts':
        return contacts.filter(item => 
          (item.name || '').toLowerCase().includes(query) || 
          (item.email || '').toLowerCase().includes(query) || 
          (item.message || '').toLowerCase().includes(query)
        );
      case 'bookings':
        return bookings.filter(item => 
          (item.devotee_name || '').toLowerCase().includes(query) || 
          (item.devotee_email || '').toLowerCase().includes(query) || 
          (item.puja_name || '').toLowerCase().includes(query)
        );
      case 'donations':
        return donations.filter(item => 
          (item.donor_name || '').toLowerCase().includes(query) || 
          (item.donor_email || '').toLowerCase().includes(query) || 
          String(item.amount || '').includes(query)
        );
      case 'seva':
        return seva.filter(item => 
          (item.name || '').toLowerCase().includes(query) || 
          (item.email || '').toLowerCase().includes(query) || 
          (item.skills || item.seva_type || item.seva_area || '').toLowerCase().includes(query)
        );
      case 'kundali':
        return kundali.filter(item => 
          (item.full_name || item.name || item.boy_name || item.girl_name || '').toLowerCase().includes(query) || 
          (item.email || '').toLowerCase().includes(query) || 
          (item.place_of_birth || item.birth_place || item.boy_place || item.girl_place || '').toLowerCase().includes(query)
        );
      case 'gallery':
        return galleryItems.filter(item => 
          (item.title || '').toLowerCase().includes(query) || 
          (item.description && item.description.toLowerCase().includes(query)) || 
          (item.category || '').toLowerCase().includes(query)
        );
      case 'videos':
        return videos.filter(item => 
          (item.title || '').toLowerCase().includes(query) || 
          (item.description && item.description.toLowerCase().includes(query)) || 
          (item.category || '').toLowerCase().includes(query)
        );
      case 'subscribers':
        return subscribers.filter(item => 
          (item.email || '').toLowerCase().includes(query)
        );
      case 'events':
        return eventsList.filter(item => 
          (item.title || '').toLowerCase().includes(query) || 
          (item.description && item.description.toLowerCase().includes(query)) || 
          (item.location && item.location.toLowerCase().includes(query)) || 
          (item.category || '').toLowerCase().includes(query)
        );
      case 'products':
        return productsList.filter(item => 
          (item.name || '').toLowerCase().includes(query) || 
          (item.description && item.description.toLowerCase().includes(query)) || 
          (item.category || '').toLowerCase().includes(query)
        );
      default:
        return [];
    }
  };

  const filteredItems = getFilteredItems();

  return (
    <div className="admin-dashboard-page bg-void text-lotus min-h-screen py-24 px-6 md:px-12 texture-overlay">
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gold/20 pb-6 mb-8">
          <div>
            <h1 className="font-heading text-gold text-4xl mb-2">Admin Dashboard</h1>
            <p className="font-body text-lotus/70 text-lg">
              Manage devotee interactions and website submissions easily.
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={fetchData} className="px-4 py-2 bg-earth border border-gold/30 hover:bg-earth/80 text-lotus font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-colors" disabled={loading}>
              Refresh Data
            </button>
            <button onClick={() => { localStorage.removeItem('auth_token'); setIsAuthenticated(false); }} className="px-4 py-2 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-all">
              Log Out
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-10 gap-4 mb-8">
          {[
            { label: 'Contacts', count: stats.contacts, tab: 'contacts', color: 'border-l-crimson' },
            { label: 'Bookings', count: stats.bookings, tab: 'bookings', color: 'border-l-gold' },
            { label: 'Donations', count: stats.donations, tab: 'donations', color: 'border-l-emerald-600' },
            { label: 'Seva', count: stats.seva, tab: 'seva', color: 'border-l-indigo-600' },
            { label: 'Kundali', count: stats.kundali, tab: 'kundali', color: 'border-l-pink-600' },
            { label: 'Subscribers', count: stats.subscribers, tab: 'subscribers', color: 'border-l-blue-600' },
            { label: 'Gallery', count: stats.gallery, tab: 'gallery', color: 'border-l-purple-600' },
            { label: 'Videos', count: stats.videos, tab: 'videos', color: 'border-l-teal-600' },
            { label: 'Events', count: stats.events, tab: 'events', color: 'border-l-amber-600' },
            { label: 'Products', count: stats.products, tab: 'products', color: 'border-l-rose-700' }
          ].map(item => (
            <div 
              key={item.tab} 
              onClick={() => setActiveTab(item.tab)}
              className={`bg-earth/40 border border-gold/15 p-4 cursor-pointer border-l-4 ${item.color} ${activeTab === item.tab ? 'bg-earth/80 border-gold shadow-[0_0_15px_rgba(201,147,58,0.15)] ring-1 ring-gold/30' : 'hover:bg-earth/60'} transition-all rounded-sm`}
            >
              <p className="font-accent text-[10px] text-text-muted tracking-wider uppercase">{item.label}</p>
              <p className="font-heading text-2xl font-bold mt-1 text-gold">{item.count}</p>
            </div>
          ))}
        </div>

        {/* Filters and Search */}
        <div className="bg-earth border border-gold/15 rounded-sm p-6 mb-8 flex flex-col xl:flex-row gap-4 items-center justify-between shadow-lg">
          <div className="flex gap-2 flex-wrap justify-center xl:justify-start">
            {[
              { id: 'contacts', label: 'Contacts' },
              { id: 'bookings', label: 'Bookings' },
              { id: 'donations', label: 'Donations' },
              { id: 'seva', label: 'Volunteers' },
              { id: 'kundali', label: 'Astrology' },
              { id: 'subscribers', label: 'Newsletter' },
              { id: 'gallery', label: 'Manage Gallery' },
              { id: 'videos', label: 'Manage Videos' },
              { id: 'events', label: 'Manage Events' },
              { id: 'products', label: 'Manage Products' },
              { id: 'home_images', label: 'Home Images' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSearchQuery(''); }}
                className={`px-4 py-1.5 rounded-sm font-accent text-[10px] uppercase tracking-wider transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 shadow-[0_0_10px_rgba(139,0,0,0.3)]'
                    : 'bg-void text-lotus/60 border border-gold/15 hover:border-gold/30 hover:text-lotus'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full xl:max-w-xs">
            <input
              type="text"
              placeholder="Search entries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="py-2 px-4 text-sm font-body border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold bg-void text-lotus rounded-sm focus:outline-none w-full"
            />
          </div>
        </div>

        {/* Content List */}
        <div className="space-y-6">
          {loading ? (
            <div className="text-center bg-earth border border-gold/15 rounded-sm py-12">
              <div className="animate-spin w-10 h-10 border-4 border-gold border-t-transparent rounded-full mx-auto mb-3"></div>
              <p className="font-body text-lotus/60">Loading data...</p>
            </div>
          ) : activeTab === 'gallery' ? (
            <div className="space-y-8">
              {/* Add/Edit Photo Form */}
              <div className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 shadow-lg">
                <h3 className="font-heading text-xl text-gold mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
                  {editingPhotoId ? 'Edit Photo Details' : <><Plus size={20} /> Add New Photo to Gallery</>}
                </h3>
                <form onSubmit={handleSubmitPhotoForm} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Photo Title *</label>
                    <input
                      type="text"
                      placeholder="e.g., Maha Havan 2026"
                      value={photoForm.title}
                      onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Image URL *</label>
                    <input
                      type="url"
                      placeholder="e.g., https://images.unsplash.com/..."
                      value={photoForm.image_url}
                      onChange={(e) => setPhotoForm({ ...photoForm, image_url: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Category *</label>
                    <select
                      value={photoForm.category}
                      onChange={(e) => setPhotoForm({ ...photoForm, category: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm bg-void focus:outline-none"
                      required
                    >
                      <option value="Temple">Temple</option>
                      <option value="Festivals">Festivals</option>
                      <option value="Pujas">Pujas</option>
                      <option value="Community">Community</option>
                    </select>
                  </div>
                  <div>
                    <button type="submit" className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] transition-all duration-300 rounded-sm py-2 px-4 uppercase tracking-wider font-accent text-xs flex items-center justify-center gap-2 cursor-pointer">
                      <Image size={14} /> {editingPhotoId ? 'Update Photo' : 'Add Photo'}
                    </button>
                  </div>
                  <div className="md:col-span-2 lg:col-span-4">
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Short Description</label>
                    <input
                      type="text"
                      placeholder="e.g., Beautiful view of the temple sanctum adorned with flowers."
                      value={photoForm.description}
                      onChange={(e) => setPhotoForm({ ...photoForm, description: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                    />
                  </div>
                </form>
                {editingPhotoId && (
                  <button onClick={handleCancelEditPhoto} className="mt-4 px-4 py-1.5 bg-earth hover:bg-earth/80 text-gold border border-gold/20 text-xs font-accent uppercase tracking-wider rounded-sm cursor-pointer transition-colors">
                    Cancel Editing
                  </button>
                )}
              </div>

              {/* Photos List Grid */}
              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredItems.map((item, index) => (
                    <motion.div
                      key={item.id || item._id || index}
                      className="bg-earth border border-gold/15 rounded-sm overflow-hidden flex flex-col justify-between shadow-md hover:border-gold/30 transition-all duration-300"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div>
                        <div className="aspect-video relative overflow-hidden bg-void border-b border-gold/15">
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?w=400'; }}
                          />
                          <span className="absolute top-2 right-2 px-2 py-0.5 bg-crimson text-lotus text-[9px] uppercase font-accent rounded-sm tracking-wider">
                            {item.category}
                          </span>
                        </div>
                        <div className="p-4 space-y-2">
                          <h4 className="font-heading text-base text-gold font-bold truncate">
                            {item.title}
                          </h4>
                          <p className="font-body text-xs text-lotus/70 line-clamp-2">
                            {item.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>
                      <div className="p-4 border-t border-gold/15 bg-void flex gap-2">
                        <button
                          onClick={() => handleStartEditPhoto(item)}
                          className="w-1/2 py-1.5 bg-earth text-gold border border-gold/25 hover:bg-gold/10 hover:border-gold rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                        >
                          Edit Details
                        </button>
                        <button
                          onClick={() => handleDeletePhoto(item.id)}
                          className="w-1/2 py-1.5 bg-void text-crimson border border-crimson/30 hover:bg-crimson/10 hover:border-crimson rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center bg-earth border border-gold/15 rounded-sm py-16">
                  <Image size={48} className="text-gold/30 mx-auto mb-4" />
                  <p className="font-body text-lotus/60 text-lg">
                    No photos found in the gallery.
                  </p>
                </div>
              )}
            </div>
          ) : activeTab === 'videos' ? (
            <div className="space-y-8">
              {/* Add/Edit Video Form */}
              <div className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 shadow-lg">
                <h3 className="font-heading text-xl text-gold mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
                  {editingVideoId ? 'Edit Video Details' : <><Plus size={20} /> Add New YouTube Video</>}
                </h3>
                <form onSubmit={handleSubmitVideoForm} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Video Title *</label>
                    <input
                      type="text"
                      placeholder="e.g., Kali Ashtami Bhajan"
                      value={videoForm.title}
                      onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">YouTube URL / Embed Link *</label>
                    <input
                      type="url"
                      placeholder="e.g., https://www.youtube.com/embed/..."
                      value={videoForm.youtube_url}
                      onChange={(e) => setVideoForm({ ...videoForm, youtube_url: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Category *</label>
                    <select
                      value={videoForm.category}
                      onChange={(e) => setVideoForm({ ...videoForm, category: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm bg-void focus:outline-none"
                      required
                    >
                      <option value="darshan">Darshan</option>
                      <option value="teaching">Teaching</option>
                      <option value="event">Event</option>
                      <option value="bhajan">Bhajan</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-4 justify-between pb-2 h-[38px] border border-gold/25 rounded-sm px-3 bg-void">
                    <span className="text-xs font-accent text-gold uppercase tracking-wider">Set Live?</span>
                    <input
                      type="checkbox"
                      checked={videoForm.is_live}
                      onChange={(e) => setVideoForm({ ...videoForm, is_live: e.target.checked })}
                      className="w-5 h-5 rounded accent-gold cursor-pointer"
                    />
                  </div>
                  <div className="md:col-span-2 lg:col-span-3">
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Short Description</label>
                    <input
                      type="text"
                      placeholder="e.g., Live streaming discourse by Abhishek Gaur Ji."
                      value={videoForm.description}
                      onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <button type="submit" className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] transition-all duration-300 rounded-sm py-2 px-4 uppercase tracking-wider font-accent text-xs flex items-center justify-center gap-2 cursor-pointer">
                      <Video size={14} /> {editingVideoId ? 'Update Video' : 'Add Video'}
                    </button>
                  </div>
                </form>
                {editingVideoId && (
                  <button onClick={handleCancelEditVideo} className="mt-4 px-4 py-1.5 bg-earth hover:bg-earth/80 text-gold border border-gold/20 text-xs font-accent uppercase tracking-wider rounded-sm cursor-pointer transition-colors">
                    Cancel Editing
                  </button>
                )}
              </div>

              {/* Videos List Grid */}
              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredItems.map((item, index) => (
                    <motion.div
                      key={item.id || item._id || index}
                      className="bg-earth border border-gold/15 rounded-sm overflow-hidden flex flex-col justify-between shadow-md hover:border-gold/30 transition-all duration-300"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div>
                        <div className="aspect-video relative bg-black border-b border-gold/15 flex items-center justify-center text-white">
                          {(() => {
                            const embedUrl = normalizeYouTubeEmbedUrl(item.youtube_url);
                            return embedUrl && embedUrl.includes('embed') ? (
                              <iframe
                                src={embedUrl}
                                title={item.title}
                                className="w-full h-full"
                                allowFullScreen
                              ></iframe>
                            ) : (
                              <div className="text-center p-4">
                                <Play size={32} className="mx-auto text-gold mb-2" />
                                <p className="text-[10px] text-gray-400 font-mono break-all">{item.youtube_url}</p>
                              </div>
                            );
                          })()}
                          <span className="absolute top-2 right-2 px-2 py-0.5 bg-gold text-black text-[9px] uppercase font-accent rounded-sm font-bold tracking-wider">
                            {item.category}
                          </span>
                          {item.is_live && (
                            <span className="absolute top-2 left-2 px-2 py-0.5 bg-red-600 text-white text-[9px] uppercase font-accent rounded-sm animate-pulse font-bold tracking-wider">
                              LIVE
                            </span>
                          )}
                        </div>
                        <div className="p-4 space-y-2">
                          <h4 className="font-heading text-base text-gold font-bold truncate">
                            {item.title}
                          </h4>
                          <p className="font-body text-xs text-lotus/70 line-clamp-2">
                            {item.description || 'No description provided.'}
                          </p>
                        </div>
                      </div>
                      <div className="p-4 border-t border-gold/15 bg-void flex gap-2">
                        <button
                          onClick={() => handleStartEditVideo(item)}
                          className="w-1/2 py-1.5 bg-earth text-gold border border-gold/25 hover:bg-gold/10 hover:border-gold rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                        >
                          Edit Details
                        </button>
                        <button
                          onClick={() => handleDeleteVideo(item.id)}
                          className="w-1/2 py-1.5 bg-void text-crimson border border-crimson/30 hover:bg-crimson/10 hover:border-crimson rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center bg-earth border border-gold/15 rounded-sm py-16">
                  <Video size={48} className="text-gold/30 mx-auto mb-4" />
                  <p className="font-body text-lotus/60 text-lg">
                    No videos found in the database.
                  </p>
                </div>
              )}
            </div>
          ) : activeTab === 'events' ? (
            <div className="space-y-8">
              {/* Event Registrations Modal */}
              {selectedEventForRegistrations && (
                <div className="fixed inset-0 bg-void/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-earth border border-gold/20 rounded-sm p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-2xl relative">
                    <button 
                      onClick={() => setSelectedEventForRegistrations(null)}
                      className="absolute top-4 right-4 text-lotus/60 hover:text-gold transition-colors cursor-pointer"
                    >
                      <X size={20} />
                    </button>
                    <h3 className="font-heading text-2xl text-gold mb-2">
                      Registrations for Event
                    </h3>
                    <p className="font-body text-lotus/80 text-sm mb-6 uppercase tracking-wider font-accent text-gold/80">
                      {selectedEventForRegistrations.title}
                    </p>

                    {loadingRegistrations ? (
                      <div className="text-center py-12">
                        <div className="animate-spin w-8 h-8 border-4 border-gold border-t-transparent rounded-full mx-auto mb-3"></div>
                        <p className="font-body text-lotus/60 text-sm">Loading registrations...</p>
                      </div>
                    ) : registrationsList.length > 0 ? (
                      <div className="space-y-4">
                        <div className="font-accent text-xs text-gold uppercase tracking-wider mb-2 border-b border-gold/15 pb-2">
                          Total Registrants: {registrationsList.length}
                        </div>
                        <div className="divide-y divide-gold/10">
                          {registrationsList.map((reg, idx) => (
                            <div key={reg.id || idx} className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-2">
                              <div className="space-y-1">
                                <h4 className="font-body text-lotus font-bold text-base">{reg.name}</h4>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-lotus/60">
                                  <span className="flex items-center gap-1"><Mail size={12} /> {reg.email}</span>
                                  <span className="flex items-center gap-1"><Phone size={12} /> {reg.phone}</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-accent text-gold uppercase tracking-wider font-bold">
                                  {reg.num_attendees} {reg.num_attendees === 1 ? 'Attendee' : 'Attendees'}
                                </div>
                                <div className="text-[10px] text-lotus/40">
                                  Registered: {new Date(reg.created_at).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 text-lotus/60 italic font-body">
                        No devotees have registered for this event yet.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Add/Edit Event Form */}
              <div className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 shadow-lg">
                <h3 className="font-heading text-xl text-gold mb-4 flex items-center gap-2 border-b border-gold/20 pb-2">
                  {editingEventId ? 'Edit Event Details' : <><Plus size={20} /> Create New Sacred Event</>}
                </h3>
                <form onSubmit={handleSubmitEventForm} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Event Title *</label>
                    <input
                      type="text"
                      placeholder="e.g., Durga Ashtami Mahapuja"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Category *</label>
                    <select
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm bg-void focus:outline-none"
                      required
                    >
                      <option value="Festival">Festival</option>
                      <option value="Havan">Havan</option>
                      <option value="Retreat">Retreat</option>
                      <option value="Discourse">Discourse</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Date *</label>
                    <input
                      type="date"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Time *</label>
                    <input
                      type="text"
                      placeholder="e.g., 6:00 AM - 9:00 AM"
                      value={eventForm.time}
                      onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Location *</label>
                    <input
                      type="text"
                      placeholder="e.g., Main Temple Hall"
                      value={eventForm.location}
                      onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Image URL</label>
                    <input
                      type="url"
                      placeholder="Image address (optional)"
                      value={eventForm.image_url}
                      onChange={(e) => setEventForm({ ...eventForm, image_url: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-accent text-gold uppercase tracking-wider mb-1 block">Event Description *</label>
                    <textarea
                      placeholder="Describe the rituals, requirements and benefits..."
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm h-[38px] focus:outline-none resize-none"
                      required
                    />
                  </div>
                  <div>
                    <button type="submit" className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] transition-all duration-300 rounded-sm py-2 px-4 uppercase tracking-wider font-accent text-xs flex items-center justify-center gap-2 cursor-pointer h-[38px]">
                      <Calendar size={14} /> {editingEventId ? 'Update Event' : 'Create Event'}
                    </button>
                  </div>
                </form>
                {editingEventId && (
                  <button onClick={handleCancelEditEvent} className="mt-4 px-4 py-1.5 bg-earth hover:bg-earth/80 text-gold border border-gold/20 text-xs font-accent uppercase tracking-wider rounded-sm cursor-pointer transition-colors">
                    Cancel Editing
                  </button>
                )}
              </div>

              {/* Events Grid List */}
              {eventsList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {eventsList.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="bg-earth border border-gold/15 rounded-sm overflow-hidden flex flex-col justify-between shadow-md hover:border-gold/35 transition-all"
                    >
                      <div>
                        <div className="aspect-video relative overflow-hidden bg-void">
                          <img
                            src={item.image_url || 'https://images.unsplash.com/photo-1606298855672-3efb63017be8'}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          />
                          <div className="absolute top-3 left-3 bg-gold text-void px-2.5 py-0.5 font-accent text-[9px] uppercase tracking-wider rounded-sm font-bold">
                            {item.category}
                          </div>
                        </div>
                        <div className="p-5 space-y-3">
                          <h4 className="font-heading text-lg text-gold font-bold line-clamp-1">
                            {item.title}
                          </h4>
                          <div className="space-y-1 font-body text-xs text-lotus/75">
                            <p><strong>Date:</strong> {item.date}</p>
                            <p><strong>Time:</strong> {item.time}</p>
                            <p><strong>Location:</strong> {item.location}</p>
                          </div>
                          <p className="font-body text-xs text-lotus/60 line-clamp-3">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <div className="p-4 border-t border-gold/15 bg-void flex flex-col gap-2">
                        <button
                          onClick={() => handleViewRegistrations(item)}
                          className="w-full py-1.5 bg-earth text-gold border border-gold/25 hover:bg-gold/10 hover:border-gold rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                        >
                          <Users size={12} /> View Registrations
                        </button>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStartEditEvent(item)}
                            className="w-1/2 py-1.5 bg-earth text-gold border border-gold/25 hover:bg-gold/10 hover:border-gold rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(item.id)}
                            className="w-1/2 py-1.5 bg-void text-crimson border border-crimson/30 hover:bg-crimson/10 hover:border-crimson rounded-sm text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer font-accent uppercase tracking-wider"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center bg-earth border border-gold/15 rounded-sm py-16">
                  <Calendar size={48} className="text-gold/30 mx-auto mb-4" />
                  <p className="font-body text-lotus/60 text-lg">
                    No events found in the database.
                  </p>
                </div>
              )}
            </div>
          ) : activeTab === 'home_images' ? (
            <div className="space-y-8">
              <div className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 shadow-lg">
                <h3 className="font-heading text-xl text-gold mb-6 border-b border-gold/20 pb-2">
                  Manage Home Page Background Images
                </h3>
                <form onSubmit={handleSubmitHomeImages} className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Hero Background */}
                    <div className="space-y-3">
                      <label className="text-xs font-accent text-gold uppercase tracking-wider block">Hero Section Background *</label>
                      <input
                        type="url"
                        placeholder="Hero Section Image URL"
                        value={homeImagesForm.hero_bg}
                        onChange={(e) => setHomeImagesForm({ ...homeImagesForm, hero_bg: e.target.value })}
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                        required
                      />
                      <div className="aspect-video bg-void border border-gold/10 rounded-sm overflow-hidden relative">
                        {homeImagesForm.hero_bg ? (
                          <img src={homeImagesForm.hero_bg} alt="Hero Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-lotus/40 text-xs">No image provided</div>
                        )}
                      </div>
                    </div>

                    {/* About Guru Image */}
                    <div className="space-y-3">
                      <label className="text-xs font-accent text-gold uppercase tracking-wider block">About Peethadheeshwar Image *</label>
                      <input
                        type="url"
                        placeholder="Guru Image URL"
                        value={homeImagesForm.about_guru}
                        onChange={(e) => setHomeImagesForm({ ...homeImagesForm, about_guru: e.target.value })}
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                        required
                      />
                      <div className="aspect-video bg-void border border-gold/10 rounded-sm overflow-hidden relative">
                        {homeImagesForm.about_guru ? (
                          <img src={homeImagesForm.about_guru} alt="Guru Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-lotus/40 text-xs">No image provided</div>
                        )}
                      </div>
                    </div>

                    {/* Seva CTA Background */}
                    <div className="space-y-3">
                      <label className="text-xs font-accent text-gold uppercase tracking-wider block">Seva CTA Background *</label>
                      <input
                        type="url"
                        placeholder="Seva CTA Background Image URL"
                        value={homeImagesForm.seva_bg}
                        onChange={(e) => setHomeImagesForm({ ...homeImagesForm, seva_bg: e.target.value })}
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all duration-300 font-body text-sm focus:outline-none"
                        required
                      />
                      <div className="aspect-video bg-void border border-gold/10 rounded-sm overflow-hidden relative">
                        {homeImagesForm.seva_bg ? (
                          <img src={homeImagesForm.seva_bg} alt="Seva Preview" className="w-full h-full object-cover animate-fade-in" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-lotus/40 text-xs">No image provided</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-gold/15">
                    <button
                      type="submit"
                      disabled={savingHomeImages}
                      className="px-6 py-2.5 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm uppercase tracking-widest font-accent text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {savingHomeImages ? 'Saving Settings...' : 'Save Settings'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : activeTab === 'products' ? (
            <div className="space-y-8">
              {/* Product Form */}
              <div className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 shadow-lg">
                <h3 className="font-heading text-xl text-gold mb-6 border-b border-gold/20 pb-2">
                  {editingProductId ? 'Edit Shop Product' : 'Add New Shop Product'}
                </h3>
                <form onSubmit={handleSubmitProductForm} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                  <div className="space-y-1">
                    <label className="text-[10px] font-accent text-gold uppercase tracking-wider">Product Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Ek Mukhi Rudraksh"
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all font-body text-sm focus:outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-accent text-gold uppercase tracking-wider">Price (INR) *</label>
                    <input
                      type="number"
                      placeholder="e.g. 5100"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all font-body text-sm focus:outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-accent text-gold uppercase tracking-wider">Category *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all font-body text-sm focus:outline-none"
                      required
                    >
                      <option value="Rudraksh">Rudraksh</option>
                      <option value="Malas">Malas</option>
                      <option value="Gemstones">Gemstones</option>
                      <option value="Yantras & Idols">Yantras & Idols</option>
                    </select>
                  </div>

                  <div className="space-y-1 md:col-span-2 lg:col-span-3">
                    <label className="text-[10px] font-accent text-gold uppercase tracking-wider">Product Image URL *</label>
                    <input
                      type="url"
                      placeholder="Product Image URL (Unsplash or static URL)"
                      value={productForm.image_url}
                      onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all font-body text-sm focus:outline-none"
                      required
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2 lg:col-span-3">
                    <label className="text-[10px] font-accent text-gold uppercase tracking-wider">Description *</label>
                    <textarea
                      placeholder="Product description and details..."
                      rows={3}
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-3 py-2 transition-all font-body text-sm focus:outline-none resize-none"
                      required
                    />
                  </div>

                  <div className="flex gap-2.5 pt-2 md:col-span-2 lg:col-span-3">
                    <button
                      type="submit"
                      disabled={submittingProduct}
                      className="px-6 py-2 bg-gradient-to-r from-gold to-[#A6752D] text-void border border-gold/50 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 font-accent text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                    >
                      {submittingProduct && <Loader2 size={12} className="animate-spin text-void" />}
                      {editingProductId ? 'Update Product' : 'Add Product'}
                    </button>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={handleCancelEditProduct}
                        className="px-6 py-2 bg-earth hover:bg-earth/80 text-lotus/85 border border-gold/20 font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Products List Grid */}
              <div className="space-y-4">
                <h3 className="font-heading text-xl text-gold border-b border-gold/20 pb-2 flex items-center gap-2">
                  <span>🕉</span> Existing Products ({productsList.length})
                </h3>

                {productsList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {productsList.map((prod) => (
                      <motion.div
                        key={prod.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-earth border border-gold/15 hover:border-gold/30 transition-all rounded-sm overflow-hidden flex flex-col justify-between shadow-md"
                      >
                        <div className="h-40 w-full overflow-hidden bg-void/50 border-b border-gold/10 relative">
                          <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                          <span className="absolute top-2 left-2 bg-void/90 border border-gold/30 text-gold text-[9px] uppercase font-accent tracking-wider px-2 py-0.5 rounded-sm">
                            {prod.category}
                          </span>
                        </div>
                        <div className="p-4 flex-grow flex flex-col justify-between space-y-4">
                          <div>
                            <h4 className="font-heading text-lotus text-base font-bold line-clamp-1">{prod.name}</h4>
                            <p className="font-mono text-gold-light text-sm font-semibold mt-1">₹{prod.price.toLocaleString("en-IN")}</p>
                            <p className="font-body text-lotus/60 text-xs mt-2 line-clamp-3 leading-relaxed">{prod.description}</p>
                          </div>
                          <div className="flex gap-2 pt-2 border-t border-gold/10">
                            <button
                              onClick={() => handleStartEditProduct(prod)}
                              className="px-4 py-1.5 bg-earth hover:bg-earth/80 text-gold border border-gold/20 hover:border-gold/45 rounded-sm font-accent text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="px-4 py-1.5 bg-void hover:bg-red-950/20 text-crimson hover:text-red-400 border border-crimson/30 hover:border-crimson/60 rounded-sm font-accent text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center bg-earth border border-gold/15 rounded-sm py-16">
                    <p className="font-body text-lotus/60 text-lg">No products found in the database.</p>
                  </div>
                )}
              </div>
            </div>
          ) : filteredItems.length > 0 ? (
            <div className="grid gap-6">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id || item._id || index}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-earth border border-gold/15 rounded-sm p-6 md:p-8 flex flex-col md:flex-row justify-between gap-6 shadow-md hover:border-gold/25 transition-all"
                >
                  <div className="space-y-3 flex-1">
                    {/* Entry Header Info */}
                    <div className="flex items-center gap-3">
                      <span className="font-accent text-[9px] px-2.5 py-1 bg-void text-gold border border-gold/25 rounded-sm font-semibold tracking-wider">
                        {activeTab.toUpperCase()}
                      </span>
                      <span className="font-body text-xs text-lotus/50 flex items-center gap-1">
                        <Calendar size={12} className="text-gold" /> {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>

                    {/* Main Devotee Profile */}
                    <h3 className="font-heading text-xl text-lotus flex items-center gap-2">
                      <User size={18} className="text-gold" /> 
                      {item.name || item.devotee_name || item.donor_name || 'Anonymous Subscriber'}
                    </h3>

                    {/* Specific Details depending on Active Tab */}
                    <div className="font-body text-lotus/85 text-base space-y-1">
                      {activeTab === 'contacts' && (
                        <>
                          <p><strong className="text-gold font-accent text-xs tracking-wider uppercase block mt-1">Subject</strong> {item.subject}</p>
                          <p className="bg-void p-3 rounded-sm border-l-2 border-gold/50 text-sm italic mt-2 font-body text-lotus/90 leading-relaxed">
                            "{item.message}"
                          </p>
                        </>
                      )}
                      
                      {activeTab === 'bookings' && (
                        <>
                          <p><strong>Puja Name:</strong> {item.puja_name}</p>
                          <p><strong>Puja Dakshina:</strong> ₹{item.puja_amount}</p>
                          {item.devotee_address && <p><strong>Address:</strong> {item.devotee_address}</p>}
                          {item.special_instructions && (
                            <p className="bg-void p-3 rounded-sm border-l-2 border-gold/50 text-sm mt-2 text-lotus/90 leading-relaxed">
                              <strong>Dedications:</strong> "{item.special_instructions}"
                            </p>
                          )}
                        </>
                      )}

                      {activeTab === 'donations' && (
                        <>
                          <p><strong>Donation Amount:</strong> <strong className="text-gold text-lg">₹{item.amount}</strong></p>
                          <p><strong>Purpose:</strong> {item.purpose}</p>
                          <p><strong>Payment Status:</strong> <span className="text-emerald-500 font-bold">{item.status || 'Success'}</span></p>
                        </>
                      )}

                      {activeTab === 'seva' && (
                        <>
                          <p><strong>Seva Area:</strong> {item.seva_area || item.seva_type}</p>
                          <p><strong>Skills:</strong> {item.skills || 'N/A'}</p>
                          <p><strong>City:</strong> {item.city || 'N/A'}</p>
                          <p><strong>Availability:</strong> {item.availability}</p>
                          {item.message && (
                            <p className="bg-void p-3 rounded-sm border-l-2 border-gold/50 text-sm mt-2 text-lotus/90 leading-relaxed">
                              <strong>Message:</strong> "{item.message}"
                            </p>
                          )}
                        </>
                      )}

                      {activeTab === 'kundali' && (
                        <>
                          {item.request_type === 'milan' || item.boy_name ? (
                            <div className="space-y-2">
                              <p><strong className="text-gold font-accent text-xs tracking-wider uppercase block mb-1">Kundali Milan (Matchmaking) Request</strong></p>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-void p-3 border border-gold/10 rounded-sm text-sm">
                                  <p className="text-gold font-accent text-[10px] tracking-wider mb-2 uppercase">Boy's Details</p>
                                  <p><strong>Boy's Name:</strong> {item.boy_name}</p>
                                  <p><strong>Birth Date:</strong> {item.boy_dob}</p>
                                  <p><strong>Birth Time:</strong> {item.boy_time}</p>
                                  <p><strong>Birth Place:</strong> {item.boy_place}</p>
                                </div>
                                <div className="bg-void p-3 border border-gold/10 rounded-sm text-sm">
                                  <p className="text-gold font-accent text-[10px] tracking-wider mb-2 uppercase">Girl's Details</p>
                                  <p><strong>Girl's Name:</strong> {item.girl_name}</p>
                                  <p><strong>Birth Date:</strong> {item.girl_dob}</p>
                                  <p><strong>Birth Time:</strong> {item.girl_time}</p>
                                  <p><strong>Birth Place:</strong> {item.girl_place}</p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p><strong>Birth Date & Time:</strong> {item.date_of_birth} @ {item.time_of_birth}</p>
                              <p><strong>Birth Place:</strong> {item.place_of_birth}</p>
                              <p><strong>Gender:</strong> {item.gender}</p>
                              <p><strong>Service Type:</strong> {item.request_type ? item.request_type.toUpperCase() : 'KUNDALI'}</p>
                            </>
                          )}
                        </>
                      )}

                      {activeTab === 'subscribers' && (
                        <p><strong>Newsletter Email:</strong> {item.email}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions Column (Getting in Contact with Devotee) */}
                  {(item.email || item.devotee_email || item.donor_email) && (
                    <div className="flex flex-row md:flex-col justify-start md:justify-center items-center gap-3 border-t md:border-t-0 md:border-l border-gold/15 pt-4 md:pt-0 md:pl-6 min-w-[160px]">
                      <p className="font-accent text-[10px] text-text-muted uppercase tracking-wider mb-1 hidden md:block text-center w-full">
                        Quick Contact
                      </p>

                      {/* Email Link */}
                      {(item.email || item.devotee_email || item.donor_email) && (
                        <a 
                          href={getMailTo(
                            item.email || item.devotee_email || item.donor_email, 
                            `Response from Jassowala Dham Temple`, 
                            `Hari Om,\n\nWe received your request regarding ${activeTab === 'bookings' ? 'your Puja Booking' : activeTab === 'seva' ? 'Seva registration' : activeTab === 'kundali' ? 'your Kundali birth chart request' : 'your contact submission'}.\n\n`
                          )}
                          className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] transition-all duration-300 rounded-sm py-2 text-xs flex items-center justify-center gap-1.5 text-center cursor-pointer font-accent uppercase tracking-wider"
                        >
                          <Mail size={12} /> Email Client
                        </a>
                      )}
                      
                      {/* Phone/Call Link */}
                      {(item.phone || item.devotee_phone || item.donor_phone) && (
                        <>
                          <a 
                            href={getTel(item.phone || item.devotee_phone || item.donor_phone)}
                            className="w-full bg-earth text-gold border border-gold/25 hover:bg-gold/10 hover:border-gold rounded-sm py-2 text-xs flex items-center justify-center gap-1.5 text-center cursor-pointer font-accent uppercase tracking-wider"
                          >
                            <Phone size={12} /> Call Client
                          </a>
                          
                          <a 
                            href={getWhatsApp(
                              item.phone || item.devotee_phone || item.donor_phone, 
                              `Hari Om, this is Pt. Abhishek Gaur Ji from Jassowala Dham. We received your query on our website...`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-void text-green-500 border border-green-500/30 hover:bg-green-500/10 hover:border-green-500 rounded-sm py-2 text-xs flex items-center justify-center gap-1.5 text-center cursor-pointer font-accent uppercase tracking-wider"
                          >
                            WhatsApp
                          </a>
                        </>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center bg-earth border border-gold/15 rounded-sm py-16">
              <BookOpen size={48} className="text-gold/30 mx-auto mb-4" />
              <p className="font-body text-lotus/60 text-lg">
                No entries found matching "{searchQuery}" under this category.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
