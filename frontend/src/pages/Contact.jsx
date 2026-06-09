import React, { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock, CheckCircle, Loader2 } from "lucide-react";
import { CONTACT } from "../constants/testIds";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    if (e.target.name === "phone") {
      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, phone: value });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.phone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    setLoading(true);

    try {
      await endpoints.submitContact(formData);
      setSuccess(true);
      toast.success("Message sent successfully!");
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Contact form error:", error);
      }
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  };

  if (success) {
    return (
      <div className="bg-void pt-20 min-h-screen flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6 max-w-md"
        >
          <CheckCircle size={80} className="text-gold mx-auto" />
          <h2 className="font-heading text-4xl text-lotus">
            Message Sent!
          </h2>
          <p className="font-body text-lotus/70 text-lg">
            Thank you for reaching out. We will get back to you soon.
          </p>
          <p className="font-body text-lotus/70 text-sm">Jai Maa Kali 🕉</p>
          <button
            onClick={() => {
              setSuccess(false);
              setFormData({
                name: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
              });
            }}
            className="bg-gold text-void px-8 py-3 rounded-sm font-accent text-sm uppercase tracking-widest hover:bg-gold-light transition-colors duration-300"
          >
            Send Another Message
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-void pt-20 text-lotus">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1606298855672-3efb63017be8"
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
            Home / Contact
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Find Us
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Reach the Sacred Abode
          </p>
        </motion.div>
      </section>

      {/* Contact Cards */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <MapPin size={32} />,
                title: "Address",
                content: [
                  "Jassowala Dham",
                  "Near Sacred Kund",
                  "Road, Herbertpur, Jassowala",
                  "Uttarakhand - 248142",
                ],
              },
              {
                icon: <Phone size={32} />,
                title: "Phone & WhatsApp",
                content: [
                  "+91 98765 43210",
                  "Available: 8 AM - 8 PM IST",
                ],
              },
              {
                icon: <Mail size={32} />,
                title: "Email",
                content: [
                  "contact@jassowala.org",
                  "info@jassowala.org",
                  "We respond within 24 hours",
                ],
              },
            ].map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-void border border-gold/10 rounded-sm p-8 text-center hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="w-16 h-16 rounded-full border-2 border-gold flex items-center justify-center mx-auto mb-6">
                  <div className="text-gold">{card.icon}</div>
                </div>
                <h3 className="font-heading text-xl text-lotus mb-4">
                  {card.title}
                </h3>
                <div className="space-y-2">
                  {card.content.map((line) => (
                    <p key={`${card.title}-${line}`} className="font-body text-lotus/70 text-sm">
                      {line}
                    </p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
              className="space-y-8"
            >
              <div>
                <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                  Send Us a Message
                </h2>
                <p className="font-body text-lotus/70 text-lg">
                  Have a question or want to know more about our services? We're here to help.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    data-testid={CONTACT.nameInput}
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-earth border border-void focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      data-testid={CONTACT.emailInput}
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-earth border border-void focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      data-testid={CONTACT.phoneInput}
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full bg-earth border border-void focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Subject *
                  </label>
                  <select
                    name="subject"
                    data-testid={CONTACT.subjectSelect}
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full bg-earth border border-void focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  >
                    <option value="">Select a subject</option>
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Puja Booking">Puja Booking</option>
                    <option value="Seva">Volunteer / Seva</option>
                    <option value="Kundali">Kundali Services</option>
                    <option value="Media">Media Inquiry</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Message *
                  </label>
                  <textarea
                    name="message"
                    data-testid={CONTACT.messageInput}
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="5"
                    className="w-full bg-earth border border-void focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>

                <button
                  type="submit"
                  data-testid={CONTACT.submitButton}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-4 uppercase tracking-widest font-accent text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>
              </form>
            </motion.div>

            {/* Location Section */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
              className="space-y-8"
            >
              <div>
                <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                  Location
                </h2>
                <p className="font-body text-lotus/70 text-lg">
                  Visit us for darshan and spiritual guidance
                </p>
              </div>

              {/* Styled Google Maps Iframe */}
              <div className="relative h-96 bg-earth border-2 border-gold/20 rounded-sm overflow-hidden shadow-2xl group hover:border-gold/40 transition-colors duration-300">
                <iframe
                  title="Jassowala Dham Location Map"
                  src="https://maps.google.com/maps?q=Mahakali%20shiv%20shakti%20sidh%20peth%20jassowaladhaam%20Jassowala&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0 opacity-80 group-hover:opacity-100 transition-opacity"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
                <a 
                  href="https://maps.app.goo.gl/tdE4Aaa9d8CBRSoc7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-4 right-4 bg-crimson border border-gold/30 text-lotus font-accent text-xs uppercase tracking-widest px-4 py-2 rounded-sm shadow-lg hover:border-gold/60 transition-all duration-300 flex items-center gap-1.5 z-10"
                >
                  <span>📍</span> Open in Google Maps
                </a>
              </div>

              {/* Visiting Hours */}
              <div className="bg-earth border border-gold/10 rounded-sm p-8 space-y-4">
                <div className="flex items-center gap-3 mb-4">
                  <Clock size={24} className="text-gold" />
                  <h3 className="font-heading text-xl text-lotus">
                    Visiting Hours
                  </h3>
                </div>
                <div className="space-y-3 font-body text-lotus/70 text-sm">
                  <div className="flex justify-between pb-2 border-b border-gold/10">
                    <span>Monday - Friday</span>
                    <span className="text-gold">6:00 AM - 8:00 PM</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-gold/10">
                    <span>Saturday - Sunday</span>
                    <span className="text-gold">5:00 AM - 9:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Festival Days</span>
                    <span className="text-gold">24 Hours</span>
                  </div>
                </div>
              </div>

              {/* How to Reach */}
              <div className="bg-earth border border-gold/10 rounded-sm p-8">
                <h3 className="font-heading text-xl text-lotus mb-4">
                  How to Reach
                </h3>
                <div className="space-y-3 font-body text-lotus/70 text-sm">
                  <p>
                    <span className="text-gold">From Airport:</span> 45 minutes by taxi
                  </p>
                  <p>
                    <span className="text-gold">From Railway Station:</span> 20 minutes by auto
                  </p>
                  <p>
                    <span className="text-gold">By Bus:</span> Regular buses available from city center
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
