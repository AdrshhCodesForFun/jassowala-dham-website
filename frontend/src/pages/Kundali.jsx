import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Star, CheckCircle, Loader2, Info, Heart, Calendar } from "lucide-react";
import { KUNDALI } from "../constants/testIds";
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

const NorthIndianChart = ({ chartData }) => {
  const { chart, house_signs } = chartData;

  const renderPlanets = (houseNum) => {
    const planets = chart[String(houseNum)] || [];
    const mapAbbrev = {
      "Lagna": "Lg",
      "Sun": "Su",
      "Moon": "Mo",
      "Mars": "Ma",
      "Mercury": "Me",
      "Jupiter": "Ju",
      "Venus": "Ve",
      "Saturn": "Sa",
      "Rahu": "Ra",
      "Ketu": "Ke"
    };
    return planets.map(p => mapAbbrev[p] || p).join(" ");
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-72 h-72 md:w-80 md:h-80 bg-earth border-2 border-gold/40 shadow-2xl rounded-sm">
        <svg viewBox="0 0 300 300" className="w-full h-full stroke-gold/40 fill-none" strokeWidth="1.5">
          <rect x="0" y="0" width="300" height="300" strokeWidth="2" stroke="#C9933A" />
          <line x1="0" y1="0" x2="300" y2="300" stroke="#C9933A" />
          <line x1="300" y1="0" x2="0" y2="300" stroke="#C9933A" />
          <line x1="150" y1="0" x2="0" y2="150" stroke="#C9933A" />
          <line x1="150" y1="0" x2="300" y2="150" stroke="#C9933A" />
          <line x1="0" y1="150" x2="150" y2="300" stroke="#C9933A" />
          <line x1="300" y1="150" x2="150" y2="300" stroke="#C9933A" />
          
          <text x="150" y="55" className="fill-gold-light/95 font-heading text-xs select-none" textAnchor="middle">{house_signs["1"]}</text>
          <text x="150" y="75" className="fill-lotus font-body text-sm font-bold select-none" textAnchor="middle">{renderPlanets("1")}</text>

          <text x="95" y="40" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["2"]}</text>
          <text x="75" y="55" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("2")}</text>

          <text x="40" y="95" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["3"]}</text>
          <text x="55" y="75" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("3")}</text>

          <text x="95" y="150" className="fill-gold-light/95 font-heading text-xs select-none" textAnchor="middle">{house_signs["4"]}</text>
          <text x="70" y="155" className="fill-lotus font-body text-sm font-bold select-none" textAnchor="middle">{renderPlanets("4")}</text>

          <text x="40" y="210" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["5"]}</text>
          <text x="55" y="225" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("5")}</text>

          <text x="95" y="265" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["6"]}</text>
          <text x="75" y="250" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("6")}</text>

          <text x="150" y="250" className="fill-gold-light/95 font-heading text-xs select-none" textAnchor="middle">{house_signs["7"]}</text>
          <text x="150" y="235" className="fill-lotus font-body text-sm font-bold select-none" textAnchor="middle">{renderPlanets("7")}</text>

          <text x="210" y="265" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["8"]}</text>
          <text x="225" y="250" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("8")}</text>

          <text x="265" y="210" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["9"]}</text>
          <text x="245" y="225" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("9")}</text>

          <text x="205" y="150" className="fill-gold-light/95 font-heading text-xs select-none" textAnchor="middle">{house_signs["10"]}</text>
          <text x="230" y="155" className="fill-lotus font-body text-sm font-bold select-none" textAnchor="middle">{renderPlanets("10")}</text>

          <text x="265" y="95" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["11"]}</text>
          <text x="245" y="75" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("11")}</text>

          <text x="210" y="40" className="fill-gold-light/95 font-heading text-[10px] select-none" textAnchor="middle">{house_signs["12"]}</text>
          <text x="225" y="55" className="fill-lotus font-body text-xs font-bold select-none" textAnchor="middle">{renderPlanets("12")}</text>
        </svg>
      </div>
      <div className="mt-2 text-center text-xs text-text-muted italic">
        North Indian Chart (Lagna Kundali)
      </div>
    </div>
  );
};

