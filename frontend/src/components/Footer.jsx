import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Youtube, Instagram, Facebook, Phone } from "lucide-react";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await endpoints.subscribeNewsletter({ email });
      toast.success("Subscribed successfully! Thank you.");
      setEmail("");
    } catch (err) {
      toast.error("Failed to subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-void border-t border-gold/10 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <img
          src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/8624c9095af015d651b45aacab3f2858beb83a90b90752a6037824f12658e819.png"
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 py-16">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Logo & Tagline */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full border-2 border-gold flex items-center justify-center animate-spin-slow">
                <span className="text-gold text-2xl">ॐ</span>
              </div>
              <h3 className="font-heading text-gold text-xl">Jassowala Dham</h3>
            </div>
            <p className="font-body text-lotus/70 italic text-sm leading-relaxed">
              Where the Eternal Fire Never Dies
            </p>
            <p className="font-body text-lotus/60 text-sm leading-relaxed">
              A Living Tradition of Tantric Devotion and Maa Kali's Grace
            </p>
            
            {/* Newsletter Form */}
            <div className="pt-2">
              <h5 className="font-accent text-gold text-xs uppercase tracking-widest mb-2">Newsletter</h5>
              <form onSubmit={handleNewsletterSubmit} className="flex border border-gold/25 rounded-sm overflow-hidden focus-within:border-gold transition-colors duration-300">
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-void/80 px-3 py-2 text-xs text-lotus w-full outline-none placeholder-text-muted/50"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-gold hover:bg-gold-light text-void text-xs font-accent uppercase tracking-widest px-4 py-2 font-bold transition-all duration-300 disabled:opacity-50"
                >
                  {submitting ? "..." : "Join"}
                </button>
              </form>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-gold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/about"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Events
                </Link>
              </li>
              <li>
                <Link
                  to="/teachings"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Teachings
                </Link>
              </li>
              <li>
                <Link
                  to="/gallery"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Gallery
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="font-body text-lotus/40 hover:text-gold transition-colors duration-300 text-xs"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-heading text-gold text-lg mb-4">Services</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/puja-booking"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Puja Booking
                </Link>
              </li>
              <li>
                <Link
                  to="/live-darshan"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Live Darshan
                </Link>
              </li>
              <li>
                <Link
                  to="/seva"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Volunteer (Seva)
                </Link>
              </li>
              <li>
                <Link
                  to="/kundali"
                  className="font-body text-lotus/70 hover:text-gold transition-colors duration-300 text-sm"
                >
                  Kundali Services
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-heading text-gold text-lg mb-4">Connect</h4>
            <ul className="space-y-3 mb-6">
              <li className="font-body text-lotus/70 text-sm">
                <span className="text-gold block text-xs uppercase tracking-wider font-accent mb-0.5">Address</span>
                Jassowala Dham, Road, Herbertpur, Jassowala, Uttarakhand - 248142
              </li>
              <li className="font-body text-lotus/70 text-sm">
                <span className="text-gold block text-xs uppercase tracking-wider font-accent mb-0.5">Phone</span>
                +91 98765 43210
              </li>
              <li className="font-body text-lotus/70 text-sm">
                <span className="text-gold block text-xs uppercase tracking-wider font-accent mb-0.5">Email</span>
                contact@jassowala.org
              </li>
            </ul>
            <div className="flex gap-4">
              <a
                href="https://youtube.com/@JassowalaOfficial"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold/10 hover:border-gold transition-all duration-300"
                aria-label="YouTube"
              >
                <Youtube size={18} />
              </a>
              <a
                href="https://instagram.com/jassowala_dham"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold/10 hover:border-gold transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://facebook.com/JassowalaOfficial"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold/10 hover:border-gold transition-all duration-300"
                aria-label="Facebook"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold/10 hover:border-gold transition-all duration-300"
                aria-label="WhatsApp"
              >
                <Phone size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-gold/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-lotus/60 text-sm text-center md:text-left">
            © {new Date().getFullYear()} Jassowala Dham. All rights reserved. | Jai Maa Kali 🕉
          </p>
          <Link
            to="/admin"
            className="font-accent text-xs text-lotus/40 hover:text-gold transition-colors duration-300 uppercase tracking-widest"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
