import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, ChevronDown } from "lucide-react";
import { NAVIGATION } from "../constants/testIds";
import { SCROLL_THRESHOLD_PX } from "../constants/appConstants";
import AuthModal from "./AuthModal";
import { toast } from "sonner";
import OmIcon from "./OmIcon";

const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showServices, setShowServices] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowDropdown(false);
    setShowServices(false);
  }, [location]);

  useEffect(() => {
    const cached = localStorage.getItem("devotee_user");
    if (cached) {
      setUser(JSON.parse(cached));
    } else {
      if (location.pathname === "/admin") {
        return;
      }
      const dismissed = sessionStorage.getItem("login_popup_dismissed");
      if (!dismissed) {
        const timer = setTimeout(() => {
          setIsAuthOpen(true);
        }, 10000);
        return () => clearTimeout(timer);
      }
    }
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("devotee_user");
    localStorage.removeItem("auth_token");
    setUser(null);
    setShowDropdown(false);
    toast.success("Logged out successfully. Jai Maa Kali!");
    navigate("/");
  };

  const navLinks = [
    { path: "/", label: "Home", testId: NAVIGATION.homeLink },
    { path: "/events", label: "Events", testId: NAVIGATION.eventsLink },
    { path: "/puja-booking", label: "Puja Booking", testId: NAVIGATION.pujaBookingLink },
    { path: "/gallery", label: "Gallery", testId: NAVIGATION.galleryLink },
    { path: "/teachings", label: "Teachings", testId: NAVIGATION.teachingsLink },
    { path: "/live-darshan", label: "Live Darshan", testId: NAVIGATION.liveDarshanLink },
    { path: "/seva", label: "Seva", testId: NAVIGATION.sevaLink },
    { path: "/kundali", label: "Kundali", testId: NAVIGATION.kundaliLink },
    { path: "/contact", label: "Contact", testId: NAVIGATION.contactLink },
    { path: "/shop", label: "Shop", testId: NAVIGATION.shopLink || "nav-shop" },
    { path: "/about", label: "About", testId: NAVIGATION.aboutLink },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? "backdrop-blur-xl bg-void/80 border-b border-gold/20 shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-6 h-20">
            {/* Logo */}
            <Link
              to="/"
              data-testid={NAVIGATION.logo}
              className="flex items-center gap-3 group whitespace-nowrap flex-shrink-0"
            >
              <div className="relative flex-shrink-0">
                <div className="w-11 h-11 xl:w-13 xl:h-13 rounded-full border-2 border-gold flex items-center justify-center animate-spin-slow bg-void/30">
                  <OmIcon className="w-6 h-6 xl:w-7 xl:h-7 text-gold" />
                </div>
              </div>
              <div className="hidden sm:block">
                <h1 className="font-heading text-gold text-[16px] xl:text-[19px] tracking-[0.12em] leading-none flex flex-col font-bold">
                  <span>JASSOWALA</span>
                  <span className="mt-1 text-gold-light/90">DHAM</span>
                </h1>
              </div>
            </Link>

            {/* Desktop Navigation & Actions */}
            <div className="hidden xl:flex items-center gap-3.5 xl:gap-5 flex-shrink-0 ml-auto">
              <Link
                to="/"
                data-testid={NAVIGATION.homeLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Home
              </Link>
              
              <Link
                to="/events"
                data-testid={NAVIGATION.eventsLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/events"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Events
              </Link>

              {/* Services Dropdown */}
              <div
                className="relative py-2"
                onMouseEnter={() => setShowServices(true)}
                onMouseLeave={() => setShowServices(false)}
              >
                <button
                  className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold flex items-center gap-1 focus:outline-none whitespace-nowrap ${
                    ["/puja-booking", "/seva", "/kundali"].includes(location.pathname)
                      ? "text-gold"
                      : "text-lotus/70"
                  }`}
                >
                  Services <ChevronDown size={12} className={`transition-transform duration-300 ${showServices ? "rotate-180" : ""}`} />
                </button>
                {showServices && (
                  <div className="absolute left-0 mt-1 w-52 bg-earth border border-gold/25 rounded-sm shadow-2xl p-2 z-55">
                    <Link
                      to="/puja-booking"
                      onClick={() => setShowServices(false)}
                      className="flex items-center gap-2 px-3 py-2.5 font-accent text-xs uppercase tracking-wider text-lotus/85 hover:bg-gold/10 hover:text-gold transition-colors duration-200"
                    >
                      Puja Booking
                    </Link>
                    <Link
                      to="/kundali"
                      onClick={() => setShowServices(false)}
                      className="flex items-center gap-2 px-3 py-2.5 font-accent text-xs uppercase tracking-wider text-lotus/85 hover:bg-gold/10 hover:text-gold transition-colors duration-200"
                    >
                      Kundali Services
                    </Link>
                    <Link
                      to="/seva"
                      onClick={() => setShowServices(false)}
                      className="flex items-center gap-2 px-3 py-2.5 font-accent text-xs uppercase tracking-wider text-lotus/85 hover:bg-gold/10 hover:text-gold transition-colors duration-200"
                    >
                      Seva Registration
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/gallery"
                data-testid={NAVIGATION.galleryLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/gallery"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Gallery
              </Link>
              <Link
                to="/teachings"
                data-testid={NAVIGATION.teachingsLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/teachings" || location.pathname.startsWith("/teachings/")
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Teachings
              </Link>
              <Link
                to="/live-darshan"
                data-testid={NAVIGATION.liveDarshanLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap flex items-center gap-1.5 ${
                  location.pathname === "/live-darshan"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                <span className="w-1.5 h-1.5 bg-crimson rounded-full animate-pulse"></span> Live Darshan
              </Link>
              <Link
                to="/contact"
                data-testid={NAVIGATION.contactLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/contact"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Contact
              </Link>
              <Link
                to="/shop"
                data-testid={NAVIGATION.shopLink || "nav-shop"}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/shop"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                Shop
              </Link>

              <Link
                to="/about"
                data-testid={NAVIGATION.aboutLink}
                className={`font-accent text-xs xl:text-sm uppercase tracking-wider font-semibold transition-all duration-300 hover:text-gold whitespace-nowrap ${
                  location.pathname === "/about"
                    ? "text-gold border-b-2 border-gold"
                    : "text-lotus/70"
                }`}
              >
                About
              </Link>

              <Link
                to="/puja-booking"
                className="bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-4 xl:px-6 py-2 uppercase tracking-wider font-accent text-xs xl:text-sm font-semibold whitespace-nowrap"
              >
                Book a Puja
              </Link>

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="font-accent text-xs xl:text-sm text-gold uppercase tracking-wider font-semibold hover:text-gold-light flex items-center gap-1.5 focus:outline-none whitespace-nowrap"
                  >
                    <span>🕉</span> {user.name.split(" ")[0]}
                  </button>
                  {showDropdown && (
                    <div className="absolute right-0 mt-3 w-48 bg-earth border border-gold/20 rounded-sm shadow-2xl p-2 z-50">
                      <Link
                        to="/my-bookings"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 px-3 py-2 font-accent text-xs uppercase tracking-wider text-lotus/85 hover:bg-gold/10 hover:text-gold transition-colors duration-200"
                      >
                        <User size={14} /> My Bookings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 font-accent text-xs uppercase tracking-wider text-crimson hover:bg-crimson/10 transition-colors duration-200 text-left focus:outline-none cursor-pointer"
                      >
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="font-accent text-xs xl:text-sm text-lotus/75 hover:text-gold uppercase tracking-wider font-semibold transition-colors duration-300 cursor-pointer whitespace-nowrap"
                >
                  Sign In
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              data-testid={NAVIGATION.mobileMenuButton}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden text-gold p-2 cursor-pointer"
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 xl:hidden">
          <div
            className="absolute inset-0 bg-void/95 backdrop-blur-xl"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative h-full flex flex-col items-center justify-center gap-5 p-6 overflow-y-auto pt-24">
            <div className="absolute top-0 left-0 w-full h-full opacity-5">
              <img
                src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/8624c9095af015d651b45aacab3f2858beb83a90b90752a6037824f12658e819.png"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                data-testid={link.testId}
                className={`font-accent text-lg uppercase tracking-wider transition-all duration-300 hover:text-gold relative z-10 whitespace-nowrap ${
                  location.pathname === link.path ? "text-gold" : "text-lotus"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  to="/my-bookings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-accent text-lg uppercase tracking-wider text-gold hover:text-gold-light relative z-10 mt-4 flex items-center gap-2"
                >
                  <User size={18} /> My Bookings ({user.name.split(" ")[0]})
                </Link>
                <button
                  onClick={handleLogout}
                  className="font-accent text-lg uppercase tracking-wider text-crimson hover:text-red-400 relative z-10 flex items-center gap-2 focus:outline-none cursor-pointer"
                >
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsAuthOpen(true);
                }}
                className="font-accent text-lg uppercase tracking-wider text-gold hover:text-gold-light relative z-10 mt-4 focus:outline-none cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Auth Modal Overlay */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          sessionStorage.setItem("login_popup_dismissed", "true");
        }}
        onSuccess={(u) => {
          setUser(u);
          setIsAuthOpen(false);
        }}
      />
    </>
  );
};

export default Navigation;