const CustomDatePicker = ({ value, onChange, onClose }) => {
  const parseInitialDate = () => {
    if (value) {
      const parts = value.split('/');
      if (parts.length === 3) {
        const d = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const y = parseInt(parts[2], 10);
        if (!isNaN(d) && !isNaN(m) && !isNaN(y)) {
          return { day: d, month: m, year: y };
        }
      }
    }
    const today = new Date();
    return { day: today.getDate(), month: today.getMonth(), year: today.getFullYear() };
  };

  const initial = parseInitialDate();
  const [viewMonth, setViewMonth] = useState(initial.month);
  const [viewYear, setViewYear] = useState(initial.year);

  const MONTHS = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  const YEARS = [];
  const maxYear = new Date().getFullYear();
  for (let y = maxYear; y >= 1920; y--) {
    YEARS.push(y);
  }

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  const selectDay = (day) => {
    const formattedDay = String(day).padStart(2, '0');
    const formattedMonth = String(viewMonth + 1).padStart(2, '0');
    onChange(`${formattedDay}/${formattedMonth}/${viewYear}`);
    onClose();
  };

  return (
    <div className="absolute top-full left-0 right-0 mt-1 bg-void border-2 border-gold/30 rounded-sm shadow-2xl p-5 z-50 w-full min-w-[300px] font-body text-lotus select-none gold-glow">
      {/* Header Month/Year selector */}
      <div className="flex items-center justify-between mb-4 border-b border-gold/15 pb-3">
        <button 
          type="button" 
          onClick={handlePrevMonth} 
          className="text-gold hover:text-lotus transition-colors text-lg px-2 cursor-pointer font-bold select-none bg-transparent border-0"
        >
          &lt;
        </button>
        <div className="flex gap-2">
          <select 
            value={viewMonth} 
            onChange={(e) => setViewMonth(parseInt(e.target.value))}
            className="bg-earth border border-gold/35 text-gold text-xs rounded-sm px-2 py-1 focus:outline-none cursor-pointer"
          >
            {MONTHS.map((m, idx) => (
              <option key={idx} value={idx}>{m}</option>
            ))}
          </select>
          <select 
            value={viewYear} 
            onChange={(e) => setViewYear(parseInt(e.target.value))}
            className="bg-earth border border-gold/35 text-gold text-xs rounded-sm px-2 py-1 focus:outline-none cursor-pointer"
          >
            {YEARS.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <button 
          type="button" 
          onClick={handleNextMonth} 
          className="text-gold hover:text-lotus transition-colors text-lg px-2 cursor-pointer font-bold select-none bg-transparent border-0"
        >
          &gt;
        </button>
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-accent text-gold uppercase mb-2 font-bold tracking-wider">
        <div>Su</div>
        <div>Mo</div>
        <div>Tu</div>
        <div>We</div>
        <div>Th</div>
        <div>Fr</div>
        <div>Sa</div>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-sm">
        {Array(firstDayIndex).fill(null).map((_, idx) => (
          <div key={`empty-${idx}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const d = idx + 1;
          const isSelected = initial.day === d && initial.month === viewMonth && initial.year === viewYear;
          return (
            <div
              key={d}
              onClick={() => selectDay(d)}
              className={`p-2 rounded-sm cursor-pointer transition-colors text-center font-body ${
                isSelected 
                  ? 'bg-gold text-void font-bold shadow-[0_0_10px_rgba(201,147,58,0.4)]' 
                  : 'hover:bg-gold/10 hover:text-gold text-lotus/90'
              }`}
            >
              {d}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Kundali = () => {
  const [activeTab, setActiveTab] = useState("kundali");
  const [loading, setLoading] = useState(false);

  // Open/Close states for Custom Pickers
  const [showKundaliPicker, setShowKundaliPicker] = useState(false);
  const [showBoyPicker, setShowBoyPicker] = useState(false);
  const [showGirlPicker, setShowGirlPicker] = useState(false);

  // Suggestions states for Autocomplete
  const [kundaliPlaceSuggestions, setKundaliPlaceSuggestions] = useState([]);
  const [milanBoyPlaceSuggestions, setMilanBoyPlaceSuggestions] = useState([]);
  const [milanGirlPlaceSuggestions, setMilanGirlPlaceSuggestions] = useState([]);
  const [success, setSuccess] = useState(false);
  const [compatibilityScore, setCompatibilityScore] = useState(null);
  
  const [calculatedKundali, setCalculatedKundali] = useState(null);
  const [calculatedMilan, setCalculatedMilan] = useState(null);
  const [fetchingData, setFetchingData] = useState(false);
  const [detailedPaid, setDetailedPaid] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const todayStr = new Date().toISOString().split('T')[0];

  const formatDateToDMY = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const formatTypingDate = (value) => {
    const ymdMatch = value.match(/^(\d{4})[-/](\d{2})[-/](\d{2})$/);
    if (ymdMatch) {
      return `${ymdMatch[3]}/${ymdMatch[2]}/${ymdMatch[1]}`;
    }
    const clean = value.replace(/[^0-9]/g, "");
    if (clean.length <= 2) {
      return clean;
    }
    if (clean.length <= 4) {
      return `${clean.slice(0, 2)}/${clean.slice(2)}`;
    }
    return `${clean.slice(0, 2)}/${clean.slice(2, 4)}/${clean.slice(4, 8)}`;
  };

  const [kundaliForm, setKundaliForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    time_of_birth: "",
    place_of_birth: "",
    gender: "",
  });

  const [milanForm, setMilanForm] = useState({
    boy_name: "",
    boy_dob: "",
    boy_tob: "",
    boy_pob: "",
    girl_name: "",
    girl_dob: "",
    girl_tob: "",
    girl_pob: "",
    email: "",
    phone: "",
  });

  // Auto-fill user details if logged in
  useEffect(() => {
    const cached = localStorage.getItem("devotee_user");
    if (cached) {
      const user = JSON.parse(cached);
      setKundaliForm((prev) => ({
        ...prev,
        full_name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
      setMilanForm((prev) => ({
        ...prev,
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, []);

  const handleKundaliChange = (e) => {
    let value = e.target.value;
    if (e.target.name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }
    if (e.target.name === "date_of_birth") {
      value = formatTypingDate(value);
    }
    setKundaliForm({ ...kundaliForm, [e.target.name]: value });

    if (e.target.name === "place_of_birth") {
      if (value.length >= 2) {
        endpoints.searchLocation(value)
          .then(res => {
            setKundaliPlaceSuggestions(res.data.locations || []);
          })
          .catch(() => {});
      } else {
        setKundaliPlaceSuggestions([]);
      }
    }
  };

  const handleMilanChange = (e) => {
    let value = e.target.value;
    if (e.target.name === "phone") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }
    if (e.target.name === "boy_dob" || e.target.name === "girl_dob") {
      value = formatTypingDate(value);
    }
    setMilanForm({ ...milanForm, [e.target.name]: value });

    if (e.target.name === "boy_pob") {
      if (value.length >= 2) {
        endpoints.searchLocation(value)
          .then(res => {
            setMilanBoyPlaceSuggestions(res.data.locations || []);
          })
          .catch(() => {});
      } else {
        setMilanBoyPlaceSuggestions([]);
      }
    }
    if (e.target.name === "girl_pob") {
      if (value.length >= 2) {
        endpoints.searchLocation(value)
          .then(res => {
            setMilanGirlPlaceSuggestions(res.data.locations || []);
          })
          .catch(() => {});
      } else {
        setMilanGirlPlaceSuggestions([]);
      }
    }
  };

  const handleDetailedAnalysisPayment = async () => {
    setPaymentLoading(true);
    try {
      const payload = {
        full_name: kundaliForm.full_name,
        date_of_birth: kundaliForm.date_of_birth,
        time_of_birth: kundaliForm.time_of_birth,
        place_of_birth: kundaliForm.place_of_birth,
        gender: kundaliForm.gender,
        email: kundaliForm.email,
        phone: kundaliForm.phone,
        request_type: "kundali",
      };

      const response = await endpoints.createKundaliOrder(payload);
      const { order_id, amount, request_id, key_id, is_mock } = response.data;

      if (is_mock) {
        toast.info("Development Mode: Simulating payment verification...");
        await endpoints.verifyKundaliPayment({
          razorpay_order_id: order_id,
          razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 11)}`,
          razorpay_signature: `sig_mock_${Math.random().toString(36).substring(2, 11)}`,
          request_id: request_id,
        });
        toast.success("Payment verified successfully!");
        setDetailedPaid(true);
        return;
      }

      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Razorpay SDK failed to load. Please check your internet connection.");
        return;
      }

      const options = {
        key: key_id || "rzp_test_dummy",
        amount: amount,
        currency: "INR",
        name: "Jassowala Dham",
        description: "Personal Kundali Detailed Analysis",
        order_id: order_id,
        handler: async function (res) {
          setPaymentLoading(true);
          try {
            await endpoints.verifyKundaliPayment({
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
              request_id: request_id,
            });
            toast.success("Detailed analysis requested successfully!");
            setDetailedPaid(true);
          } catch (error) {
            toast.error("Payment verification failed. Please contact support.");
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: kundaliForm.full_name,
          email: kundaliForm.email,
          contact: kundaliForm.phone,
        },
        theme: {
          color: "#C9933A",
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error("Payment failed:", error);
      toast.error(error.response?.data?.detail || "Payment initiation failed. Please try again.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleKundaliSubmit = async (e) => {
    e.preventDefault();
    if (kundaliForm.phone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    
    const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    const match = kundaliForm.date_of_birth.match(dateRegex);
    if (!match) {
      toast.error("Please enter date of birth in DD/MM/YYYY format.");
      return;
    }
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);
    if (month < 1 || month > 12) {
      toast.error("Month must be between 01 and 12.");
      return;
    }
    if (day < 1 || day > 31) {
      toast.error("Day must be between 01 and 31.");
      return;
    }
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    birthDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (birthDate.getDate() !== day || birthDate.getMonth() !== month - 1 || birthDate.getFullYear() !== year) {
      toast.error("Please enter a valid calendar date.");
      return;
    }
    if (birthDate > today) {
      toast.error("Date of birth cannot be in the future.");
      return;
    }

    setLoading(true);
    setCalculatedKundali(null);
    setSuccess(false);

    try {
      const payload = {
        full_name: kundaliForm.full_name,
        date_of_birth: kundaliForm.date_of_birth,
        time_of_birth: kundaliForm.time_of_birth,
        place_of_birth: kundaliForm.place_of_birth,
        gender: kundaliForm.gender,
        email: kundaliForm.email,
        phone: kundaliForm.phone,
      };

      const response = await endpoints.calculateKundali(payload);
      if (response.data && response.data.success) {
        setCalculatedKundali(response.data.data);
        setSuccess(true);
        toast.success("Kundali generated successfully!");
      } else {
        toast.error("Failed to generate Kundali birth chart.");
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Kundali request error:", error);
      }
      toast.error(error.response?.data?.detail || "Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleMilanSubmit = async (e) => {
    e.preventDefault();
    if (milanForm.phone.length !== 10) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }
    
    const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
    
    // Validate Boy Date
    const boyMatch = milanForm.boy_dob.match(dateRegex);
    if (!boyMatch) {
      toast.error("Please enter Boy's date of birth in DD/MM/YYYY format.");
      return;
    }
    const bDay = parseInt(boyMatch[1], 10);
    const bMonth = parseInt(boyMatch[2], 10);
    const bYear = parseInt(boyMatch[3], 10);
    if (bMonth < 1 || bMonth > 12) {
      toast.error("Boy's birth month must be between 01 and 12.");
      return;
    }
    if (bDay < 1 || bDay > 31) {
      toast.error("Boy's birth day must be between 01 and 31.");
      return;
    }
    const boyBirthDate = new Date(bYear, bMonth - 1, bDay);
    if (boyBirthDate.getDate() !== bDay || boyBirthDate.getMonth() !== bMonth - 1 || boyBirthDate.getFullYear() !== bYear) {
      toast.error("Please enter a valid calendar date for Boy.");
      return;
    }
    
    // Validate Girl Date
    const girlMatch = milanForm.girl_dob.match(dateRegex);
    if (!girlMatch) {
      toast.error("Please enter Girl's date of birth in DD/MM/YYYY format.");
      return;
    }
    const gDay = parseInt(girlMatch[1], 10);
    const gMonth = parseInt(girlMatch[2], 10);
    const gYear = parseInt(girlMatch[3], 10);
    if (gMonth < 1 || gMonth > 12) {
      toast.error("Girl's birth month must be between 01 and 12.");
      return;
    }
    if (gDay < 1 || gDay > 31) {
      toast.error("Girl's birth day must be between 01 and 31.");
      return;
    }
    const girlBirthDate = new Date(gYear, gMonth - 1, gDay);
    if (girlBirthDate.getDate() !== gDay || girlBirthDate.getMonth() !== gMonth - 1 || girlBirthDate.getFullYear() !== gYear) {
      toast.error("Please enter a valid calendar date for Girl.");
      return;
    }
    
    const today = new Date();
    boyBirthDate.setHours(0, 0, 0, 0);
    girlBirthDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    if (boyBirthDate > today) {
      toast.error("Boy's date of birth cannot be in the future.");
      return;
    }
    if (girlBirthDate > today) {
      toast.error("Girl's date of birth cannot be in the future.");
      return;
    }

    setLoading(true);
    setCalculatedMilan(null);
    setSuccess(false);
    setCompatibilityScore(null);

    try {
      const payload = {
        boy_name: milanForm.boy_name,
        boy_dob: milanForm.boy_dob,
        boy_time: milanForm.boy_tob,
        boy_place: milanForm.boy_pob,
        girl_name: milanForm.girl_name,
        girl_dob: milanForm.girl_dob,
        girl_time: milanForm.girl_tob,
        girl_place: milanForm.girl_pob,
        email: milanForm.email,
        phone: milanForm.phone,
      };

      const response = await endpoints.matchKundali(payload);
      if (response.data && response.data.success) {
        setCalculatedMilan(response.data.data);
        setCompatibilityScore(response.data.data.ashtakoot_score);
        setSuccess(true);
        toast.success("Matchmaking compatibility generated successfully!");
      } else {
        toast.error("Failed to generate matchmaking compatibility report.");
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Kundali Milan request error:", error);
      }
      toast.error(error.response?.data?.detail || "Request failed. Please try again.");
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
      <div className="bg-void pt-28 pb-16 min-h-screen flex items-center justify-center px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className={`w-full ${activeTab === 'kundali' && calculatedKundali || activeTab === 'milan' && calculatedMilan ? 'max-w-5xl' : 'max-w-lg'} bg-earth border border-gold/15 rounded-sm p-6 md:p-10 shadow-2xl space-y-6 text-center`}
        >
          {fetchingData ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 size={40} className="text-gold animate-spin" />
              <p className="font-body text-lotus/80">Calculating astronomical coordinates and generating chart...</p>
            </div>
          ) : activeTab === "kundali" && calculatedKundali ? (
            <div className="text-left space-y-6">
              <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                <CheckCircle size={40} className="text-gold" />
                <div>
                  <h2 className="font-heading text-2xl md:text-3xl text-lotus">Lagna Kundali Generated!</h2>
                  <p className="font-body text-lotus/60 text-sm">Birth Chart calculated dynamically for {kundaliForm.full_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left: SVG Chart */}
                <div className="bg-void border border-gold/15 p-4 rounded-sm flex items-center justify-center">
                  <NorthIndianChart chartData={calculatedKundali} />
                </div>

                {/* Right: Details and Planetary table */}
                <div className="space-y-6">
                  <div className="bg-void border border-gold/15 p-4 rounded-sm text-sm font-body text-lotus/80 grid grid-cols-2 gap-3">
                    <div><strong>Name:</strong> {kundaliForm.full_name}</div>
                    <div><strong>Gender:</strong> {kundaliForm.gender}</div>
                    <div><strong>Date:</strong> {formatDateToDMY(kundaliForm.date_of_birth)}</div>
                    <div><strong>Time:</strong> {kundaliForm.time_of_birth}</div>
                    <div className="col-span-2"><strong>Place:</strong> {kundaliForm.place_of_birth}</div>
                    <div className="col-span-2"><strong>Lagna (Ascendant):</strong> {calculatedKundali.ascendant}</div>
                  </div>

                  <div className="overflow-x-auto border border-gold/15 rounded-sm">
                    <table className="w-full text-left font-body text-sm">
                      <thead>
                        <tr className="bg-void border-b border-gold/20 text-gold text-xs uppercase tracking-wider font-accent">
                          <th className="p-3">Planet</th>
                          <th className="p-3 text-center">House</th>
                          <th className="p-3">Sign</th>
                          <th className="p-3">Degrees</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gold/10">
                        {calculatedKundali.planetary_details.map((p, idx) => (
                          <tr key={idx} className="hover:bg-void/40 transition-colors">
                            <td className="p-3 font-semibold text-lotus">{p.planet}</td>
                            <td className="p-3 text-center">{p.house}</td>
                            <td className="p-3">{p.sign}</td>
                            <td className="p-3 text-gold-light font-mono">{p.degree}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-gold/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-6 mt-8">
                <p className="font-body text-lotus/90 text-sm md:text-base italic max-w-xl text-left leading-relaxed">
                  {detailedPaid ? (
                    <span className="text-emerald-400 font-bold">
                      ✓ Appointment Booked! Pt. Abhishek Gaur Ji will prepare your detailed birth chart report and contact you at {kundaliForm.email} or {kundaliForm.phone} within 24 hours to schedule your private video call consultation.
                    </span>
                  ) : (
                    <span>
                      Want a detailed manual analysis of your birth chart, planetary configurations, and Dasha cycles by Pt. Abhishek Gaur Ji? Pay Dakshina to get a comprehensive analysis of your Kundali by Pt. Abhishek Gaur Ji on a private video call. Book an appointment today.
                    </span>
                  )}
                </p>

                <div className="flex flex-col gap-3 w-full md:w-auto items-stretch md:items-end flex-shrink-0">
                  {!detailedPaid ? (
                    <button
                      onClick={handleDetailedAnalysisPayment}
                      disabled={paymentLoading}
                      className="px-6 py-3 bg-gradient-to-r from-gold to-[#A6752D] text-void border border-gold/50 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 font-accent text-xs font-bold uppercase tracking-widest rounded-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {paymentLoading ? (
                        <>
                          <Loader2 size={12} className="animate-spin" />
                          Processing Booking...
                        </>
                      ) : (
                        "Book Video Consultation (₹1,500)"
                      )}
                    </button>
                  ) : (
                    <span className="px-6 py-3 bg-emerald-950/80 text-emerald-400 border border-emerald-800 font-accent text-xs font-bold uppercase tracking-widest rounded-sm text-center">
                      Booking Confirmed ✓
                    </span>
                  )}

                  <button
                    onClick={() => {
                      setSuccess(false);
                      setCalculatedKundali(null);
                      setDetailedPaid(false);
                    }}
                    className="px-6 py-2.5 bg-earth hover:bg-earth/80 text-lotus/80 border border-gold/20 hover:border-gold/40 hover:text-lotus font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-all"
                  >
                    Back to Form
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === "milan" && calculatedMilan ? (
            <div className="text-left space-y-6">
              <div className="flex items-center gap-3 border-b border-gold/10 pb-4">
                <Heart size={40} className="text-gold" />
                <div>
                  <h2 className="font-heading text-2xl md:text-3xl text-lotus">Matchmaking Compatibility Complete!</h2>
                  <p className="font-body text-lotus/60 text-sm">Ashtakoot Milan details for {milanForm.boy_name} & {milanForm.girl_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Score card */}
                <div className="lg:col-span-1 bg-void border border-gold/15 p-6 rounded-sm space-y-4 text-center">
                  <p className="font-accent text-gold text-xs uppercase tracking-widest">
                    Total Match Score
                  </p>
                  <div className="font-heading text-6xl text-gold font-bold">
                    {calculatedMilan.ashtakoot_score}/36
                  </div>
                  <div className="w-full bg-earth border border-gold/25 rounded-full h-4">
                    <div
                      className="bg-gradient-to-r from-crimson to-gold h-full rounded-full transition-all duration-1000"
                      style={{ width: `${(calculatedMilan.ashtakoot_score / 36) * 100}%` }}
                    ></div>
                  </div>
                  <div className="pt-2 space-y-2 border-t border-gold/10 text-left text-sm font-body">
                    <p><strong>Boy Moon Sign:</strong> {calculatedMilan.boy_info.moon_sign} ({calculatedMilan.boy_info.nakshatra})</p>
                    <p><strong>Girl Moon Sign:</strong> {calculatedMilan.girl_info.moon_sign} ({calculatedMilan.girl_info.nakshatra})</p>
                  </div>
                </div>

                {/* Right: Gunas table */}
                <div className="lg:col-span-2 overflow-x-auto border border-gold/15 rounded-sm">
                  <table className="w-full text-left font-body text-sm">
                    <thead>
                      <tr className="bg-void border-b border-gold/20 text-gold text-xs uppercase tracking-wider font-accent">
                        <th className="p-3">Guna</th>
                        <th className="p-3 text-center">Max</th>
                        <th className="p-3 text-center">Obtained</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 hidden md:table-cell">Area Analyzed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/10">
                      {calculatedMilan.gunas.map((g, idx) => (
                        <tr key={idx} className="hover:bg-void/40 transition-colors">
                          <td className="p-3 font-semibold text-lotus">{g.name}</td>
                          <td className="p-3 text-center font-mono">{g.max_points}</td>
                          <td className="p-3 text-center font-mono text-gold-light">{g.points_obtained}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-sm text-[10px] uppercase font-accent tracking-wider font-bold ${
                              g.status === 'Compatible' 
                                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800' 
                                : g.status === 'Partial'
                                ? 'bg-amber-950/80 text-amber-400 border border-amber-800'
                                : 'bg-red-950/80 text-red-400 border border-red-800'
                            }`}>
                              {g.status}
                            </span>
                          </td>
                          <td className="p-3 text-xs text-lotus/60 hidden md:table-cell">{g.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Matchmaking Summary */}
              <div className="bg-void border border-gold/15 p-5 rounded-sm space-y-2">
                <h3 className="font-heading text-lg text-gold flex items-center gap-2">
                  <span>🕉</span> Priest's Assessment Summary
                </h3>
                <p className="font-body text-lotus/80 text-sm leading-relaxed">
                  {calculatedMilan.milan_summary}
                </p>
              </div>

              <div className="border-t border-gold/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="font-body text-lotus/60 text-xs italic">
                  A detailed matching report prepared manually by Pt. Abhishek Gaur Ji will be emailed to {milanForm.email} within 2-3 business days.
                </p>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setCalculatedMilan(null);
                    setCompatibilityScore(null);
                  }}
                  className="px-6 py-2 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-all"
                >
                  Back to Form
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <CheckCircle size={80} className="text-gold mx-auto animate-bounce" />
              <h2 className="font-heading text-4xl text-lotus">Request Completed Successfully</h2>
              <button
                onClick={() => {
                  setSuccess(false);
                }}
                className="px-6 py-2 bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_10px_rgba(201,147,58,0.2)] font-accent text-xs uppercase tracking-wider rounded-sm cursor-pointer transition-all"
              >
                Done
              </button>
            </div>
          )}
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
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/d3a650fb492e8166a25e4417b8e448aae22f7888ba3f4354c6884247b955fadf.png"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-void/70"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-5">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/8624c9095af015d651b45aacab3f2858beb83a90b90752a6037824f12658e819.png"
            alt=""
            className="w-96 h-96 animate-spin-slow"
          />
        </div>
        <div className="relative z-10 text-center px-6">
          <p className="font-accent text-gold text-sm uppercase tracking-widest mb-4">
            Home / Kundali Services
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Align with the Cosmos
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Vedic Astrology Services
          </p>
        </div>
      </section>

      {/* Service Tabs */}
      <section className="py-8 px-6 md:px-12 lg:px-24 bg-earth border-b border-gold/10">
        <div className="max-w-5xl mx-auto">
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setActiveTab("kundali")}
              className={`px-8 py-3 rounded-sm font-accent text-sm uppercase tracking-widest transition-all duration-300 ${
                activeTab === "kundali"
                  ? "bg-gold text-void font-bold"
                  : "bg-transparent border border-gold/30 text-gold hover:border-gold"
              }`}
            >
              Birth Chart / Kundali
            </button>
            <button
              onClick={() => setActiveTab("milan")}
              className={`px-8 py-3 rounded-sm font-accent text-sm uppercase tracking-widest transition-all duration-300 ${
                activeTab === "milan"
                  ? "bg-gold text-void font-bold"
                  : "bg-transparent border border-gold/30 text-gold hover:border-gold"
              }`}
            >
              Kundali Milan
            </button>
          </div>
        </div>
      </section>

      {/* Forms Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-5xl mx-auto">
          {activeTab === "kundali" ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
            >
              <div className="text-center mb-12">
                <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                  Get Your Kundali / Birth Chart
                </h2>
                <p className="font-body text-lotus/70 text-lg">
                  Receive a detailed Vedic astrology report based on your birth details (Free Service)
                </p>
              </div>

              <div className="bg-earth border border-gold/10 rounded-sm p-8 md:p-12">
                <form onSubmit={handleKundaliSubmit} className="space-y-6">
                  <div>
                    <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      data-testid={KUNDALI.fullNameInput}
                      value={kundaliForm.full_name}
                      onChange={handleKundaliChange}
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
                        data-testid={KUNDALI.emailInput}
                        value={kundaliForm.email}
                        onChange={handleKundaliChange}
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
                        data-testid={KUNDALI.phoneInput}
                        value={kundaliForm.phone}
                        onChange={handleKundaliChange}
                        required
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                        Date of Birth *
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          name="date_of_birth"
                          placeholder="DD/MM/YYYY"
                          data-testid={KUNDALI.dobInput}
                          value={kundaliForm.date_of_birth}
                          onChange={handleKundaliChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-4 pr-12 py-3 transition-all duration-300 font-body"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setShowKundaliPicker(!showKundaliPicker);
                            setShowBoyPicker(false);
                            setShowGirlPicker(false);
                          }}
                          className="absolute right-3 text-gold/60 hover:text-gold transition-colors cursor-pointer bg-transparent border-0"
                        >
                          <Calendar size={18} />
                        </button>
                        {showKundaliPicker && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowKundaliPicker(false)} />
                            <CustomDatePicker
                              value={kundaliForm.date_of_birth}
                              onChange={(val) => setKundaliForm({ ...kundaliForm, date_of_birth: val })}
                              onClose={() => setShowKundaliPicker(false)}
                            />
                          </>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                        Time of Birth *
                      </label>
                      <input
                        type="time"
                        name="time_of_birth"
                        data-testid={KUNDALI.tobInput}
                        value={kundaliForm.time_of_birth}
                        onChange={handleKundaliChange}
                        required
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative">
                      <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                        Place of Birth *
                      </label>
                      <input
                        type="text"
                        name="place_of_birth"
                        data-testid={KUNDALI.pobInput}
                        value={kundaliForm.place_of_birth}
                        onChange={handleKundaliChange}
                        placeholder="City, State, Country"
                        onBlur={() => setTimeout(() => setKundaliPlaceSuggestions([]), 250)}
                        required
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                      />
                      {kundaliPlaceSuggestions.length > 0 && (
                        <div className="absolute left-0 right-0 mt-1 bg-void border border-gold/30 rounded-sm shadow-2xl z-50 max-h-60 overflow-y-auto divide-y divide-gold/10">
                          {kundaliPlaceSuggestions.map((loc, idx) => (
                            <div
                              key={idx}
                              onClick={() => {
                                setKundaliForm({ ...kundaliForm, place_of_birth: loc.display_name });
                                setKundaliPlaceSuggestions([]);
                              }}
                              className="px-4 py-2.5 hover:bg-earth cursor-pointer text-sm font-body text-lotus/90 hover:text-gold transition-colors"
                            >
                              {loc.display_name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block font-accent text-gold text-sm uppercase tracking-widest mb-2">
                        Gender *
                      </label>
                      <select
                        name="gender"
                        data-testid={KUNDALI.genderSelect}
                        value={kundaliForm.gender}
                        onChange={handleKundaliChange}
                        required
                        className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="bg-void/50 border border-gold/20 p-4 rounded-sm flex items-start gap-3">
                    <Info size={20} className="text-gold flex-shrink-0 mt-0.5" />
                    <p className="font-body text-lotus/85 text-sm leading-relaxed">
                      Pt. Abhishek Gaur Ji manually analyzes your birth chart configuration, planetary placements, and Dasha cycles to prepare your Vedic report.
                    </p>
                  </div>

                  <button
                    type="submit"
                    data-testid={KUNDALI.submitButton}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-4 uppercase tracking-widest font-accent text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Generating Kundali...
                      </>
                    ) : (
                      "Generate Kundali"
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUpVariant}
            >
              <div className="text-center mb-12">
                <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                  Kundali Milan / Compatibility Check
                </h2>
                <p className="font-body text-lotus/70 text-lg">
                  Check astrological compatibility based on Ashtakoot Milan (Free Service)
                </p>
              </div>

              <div className="bg-earth border border-gold/10 rounded-sm p-8 md:p-12">
                <form onSubmit={handleMilanSubmit} className="space-y-8">
                  {/* Boy's Details */}
                  <div className="space-y-6">
                    <h3 className="font-heading text-2xl text-gold border-b border-gold/20 pb-3 flex items-center gap-2">
                      <span>🕉</span> Boy's Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Name *
                        </label>
                        <input
                          type="text"
                          name="boy_name"
                          data-testid={KUNDALI.milanBoyNameInput}
                          value={milanForm.boy_name}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Date of Birth *
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            name="boy_dob"
                            placeholder="DD/MM/YYYY"
                            data-testid={KUNDALI.milanBoyDobInput}
                            value={milanForm.boy_dob}
                            onChange={handleMilanChange}
                            required
                            className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-4 pr-12 py-3 transition-all duration-300 font-body"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setShowBoyPicker(!showBoyPicker);
                              setShowKundaliPicker(false);
                              setShowGirlPicker(false);
                            }}
                            className="absolute right-3 text-gold/60 hover:text-gold transition-colors cursor-pointer bg-transparent border-0"
                          >
                            <Calendar size={18} />
                          </button>
                          {showBoyPicker && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setShowBoyPicker(false)} />
                              <CustomDatePicker
                                value={milanForm.boy_dob}
                                onChange={(val) => setMilanForm({ ...milanForm, boy_dob: val })}
                                onClose={() => setShowBoyPicker(false)}
                              />
                            </>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Time of Birth *
                        </label>
                        <input
                          type="time"
                          name="boy_tob"
                          data-testid={KUNDALI.milanBoyTobInput}
                          value={milanForm.boy_tob}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                      <div className="relative">
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Place of Birth *
                        </label>
                        <input
                          type="text"
                          name="boy_pob"
                          data-testid={KUNDALI.milanBoyPobInput}
                          value={milanForm.boy_pob}
                          onChange={handleMilanChange}
                          placeholder="City, State, Country"
                          onBlur={() => setTimeout(() => setMilanBoyPlaceSuggestions([]), 250)}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                        {milanBoyPlaceSuggestions.length > 0 && (
                          <div className="absolute left-0 right-0 mt-1 bg-void border border-gold/30 rounded-sm shadow-2xl z-50 max-h-60 overflow-y-auto divide-y divide-gold/10">
                            {milanBoyPlaceSuggestions.map((loc, idx) => (
                              <div
                                key={idx}
                                onClick={() => {
                                  setMilanForm({ ...milanForm, boy_pob: loc.display_name });
                                  setMilanBoyPlaceSuggestions([]);
                                }}
                                className="px-4 py-2.5 hover:bg-earth cursor-pointer text-sm font-body text-lotus/90 hover:text-gold transition-colors"
                              >
                                {loc.display_name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Girl's Details */}
                  <div className="space-y-6">
                    <h3 className="font-heading text-2xl text-gold border-b border-gold/20 pb-3 flex items-center gap-2">
                      <span>🕉</span> Girl's Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Name *
                        </label>
                        <input
                          type="text"
                          name="girl_name"
                          data-testid={KUNDALI.milanGirlNameInput}
                          value={milanForm.girl_name}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Date of Birth *
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            name="girl_dob"
                            placeholder="DD/MM/YYYY"
                            data-testid={KUNDALI.milanGirlDobInput}
                            value={milanForm.girl_dob}
                            onChange={handleMilanChange}
                            required
                            className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm pl-4 pr-12 py-3 transition-all duration-300 font-body"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setShowGirlPicker(!showGirlPicker);
                              setShowKundaliPicker(false);
                              setShowBoyPicker(false);
                            }}
                            className="absolute right-3 text-gold/60 hover:text-gold transition-colors cursor-pointer bg-transparent border-0"
                          >
                            <Calendar size={18} />
                          </button>
                          {showGirlPicker && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setShowGirlPicker(false)} />
                              <CustomDatePicker
                                value={milanForm.girl_dob}
                                onChange={(val) => setMilanForm({ ...milanForm, girl_dob: val })}
                                onClose={() => setShowGirlPicker(false)}
                              />
                            </>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Time of Birth *
                        </label>
                        <input
                          type="time"
                          name="girl_tob"
                          data-testid={KUNDALI.milanGirlTobInput}
                          value={milanForm.girl_tob}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                      <div className="relative">
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Place of Birth *
                        </label>
                        <input
                          type="text"
                          name="girl_pob"
                          data-testid={KUNDALI.milanGirlPobInput}
                          value={milanForm.girl_pob}
                          onChange={handleMilanChange}
                          placeholder="City, State, Country"
                          onBlur={() => setTimeout(() => setMilanGirlPlaceSuggestions([]), 250)}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                        {milanGirlPlaceSuggestions.length > 0 && (
                          <div className="absolute left-0 right-0 mt-1 bg-void border border-gold/30 rounded-sm shadow-2xl z-50 max-h-60 overflow-y-auto divide-y divide-gold/10">
                            {milanGirlPlaceSuggestions.map((loc, idx) => (
                              <div
                                key={idx}
                                onClick={() => {
                                  setMilanForm({ ...milanForm, girl_pob: loc.display_name });
                                  setMilanGirlPlaceSuggestions([]);
                                }}
                                className="px-4 py-2.5 hover:bg-earth cursor-pointer text-sm font-body text-lotus/90 hover:text-gold transition-colors"
                              >
                                {loc.display_name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Contact Details */}
                  <div className="space-y-6">
                    <h3 className="font-heading text-2xl text-gold border-b border-gold/20 pb-3 flex items-center gap-2">
                      <Heart size={18} className="text-gold" /> Contact Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          data-testid={KUNDALI.milanEmailInput}
                          value={milanForm.email}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                      <div>
                        <label className="block font-accent text-lotus/70 text-xs uppercase tracking-widest mb-2">
                          Phone *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          data-testid={KUNDALI.milanPhoneInput}
                          value={milanForm.phone}
                          onChange={handleMilanChange}
                          required
                          className="w-full bg-void border border-gold/25 focus:border-gold focus:ring-1 focus:ring-gold text-lotus rounded-sm px-4 py-3 transition-all duration-300 font-body"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    data-testid={KUNDALI.milanSubmitButton}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-4 uppercase tracking-widest font-accent text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Generating Match...
                      </>
                    ) : (
                      "Generate Match"
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-16 px-6 md:px-12 lg:px-24 bg-earth">
        <div className="max-w-4xl mx-auto text-center">
          <p className="font-body text-lotus/60 text-sm italic leading-relaxed">
            Vedic astrology is offered for guidance and self-awareness. It is not a fatalistic prediction system. Your free will and actions shape your destiny. Consult with Pt. Abhishek Gaur Ji for a personal Jyotish session for deeper insights.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Kundali;
