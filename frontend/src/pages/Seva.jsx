import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Loader2, Heart, Users, Sparkles, Flame } from "lucide-react";
import { SEVA } from "../constants/testIds";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

const Seva = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    seva_type: "",
    availability: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const sevaTypes = [
    "Kitchen / Bhojan Seva",
    "Temple Decoration",
    "Event Coordination",
    "Digital & Social Media Seva",
    "Temple Maintenance",
    "Teaching & Education",
  ];

  // Pre-fill user data if logged in
  useEffect(() => {
    const cached = localStorage.getItem("devotee_user");
    if (cached) {
      const user = JSON.parse(cached);
      setFormData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, []);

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
      await endpoints.registerSeva(formData);
      setSuccess(true);
      toast.success("Successfully registered for Seva! Jai Maa Kali!");
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Seva registration error:", error);
      }
      toast.error(error.response?.data?.detail || "Registration failed. Please try again.");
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
          className="text-center space-y-6 max-w-md bg-earth p-8 border border-gold/20 rounded-sm shadow-2xl"
        >
          <CheckCircle size={80} className="text-gold mx-auto animate-bounce" />
          <h2 className="font-heading text-4xl text-lotus">
            Welcome to the Sacred Circle!
          </h2>
          <p className="font-body text-lotus/70 text-lg leading-relaxed">
            Your seva registration has been received. We will contact you soon with further details about how you can serve at Jassowala Dham.
          </p>
          <p className="font-body text-lotus/70 text-sm">Jai Maa Kali 🕉</p>
          <button
            onClick={() => {
              setSuccess(false);
              setFormData({
                name: "",
                email: "",
                phone: "",
                city: "",
                seva_type: "",
                availability: "",
                message: "",
              });
            }}
            className="bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] px-8 py-3 rounded-sm font-accent text-sm uppercase tracking-widest transition-colors duration-300"
          >
            Register Another Sevak
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-void pt-20 text-lotus min-h-screen">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/1fb30af8f02a40a20644f5176061956040724ad73d49ddc806a6d9b9d1285b95.png"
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
            Home / Seva
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            The Sacred Circle of Seva
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Be Part of Something Eternal
          </p>
        </motion.div>
      </section>

      {/* What is Seva */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="space-y-6"
          >
            <h2 className="font-heading text-3xl md:text-4xl text-lotus">
              What is Seva?
            </h2>
            <p className="font-body text-lotus/80 text-lg leading-relaxed">
              Seva is not service — it is sacred participation in the Divine's work. When you offer your time, energy, and devotion at Jassowala Dham, you become part of something eternal. Every act of seva, no matter how small, becomes an offering to Maa Kali herself.
            </p>
            <blockquote className="border-l-2 border-gold pl-6 py-4 italic">
              <p className="font-accent text-crimson text-xl md:text-2xl leading-loose">
                "Those who serve the Divine with a pure heart find that the Divine serves them in return."
              </p>
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Seva Opportunities */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
              Seva Opportunities
            </h2>
            <p className="font-body text-lotus/70 text-lg">
              Choose how you'd like to contribute
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: <Flame size={32} />,
                title: "Kitchen Seva",
                description: "Prepare sacred prasad and help feed devotees visiting the temple.",
              },
              {
                icon: <Sparkles size={32} />,
                title: "Decoration",
                description: "Beautify the temple with flowers, rangoli, and festive decorations.",
              },
              {
                icon: <Users size={32} />,
                title: "Event Coordination",
                description: "Help organize festivals, pujas, and special ceremonies.",
              },
              {
                icon: <Heart size={32} />,
                title: "Digital Seva",
                description: "Manage social media, website, and online outreach activities.",
              },
              {
                icon: <Flame size={32} />,
                title: "Temple Maintenance",
                description: "Keep the sacred space clean, organized, and well-maintained.",
              },
              {
                icon: <Sparkles size={32} />,
                title: "Teaching",
                description: "Share your knowledge by teaching music, yoga, or spiritual texts.",
              },
            ].map((opportunity, index) => (
              <motion.div
                key={opportunity.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="bg-earth border border-gold/10 rounded-sm p-8 text-center hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="text-gold mb-4 flex justify-center">
                  {opportunity.icon}
                </div>
                <h3 className="font-heading text-xl text-lotus mb-3">
                  {opportunity.title}
                </h3>
                <p className="font-body text-lotus/70 text-sm leading-relaxed">
                  {opportunity.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="bg-void border border-gold/10 rounded-sm p-8 md:p-12"
          >
            <h2 className="font-heading text-3xl text-lotus mb-8 text-center font-bold">
              Seva Registration
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  data-testid={SEVA.nameInput}
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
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
                    data-testid={SEVA.emailInput}
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    data-testid={SEVA.phoneInput}
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>
              </div>

              <div>
                <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  data-testid={SEVA.cityInput}
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                />
              </div>

              <div>
                <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                  Preferred Seva Type *
                </label>
                <select
                  name="seva_type"
                  data-testid={SEVA.sevaTypeSelect}
                  value={formData.seva_type}
                  onChange={handleChange}
                  required
                  className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                >
                  <option value="">Select seva type</option>
                  {sevaTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                  Availability *
                </label>
                <input
                  type="text"
                  name="availability"
                  data-testid={SEVA.availabilityInput}
                  value={formData.availability}
                  onChange={handleChange}
                  placeholder="e.g., Weekends, Evenings, Flexible"
                  required
                  className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                />
              </div>

              <div>
                <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                  Message (Optional)
                </label>
                <textarea
                  name="message"
                  data-testid={SEVA.messageInput}
                  value={formData.message}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Tell us about your experience, skills, or why you'd like to serve..."
                  className="w-full bg-earth border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                />
              </div>

              <button
                type="submit"
                data-testid={SEVA.submitButton}
                disabled={loading}
                className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-4 uppercase tracking-widest font-accent text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Register as Sevak"
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Seva;
