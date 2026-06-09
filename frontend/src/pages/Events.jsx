import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, MapPin, X, Loader2, CheckCircle, Users, Mail, Phone, User } from "lucide-react";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  
  // Registration Modal State
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    num_attendees: 1
  });

  const fetchEvents = useCallback(async () => {
    try {
      const response = await endpoints.getEvents();
      setEvents(response.data.events || []);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching events:", error);
      }
      toast.error("Failed to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // Pre-fill user data when modal opens if logged in
  const openRegisterModal = (event) => {
    const cached = localStorage.getItem("devotee_user");
    if (cached) {
      const user = JSON.parse(cached);
      setRegForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        num_attendees: 1
      });
    } else {
      setRegForm({
        name: "",
        email: "",
        phone: "",
        num_attendees: 1
      });
    }
    setSelectedEvent(event);
  };

  const closeRegisterModal = () => {
    setSelectedEvent(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    if (name === "phone") {
      finalValue = value.replace(/\D/g, "").slice(0, 10);
    }
    setRegForm(prev => ({
      ...prev,
      [name]: name === "num_attendees" ? parseInt(finalValue) || 1 : finalValue
    }));
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEvent) return;
    if (regForm.phone.length !== 10) {
      toast.error("Mobile number must be exactly 10 digits.");
      return;
    }

    setIsRegistering(true);
    try {
      await endpoints.registerEvent(selectedEvent.id, {
        name: regForm.name,
        email: regForm.email,
        phone: regForm.phone,
        num_attendees: regForm.num_attendees
      });
      toast.success(`Successfully registered for ${selectedEvent.title}!`);
      closeRegisterModal();
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error registering for event:", error);
      }
      toast.error(error.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  const filteredEvents =
    filter === "All"
      ? events
      : events.filter((event) => event.category === filter);

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  };

  return (
    <div className="bg-void pt-20 text-lotus min-h-screen">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/d3a650fb492e8166a25e4417b8e448aae22f7888ba3f4354c6884247b955fadf.png"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-void/70"></div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="relative z-10 text-center px-6"
        >
          <p className="font-accent text-gold text-sm uppercase tracking-widest mb-4">
            Home / Events
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Sacred Calendar
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Upcoming Events & Festivals
          </p>
        </motion.div>
      </section>

      {/* Filter Bar */}
      <section className="py-8 px-6 md:px-12 lg:px-24 bg-earth border-b border-gold/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-4 justify-center">
            {["All", "Festival", "Havan", "Retreat", "Discourse"].map(
              (category) => (
                <button
                  key={category}
                  onClick={() => setFilter(category)}
                  data-testid={`filter-${category.toLowerCase()}`}
                  className={`px-6 py-2 rounded-full font-accent text-sm uppercase tracking-widest transition-all duration-300 ${
                    filter === category
                      ? "bg-gold text-void animate-pulse-slow"
                      : "bg-transparent border border-gold/30 text-gold hover:border-gold"
                  }`}
                >
                  {category}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="w-12 h-12 border-4 border-gold/20 border-t-gold rounded-full animate-spin"></div>
              <p className="font-accent text-gold text-sm uppercase tracking-widest">Loading sacred calendar...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-body text-lotus/60 text-lg">
                No events found in this category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  data-testid={`event-card-${index}`}
                  className="bg-earth border border-gold/10 rounded-sm overflow-hidden hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-56 overflow-hidden image-hover">
                      <img
                        src={
                          event.image_url ||
                          "https://images.unsplash.com/photo-1606298855672-3efb63017be8"
                        }
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-4 left-4 bg-gold text-void px-3 py-1 font-accent text-xs uppercase tracking-widest rounded-sm">
                        {event.date}
                      </div>
                      <div className="absolute top-4 right-4 bg-crimson text-lotus px-3 py-1 font-accent text-xs uppercase tracking-widest rounded-sm">
                        {event.category}
                      </div>
                    </div>
                    <div className="p-6 space-y-4">
                      <h3 className="font-heading text-xl text-lotus">
                        {event.title}
                      </h3>
                      <p className="font-body text-lotus/70 text-sm leading-relaxed line-clamp-4">
                        {event.description}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 pt-0 space-y-4">
                    {event.location && (
                      <div className="flex items-center gap-2 text-lotus/60 text-xs">
                        <MapPin size={14} className="text-gold" />
                        <span className="font-body">{event.location}</span>
                      </div>
                    )}
                    <button
                      onClick={() => openRegisterModal(event)}
                      data-testid={`event-register-${index}`}
                      className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] hover:text-white transition-all duration-300 rounded-sm px-6 py-2.5 uppercase tracking-widest font-accent text-xs"
                    >
                      Attend Event
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Registration Modal Overlay */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="modal-overlay">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="registration-modal relative w-full max-w-lg bg-earth border border-gold/20 p-8 rounded-sm shadow-2xl overflow-y-auto max-h-[90vh] z-50 text-lotus"
            >
              {/* Close Button */}
              <button
                onClick={closeRegisterModal}
                className="absolute top-4 right-4 text-lotus/60 hover:text-gold transition-colors"
              >
                <X size={24} />
              </button>

              <div className="space-y-6">
                <div>
                  <span className="font-accent text-gold text-xs uppercase tracking-widest">Event Registration</span>
                  <h3 className="font-heading text-2xl text-lotus mt-1">{selectedEvent.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-lotus/60 mt-2">
                    <span className="flex items-center gap-1"><Calendar size={12} className="text-gold" /> {selectedEvent.date}</span>
                    {selectedEvent.location && <span className="flex items-center gap-1"><MapPin size={12} className="text-gold" /> {selectedEvent.location}</span>}
                  </div>
                </div>

                <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-4 border-t border-gold/10">
                  <div>
                    <label className="block font-accent text-gold text-xs uppercase tracking-widest mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60"><User size={16} /></span>
                      <input
                        type="text"
                        name="name"
                        value={regForm.name}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-void border border-gold/20 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-10 pr-4 py-2.5 transition-all duration-300 font-body text-sm"
                        placeholder="Your full name"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-xs uppercase tracking-widest mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60"><Mail size={16} /></span>
                      <input
                        type="email"
                        name="email"
                        value={regForm.email}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-void border border-gold/20 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-10 pr-4 py-2.5 transition-all duration-300 font-body text-sm"
                        placeholder="yourname@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-xs uppercase tracking-widest mb-1.5">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60"><Phone size={16} /></span>
                      <input
                        type="tel"
                        name="phone"
                        value={regForm.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-void border border-gold/20 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-10 pr-4 py-2.5 transition-all duration-300 font-body text-sm"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-xs uppercase tracking-widest mb-1.5">
                      Number of Attendees *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60"><Users size={16} /></span>
                      <input
                        type="number"
                        name="num_attendees"
                        min="1"
                        max="10"
                        value={regForm.num_attendees}
                        onChange={handleInputChange}
                        required
                        className="w-full bg-void border border-gold/20 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-10 pr-4 py-2.5 transition-all duration-300 font-body text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm py-3 uppercase tracking-widest font-accent text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
                  >
                    {isRegistering ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Registering...
                      </>
                    ) : (
                      "Confirm Registration"
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Events;
