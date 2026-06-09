import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Loader2, BookOpen, Clock, Heart, Shield } from "lucide-react";
import { PUJA_BOOKING } from "../constants/testIds";
import { PUJA_PRICES } from "../constants/appConstants";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

// Load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PujaBooking = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    puja_type: "",
    puja_date: "",
    gotra: "",
    sankalp: "",
    special_requests: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const pujaTypes = [
    { name: "Kali Maha Puja", amount: PUJA_PRICES.KALI_MAHA_PUJA, duration: "3 hours", desc: "Detailed invocation of Maa Kali for protection and overcoming obstacles." },
    { name: "Navratri Havan", amount: PUJA_PRICES.NAVRATRI_HAVAN, duration: "Full day", desc: "Sacred fire ritual performed during Navratri to receive divine grace." },
    { name: "Rudra Abhishek", amount: PUJA_PRICES.RUDRA_ABHISHEK, duration: "2 hours", desc: "Powerful ritual worship of Lord Shiva for peace and prosperity." },
    { name: "Satyanarayan Katha", amount: PUJA_PRICES.SATYANARAYAN_KATHA, duration: "2.5 hours", desc: "Traditional thanksgiving prayer and narration of Lord Satyanarayan's glory." },
    { name: "Durga Saptashati Path", amount: PUJA_PRICES.DURGA_SAPTASHATI, duration: "4 hours", desc: "Recitation of 700 verses of Devi Mahatmya describing the victory of Goddess Durga." },
    { name: "Kali Ashtami Special", amount: PUJA_PRICES.KALI_ASHTAMI, duration: "Full night", desc: "Auspicious monthly Ashtami worship with intensive tantric prayers." },
  ];

  // Auto-fill user details if logged in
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

  const selectedPuja = pujaTypes.find((p) => p.name === formData.puja_type);

  const handleChange = (e) => {
    if (e.target.name === "phone") {
      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
      setFormData({ ...formData, phone: value });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handlePayment = async (orderDataResponse) => {
    const { order_id, amount, booking_id, key_id, is_mock } = orderDataResponse;

    if (is_mock) {
      toast.info("Development Mode: Simulating payment verification...");
      try {
        await endpoints.verifyPayment({
          razorpay_order_id: order_id,
          razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
          razorpay_signature: `sig_mock_${Math.random().toString(36).substring(2, 11)}`,
          booking_id: booking_id,
        });
        toast.success("Payment verified! Booking complete.");
        setSuccess(true);
      } catch (err) {
        toast.error("Failed to verify mock payment. Please try again.");
      }
      return;
    }

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Razorpay SDK failed to load. Please check your internet connection.");
      return;
    }

    try {
      const options = {
        key: key_id || "rzp_test_dummy",
        amount: amount,
        currency: "INR",
        name: "Jassowala Dham",
        description: `Puja Booking - ${formData.puja_type}`,
        order_id: order_id,
        handler: async function (response) {
          setLoading(true);
          try {
            await endpoints.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking_id: booking_id,
            });
            toast.success("Payment verified! Booking complete.");
            setSuccess(true);
          } catch (error) {
            toast.error("Payment verification failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: "#C9933A",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Payment error:", error);
      }
      toast.error("Payment initiation failed. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPuja) {
      toast.error("Please select a puja type first.");
      return;
    }
    if (formData.phone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        puja_name: formData.puja_type,
        puja_amount: selectedPuja.amount,
        devotee_name: formData.name,
        devotee_email: formData.email,
        devotee_phone: formData.phone,
        devotee_address: "Gotra: " + (formData.gotra || "NA"),
        special_instructions: `Sankalp: ${formData.sankalp || "NA"} | Preferred Date: ${formData.puja_date} | Special Requests: ${formData.special_requests || "NA"}`,
      };

      const response = await endpoints.createPujaOrder(orderData);
      
      // Initiate payment
      await handlePayment(response.data);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Booking error:", error);
      }
      toast.error(error.response?.data?.detail || "Booking initiation failed. Please try again.");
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
            Booking Confirmed!
          </h2>
          <p className="font-body text-lotus/70 text-lg">
            Your puja has been successfully booked. You will receive a
            confirmation email shortly.
          </p>
          <p className="font-body text-lotus/70 text-sm">Jai Maa Kali 🕉</p>
          <button
            onClick={() => {
              setSuccess(false);
              setFormData({
                name: "",
                email: "",
                phone: "",
                puja_type: "",
                puja_date: "",
                gotra: "",
                sankalp: "",
                special_requests: "",
              });
            }}
            className="bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] px-8 py-3 rounded-sm font-accent text-sm uppercase tracking-widest transition-colors duration-300"
          >
            Book Another Puja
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
            Home / Puja Booking
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Offer Your Devotion
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Book Sacred Rituals Online
          </p>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-6 md:px-12 lg:px-24 bg-earth border-b border-gold/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Choose Puja", desc: "Select the ritual" },
              { step: "2", title: "Provide Details", desc: "Fill gotra, sankalp & date" },
              { step: "3", title: "Pay Dakshina", desc: "Complete secure payment" },
            ].map((item) => (
              <div key={item.step} className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full border-2 border-gold flex items-center justify-center mx-auto">
                  <span className="font-heading text-2xl text-gold">{item.step}</span>
                </div>
                <h3 className="font-heading text-xl text-lotus">{item.title}</h3>
                <p className="font-body text-lotus/60 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Puja Catalogue & Booking Form */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Puja Catalogue */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
              className="space-y-6"
            >
              <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-8">
                Available Pujas
              </h2>
              <div className="space-y-4">
                {pujaTypes.map((puja) => (
                  <div
                    key={puja.name}
                    className={`bg-earth border rounded-sm p-6 cursor-pointer transition-all duration-300 ${
                      formData.puja_type === puja.name
                        ? "border-gold shadow-[0_0_20px_rgba(201,147,58,0.2)] bg-earth/80"
                        : "border-gold/10 hover:border-gold/30 hover:bg-earth/50"
                    }`}
                    onClick={() => setFormData({ ...formData, puja_type: puja.name })}
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-2 max-w-[70%]">
                        <h3 className="font-heading text-lg text-lotus flex items-center gap-2">
                          {formData.puja_type === puja.name && <span className="text-gold text-xs">🕉</span>}
                          {puja.name}
                        </h3>
                        <p className="font-body text-lotus/70 text-sm line-clamp-2">
                          {puja.desc}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-lotus/50">
                          <span className="flex items-center gap-1"><Clock size={12} className="text-gold" /> {puja.duration}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-2xl text-gold">
                          ₹{puja.amount.toLocaleString("en-IN")}
                        </p>
                        <p className="font-body text-lotus/60 text-xs uppercase tracking-widest mt-1">Dakshina</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* UPI/Bank Details */}
              <div className="bg-earth border border-gold/10 rounded-sm p-6 space-y-4">
                <h3 className="font-heading text-lg text-gold flex items-center gap-2">
                  <Shield size={18} /> Secure Transaction
                </h3>
                <p className="font-body text-lotus/70 text-sm leading-relaxed">
                  Payments are securely processed via Razorpay. An automated receipt and confirmation email will be generated upon successful verification.
                </p>
              </div>
            </motion.div>

            {/* Booking Form */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
              className="bg-earth border border-gold/10 rounded-sm p-8"
            >
              <h2 className="font-heading text-3xl text-lotus mb-8">
                Booking Details
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    data-testid={PUJA_BOOKING.nameInput}
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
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
                      data-testid={PUJA_BOOKING.emailInput}
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      data-testid={PUJA_BOOKING.phoneInput}
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Puja Type *
                  </label>
                  <select
                    name="puja_type"
                    data-testid={PUJA_BOOKING.pujaTypeSelect}
                    value={formData.puja_type}
                    onChange={handleChange}
                    required
                    className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  >
                    <option value="">Select a puja</option>
                    {pujaTypes.map((puja) => (
                      <option key={puja.name} value={puja.name}>
                        {puja.name} - ₹{puja.amount.toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Preferred Date *
                  </label>
                  <input
                    type="date"
                    name="puja_date"
                    data-testid={PUJA_BOOKING.dateInput}
                    value={formData.puja_date}
                    onChange={handleChange}
                    required
                    className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Gotra
                    </label>
                    <input
                      type="text"
                      name="gotra"
                      data-testid={PUJA_BOOKING.gotraInput}
                      value={formData.gotra}
                      onChange={handleChange}
                      placeholder="e.g., Kashyap"
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>

                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Sankalp (Purpose)
                    </label>
                    <input
                      type="text"
                      name="sankalp"
                      data-testid={PUJA_BOOKING.sankalpInput}
                      value={formData.sankalp}
                      onChange={handleChange}
                      placeholder="e.g., Health, Prosperity"
                      className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                    Special Requests
                  </label>
                  <textarea
                    name="special_requests"
                    data-testid={PUJA_BOOKING.specialRequestsInput}
                    value={formData.special_requests}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Any specific requests or names of family members to include..."
                    className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                  />
                </div>

                {selectedPuja && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-void border border-gold/30 rounded-sm p-4 text-center"
                  >
                    <p className="font-body text-lotus/70 text-sm mb-1">
                      Dakshina Amount:
                    </p>
                    <p className="font-heading text-3xl text-gold">
                      ₹{selectedPuja.amount.toLocaleString("en-IN")}
                    </p>
                  </motion.div>
                )}

                <button
                  type="submit"
                  data-testid={PUJA_BOOKING.submitButton}
                  disabled={loading || !formData.puja_type}
                  className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-4 uppercase tracking-widest font-accent text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Processing Checkout...
                    </>
                  ) : (
                    "Proceed to Payment"
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PujaBooking;
