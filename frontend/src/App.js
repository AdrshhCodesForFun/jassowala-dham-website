import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Loading from './components/Loading';
import { Toaster } from 'sonner';
import './App.css';

// Lazy load pages
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Events = lazy(() => import('./pages/Events'));
const PujaBooking = lazy(() => import('./pages/PujaBooking'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Teachings = lazy(() => import('./pages/Teachings'));
const TeachingDetail = lazy(() => import('./pages/TeachingDetail'));
const LiveDarshan = lazy(() => import('./pages/LiveDarshan'));
const Seva = lazy(() => import('./pages/Seva'));
const Kundali = lazy(() => import('./pages/Kundali'));
const Contact = lazy(() => import('./pages/Contact'));
const Shop = lazy(() => import('./pages/Shop'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const DevoteeDashboard = lazy(() => import('./pages/DevoteeDashboard'));

// Scroll to top component on route changes
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    // Show loading screen for 1.2s
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Initialize Lenis smooth scrolling - runs once on mount
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: "vertical",
      smooth: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  if (initialLoading) {
    return <Loading />;
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="App">
        <Navigation />
        <Suspense fallback={<Loading />}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/events" element={<Events />} />
              <Route path="/puja-booking" element={<PujaBooking />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/teachings/:id" element={<TeachingDetail />} />
              <Route path="/teachings" element={<Teachings />} />
              <Route path="/live-darshan" element={<LiveDarshan />} />
              <Route path="/seva" element={<Seva />} />
              <Route path="/kundali" element={<Kundali />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/my-bookings" element={<DevoteeDashboard />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
        <Footer />
        <Toaster position="top-center" richColors />
      </div>
    </BrowserRouter>
  );
}

export default App;
