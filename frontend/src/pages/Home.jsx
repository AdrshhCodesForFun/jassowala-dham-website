import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Particles from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import Marquee from "react-fast-marquee";
import { Flame, Users, Calendar, Sparkles, ChevronDown } from "lucide-react";
import { HOME } from "../constants/testIds";
import { PARTICLE_COUNT, PARTICLE_DENSITY_AREA } from "../constants/appConstants";
import { endpoints } from "../utils/api";

// Helper to request optimized image size from Unsplash
const getThumbnailUrl = (url, width = 400) => {
  if (!url) return "";
  if (url.includes("unsplash.com")) {
    if (url.includes("w=")) {
      return url.replace(/w=\d+/, `w=${width}`);
    }
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}w=${width}`;
  }
  return url;
};

const Home = () => {
  const [particlesInit, setParticlesInit] = useState(false);
  const [events, setEvents] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [teachings, setTeachings] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [liveStreamUrl, setLiveStreamUrl] = useState("");
  const [homeImages, setHomeImages] = useState({
    hero_bg: "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/6b19dddf20b891863fcd4fbbe41fe0be05d39c1314e0bf9b20d5b3c4327e459b.png",
    about_guru: "https://images.unsplash.com/photo-1606298855672-3efb63017be8",
    seva_bg: "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/d3a650fb492e8166a25e4417b8e448aae22f7888ba3f4354c6884247b955fadf.png"
  });

  const fetchData = useCallback(async () => {
    try {
      const [eventsRes, testimonialsRes, teachingsRes, galleryRes, homeImagesRes] =
        await Promise.all([
          endpoints.getEvents(),
          endpoints.getTestimonials(),
          endpoints.getTeachings(),
          endpoints.getGallery(),
          endpoints.getHomeImages().catch(() => ({ data: null }))
        ]);

      setEvents((eventsRes.data.events || []).slice(0, 3));
      setTestimonials((testimonialsRes.data.testimonials || []).slice(0, 3));
      setTeachings((teachingsRes.data.teachings || []).slice(0, 3));
      setGalleryItems((galleryRes.data.gallery || []).slice(0, 6));
      
      if (homeImagesRes && homeImagesRes.data) {
        setHomeImages(prev => ({
          hero_bg: homeImagesRes.data.hero_bg || prev.hero_bg,
          about_guru: homeImagesRes.data.about_guru || prev.about_guru,
          seva_bg: homeImagesRes.data.seva_bg || prev.seva_bg
        }));
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching data:", error);
      }
    }
  }, []);

  useEffect(() => {
    fetchData();

    endpoints.getLiveVideo()
      .then(res => {
        if (res.data && res.data.video) {
          setLiveStreamUrl(res.data.video.youtube_url);
        }
      })
      .catch(err => {
        console.error("Failed to fetch live stream url:", err);
        setLiveStreamUrl("https://www.youtube.com/embed/live_stream?channel=UCSRqVH3IzLgp5EwvEuI1gaw");
      });
  }, [fetchData]);

  const initParticles = async (engine) => {
    await loadSlim(engine);
    setParticlesInit(true);
  };

  const particlesOptions = {
    fullScreen: false,
    particles: {
      number: {
        value: PARTICLE_COUNT,
        density: {
          enable: true,
          area: PARTICLE_DENSITY_AREA,
        },
      },
      color: {
        value: "#FFD700",
      },
      shape: {
        type: "circle",
      },
      opacity: {
        value: 0.5,
        random: true,
        animation: {
          enable: true,
          speed: 0.5,
          minimumValue: 0.1,
          sync: false,
        },
      },
      size: {
        value: 3,
        random: true,
        animation: {
          enable: true,
          speed: 2,
          minimumValue: 0.5,
          sync: false,
        },
      },
      move: {
        enable: true,
        speed: 1,
        direction: "top",
        random: false,
        straight: false,
        outModes: {
          default: "out",
        },
      },
    },
    detectRetina: true,
  };

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  };

  return (
    <div className="bg-void text-lotus overflow-x-hidden">
      {/* Hero Section */}
      <section
        data-testid={HOME.heroSection}
        className="relative h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={homeImages.hero_bg}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-void/90 via-void/70 to-void"></div>
        </div>

        {/* Particles */}
        <div className="absolute inset-0 z-10">
          <Particles
            id="tsparticles"
            init={initParticles}
            options={particlesOptions}
          />
        </div>

        {/* Sacred Geometry Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-5 z-0">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/8624c9095af015d651b45aacab3f2858beb83a90b90752a6037824f12658e819.png"
            alt=""
            className="w-96 h-96 animate-spin-slow"
          />
        </div>

        {/* Content */}
        <div className="relative z-20 text-center px-6 space-y-6 w-full max-w-4xl mx-auto">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="font-body text-gold text-xs sm:text-base md:text-lg lg:text-xl"
          >
            या देवी सर्वभूतेषु शक्ति रूपेण संस्थिता। नमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
            className="font-heading text-3xl sm:text-5xl md:text-7xl lg:text-8xl text-gradient-gold tracking-widest"
          >
            JAI MAA KALI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="font-body text-ash text-base sm:text-xl md:text-2xl italic max-w-3xl mx-auto"
          >
            Experience the Divine at Jassowala Dham
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="font-body text-text-muted text-xs sm:text-sm md:text-base"
          >
            Under the sacred guidance of Peethadheeshwar Pt. Abhishek Gaur Ji
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-6"
          >
            <Link
              to="/puja-booking"
              data-testid={HOME.bookPujaButton}
              className="bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm"
            >
              Book a Puja
            </Link>
            <Link
              to="/about"
              data-testid={HOME.exploreButton}
              className="bg-transparent border border-gold/50 text-gold hover:bg-gold/10 transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm"
            >
              Explore the Dham
            </Link>
          </motion.div>
        </div>

        {/* Scroll to Enter Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-gold flex flex-col items-center gap-2 z-20"
        >
          <span className="font-accent text-xs uppercase tracking-widest">
            Scroll to Enter
          </span>
          <ChevronDown size={24} className="animate-bounce" />
        </motion.div>
      </section>

      {/* Event Ticker */}
      <div className="bg-crimson border-y border-gold/20 py-3">
        <Marquee gradient={false} speed={50}>
          <div className="flex items-center gap-8 font-accent text-gold text-sm uppercase tracking-widest">
            <span>🕉 Navratri Mahapuja — Sept 2025</span>
            <span className="text-gold/50">·</span>
            <span>Kali Ashtami Special Havan</span>
            <span className="text-gold/50">·</span>
            <span>Guru Dakshina Seva Open</span>
            <span className="text-gold/50">·</span>
            <span>🕉 Jai Maa Kali 🕉</span>
            <span className="text-gold/50">·</span>
          </div>
        </Marquee>
      </div>

      {/* Welcome Section */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          >
            {/* Image */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-transparent rounded-sm"></div>
              <div className="relative border-2 border-gold/20 rounded-sm overflow-hidden">
                <img
                  src={homeImages.about_guru}
                  alt="Pt. Abhishek Gaur Ji"
                  className="w-full h-[500px] object-cover"
                />
              </div>
            </div>

            {/* Content */}
            <div className="space-y-6">
              <p className="font-accent text-gold text-sm uppercase tracking-widest">
                Peethadheeshwar
              </p>
              <h2 className="font-heading text-4xl md:text-5xl text-lotus">
                A Living Tradition of Maa Kali's Grace
              </h2>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                Jassowala Dham stands as a beacon of ancient tantric wisdom,
                where the eternal flame of devotion burns bright under the
                guidance of Peethadheeshwar Pt. Abhishek Gaur Ji. For over 25
                years, this sacred space has been a sanctuary for seekers of the
                Divine Mother.
              </p>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                Here, tradition meets transformation. Through daily rituals,
                sacred ceremonies, and profound teachings, devotees from across
                the world experience Maa Kali's fierce compassion and
                transcendent grace.
              </p>
              <blockquote className="border-l-2 border-gold pl-6 py-4">
                <p className="font-accent text-crimson text-xl md:text-2xl italic leading-loose">
                  "Those who seek Her with a pure heart — Maa reveals herself in
                  every breath."
                </p>
              </blockquote>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 font-accent text-gold hover:text-gold-light transition-colors duration-300 text-sm uppercase tracking-widest"
              >
                Learn About Our Lineage
                <span>→</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Four Pillars Stats */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUpVariant}
          className="max-w-7xl mx-auto"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Flame size={32} />,
                number: "25+",
                label: "Years",
                description: "Of Unbroken Spiritual Tradition",
              },
              {
                icon: <Users size={32} />,
                number: "10,000+",
                label: "Devotees",
                description: "Touched by Maa's Grace",
              },
              {
                icon: <Calendar size={32} />,
                number: "365",
                label: "Days",
                description: "Nityapuja at the Sacred Kund",
              },
              {
                icon: <Sparkles size={32} />,
                number: "108",
                label: "Rituals",
                description: "Performed Every Navratri",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-earth border border-gold/10 rounded-sm p-8 text-center hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="text-gold mb-4 flex justify-center">
                  {stat.icon}
                </div>
                <div className="font-heading text-5xl text-gold mb-2">
                  {stat.number}
                </div>
                <div className="font-accent text-lotus text-sm uppercase tracking-widest mb-2">
                  {stat.label}
                </div>
                <div className="font-body text-lotus/60 text-sm">
                  {stat.description}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Upcoming Events */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-4">
              Sacred Calendar
            </h2>
            <p className="font-body text-lotus/70 text-lg">Upcoming Events</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-void border border-gold/10 rounded-sm overflow-hidden hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="relative h-48">
                  <img
                    src={event.image_url || "https://images.unsplash.com/photo-1606298855672-3efb63017be8"}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-gold text-void px-3 py-1 font-accent text-xs uppercase tracking-widest">
                    {event.date}
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <h3 className="font-heading text-xl text-lotus">
                    {event.title}
                  </h3>
                  <p className="font-body text-lotus/70 text-sm line-clamp-3">
                    {event.description}
                  </p>
                  <Link
                    to="/events"
                    className="inline-block font-accent text-gold text-xs uppercase tracking-widest hover:text-gold-light transition-colors duration-300"
                  >
                    Know More →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/events"
              className="inline-block bg-transparent border border-gold/50 text-gold hover:bg-gold/10 transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm"
            >
              View Full Calendar
            </Link>
          </div>
        </div>
      </section>

      {/* Live Darshan Teaser */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUpVariant}
          className="max-w-7xl mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-crimson rounded-full animate-pulse"></div>
                <p className="font-accent text-crimson text-sm uppercase tracking-widest">
                  🔴 Live Darshan — Available Daily
                </p>
              </div>
              <h2 className="font-heading text-4xl md:text-5xl text-lotus">
                Join Us in Divine Presence
              </h2>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                Experience the sacred rituals and daily aartis from anywhere in
                the world. Connect with Maa Kali's divine energy through our
                live streaming services.
              </p>
              <div className="space-y-2">
                <p className="font-body text-lotus/70 text-sm">
                  <span className="text-gold">Morning Aarti:</span> 5:00 AM IST
                </p>
                <p className="font-body text-lotus/70 text-sm">
                  <span className="text-gold">Evening Aarti:</span> 6:30 PM IST
                </p>
              </div>
              <Link
                to="/live-darshan"
                className="inline-block bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm"
              >
                Join Live Darshan
              </Link>
            </div>

            <div className="relative">
              <div className="aspect-video bg-earth border-2 border-gold/20 rounded-sm overflow-hidden shadow-2xl relative w-full h-full">
                {liveStreamUrl ? (
                  <iframe
                    src={liveStreamUrl}
                    title="Jassowala Dham Live Darshan"
                    className="absolute inset-0 w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-gold/20 flex items-center justify-center mx-auto">
                        <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-gold border-b-[12px] border-b-transparent ml-1"></div>
                      </div>
                      <p className="font-accent text-lotus/60 text-sm uppercase tracking-widest">
                        Live Stream Available
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-lotus">
              Devotee Stories
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-void border border-gold/10 rounded-sm p-8 hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="text-gold text-5xl mb-4">"</div>
                <p className="font-body text-lotus/80 italic text-base leading-relaxed mb-6 line-clamp-4">
                  {testimonial.text || testimonial.testimonial}
                </p>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(testimonial.rating || 5)].map((_, i) => (
                    <span key={i} className="text-gold text-sm">
                      ★
                    </span>
                  ))}
                </div>
                <p className="font-accent text-gold text-xs uppercase tracking-widest">
                  {testimonial.name}
                </p>
                <p className="font-body text-lotus/60 text-xs">
                  {testimonial.location || testimonial.city}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Teachings Preview */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-4">
              Words from the Sacred Path
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {teachings.map((teaching, index) => (
              <motion.div
                key={teaching.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-earth border border-gold/10 rounded-sm overflow-hidden hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                {teaching.image_url && (
                  <div className="h-48">
                    <img
                      src={teaching.image_url}
                      alt={teaching.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <span className="inline-block bg-gold/20 text-gold px-3 py-1 font-accent text-xs uppercase tracking-widest rounded-sm">
                    {teaching.category}
                  </span>
                  <h3 className="font-heading text-xl text-lotus">
                    {teaching.title}
                  </h3>
                  <p className="font-body text-lotus/70 text-sm line-clamp-3">
                    {teaching.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs font-body text-lotus/60">
                    <span>{teaching.date}</span>
                    <span>{teaching.read_time}</span>
                  </div>
                  <Link
                    to={"/teachings/" + teaching.id}
                    className="inline-block font-accent text-gold text-xs uppercase tracking-widest hover:text-gold-light transition-colors duration-300"
                  >
                    Read More →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Teaser */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-4">
              Glimpses of the Divine
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative aspect-square overflow-hidden rounded-sm group cursor-pointer"
              >
                <img
                  src={getThumbnailUrl(item.image_url || item.url, 400)}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4">
                  <p className="font-accent text-gold text-xs uppercase tracking-widest">
                    {item.title}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/gallery"
              className="inline-block bg-transparent border border-gold/50 text-gold hover:bg-gold/10 transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm"
            >
              Explore Full Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* Seva CTA */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-crimson relative overflow-hidden grain-texture">
        <div className="absolute inset-0 opacity-10">
          <img
            src={homeImages.seva_bg}
            alt=""
            className="w-full h-full object-cover"
          />
        </div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUpVariant}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-6">
            Join the Sacred Circle of Seva
          </h2>
          <p className="font-body text-lotus/90 text-lg leading-relaxed mb-8">
            Seva is not service — it is sacred participation in the Divine's
            work. When you offer your time, energy, and devotion at Jassowala
            Dham, you become part of something eternal.
          </p>
          <Link
            to="/seva"
            className="inline-block bg-lotus text-crimson border border-gold hover:bg-gold hover:text-void transition-all duration-300 rounded-sm px-10 py-4 uppercase tracking-widest font-accent text-sm font-bold"
          >
            Register as Sevak
          </Link>
        </motion.div>
      </section>

      {/* Contact & Map Strip */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void border-t border-gold/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="aspect-video w-full rounded-sm border border-gold/20 overflow-hidden shadow-2xl relative group hover:border-gold/40 transition-colors duration-300">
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full border border-gold/20 flex items-center justify-center flex-shrink-0 text-gold bg-earth">
                  <span>📍</span>
                </div>
                <div>
                  <p className="font-accent text-gold text-xs uppercase tracking-widest mb-1">Address</p>
                  <p className="font-body text-lotus/80 text-lg leading-relaxed">
                    Jassowala Dham Temple<br />
                    Jassowala Dham, Road, Herbertpur, Jassowala, Uttarakhand - 248142
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full border border-gold/20 flex items-center justify-center flex-shrink-0 text-gold bg-earth">
                  <span>📞</span>
                </div>
                <div>
                  <p className="font-accent text-gold text-xs uppercase tracking-widest mb-1">Phone</p>
                  <p className="font-body text-lotus/80 text-lg">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full border border-gold/20 flex items-center justify-center flex-shrink-0 text-gold bg-earth">
                  <span>✉️</span>
                </div>
                <div>
                  <p className="font-accent text-gold text-xs uppercase tracking-widest mb-1">Email</p>
                  <p className="font-body text-lotus/80 text-lg">contact@jassowala.org</p>
                </div>
              </div>

              <Link to="/contact" className="inline-block bg-transparent border border-gold/50 text-gold hover:bg-gold/10 transition-all duration-300 rounded-sm px-8 py-3 uppercase tracking-widest font-accent text-sm">
                Contact Us
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
