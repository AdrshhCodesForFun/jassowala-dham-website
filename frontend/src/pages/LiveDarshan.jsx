import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Clock, Tv, Star, ShieldCheck, Play, Loader2 } from "lucide-react";
import { endpoints } from "../utils/api";
import { normalizeYouTubeEmbedUrl } from "../utils/youtube";
import { toast } from "sonner";

const LiveDarshan = () => {
  const [liveVideo, setLiveVideo] = useState(null);
  const [pastVideos, setPastVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPlayUrl, setCurrentPlayUrl] = useState("");
  const [currentPlayTitle, setCurrentPlayTitle] = useState("");
  const [currentPlayDesc, setCurrentPlayDesc] = useState("");
  
  const playerRef = useRef(null);

  const fetchDarshanData = useCallback(async () => {
    try {
      const [liveRes, pastRes] = await Promise.all([
        endpoints.getLiveVideo().catch(() => ({ data: { video: null } })),
        endpoints.getVideos("darshan")
      ]);

      const live = liveRes.data?.video;
      const past = pastRes.data?.videos || [];

      setLiveVideo(live);
      setPastVideos(past);

      if (live) {
        setCurrentPlayUrl(live.youtube_url);
        setCurrentPlayTitle(live.title);
        setCurrentPlayDesc(live.description || "Divine Live Darshan from the sanctum sanctorum.");
      } else if (past.length > 0) {
        setCurrentPlayUrl(past[0].youtube_url);
        setCurrentPlayTitle(past[0].title);
        setCurrentPlayDesc(past[0].description || "Divine Darshan from the Jassowala Dham.");
      } else {
        // Fallback live stream
        const fallbackUrl = "https://www.youtube.com/embed/live_stream?channel=UCSRqVH3IzLgp5EwvEuI1gaw";
        setCurrentPlayUrl(fallbackUrl);
        setCurrentPlayTitle("Live Darshan");
        setCurrentPlayDesc("Experience the sacred rituals and daily aartis from anywhere in the world.");
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching live darshan data:", error);
      }
      toast.error("Failed to load Live Darshan information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDarshanData();
  }, [fetchDarshanData]);

  const playVideo = (video) => {
    setCurrentPlayUrl(video.youtube_url);
    setCurrentPlayTitle(video.title);
    setCurrentPlayDesc(video.description || "");
    
    // Smooth scroll to player
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  };

  // Helper to extract YouTube video ID to show high quality thumbnails
  const getYTThumbnail = (url) => {
    if (!url) return "https://images.unsplash.com/photo-1606298855672-3efb63017be8";
    
    // Check for embed format: youtube.com/embed/VIDEO_ID
    let match = url.match(/embed\/([^/?]+)/);
    if (match && match[1]) {
      return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }
    
    // Check for watch format: youtube.com/watch?v=VIDEO_ID
    match = url.match(/[?&]v=([^&#]+)/);
    if (match && match[1]) {
      return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }
    
    // Check for short format: youtu.be/VIDEO_ID
    match = url.match(/youtu\.be\/([^/?]+)/);
    if (match && match[1]) {
      return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
    }

    return "https://images.unsplash.com/photo-1606298855672-3efb63017be8";
  };

  return (
    <div className="bg-void pt-20 text-lotus min-h-screen">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1731786577519-1b6eef259e28"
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
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-crimson"></span>
            </span>
            <p className="font-accent text-crimson text-sm uppercase tracking-widest font-bold">
              LIVE DARSHAN
            </p>
          </div>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Be Present in the Divine Light
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Receive Maa Kali's Grace in Real-Time
          </p>
        </motion.div>
      </section>

      {/* Main Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 size={40} className="animate-spin text-gold" />
          <p className="font-accent text-gold text-sm uppercase tracking-widest">Connecting to live feed...</p>
        </div>
      ) : (
        <>
          {/* Live Player Section */}
          <section ref={playerRef} className="py-24 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
            <div className="max-w-5xl mx-auto">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="space-y-8"
              >
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 border border-gold/30 px-4 py-1.5 rounded-full bg-void/50 text-gold font-accent text-xs uppercase tracking-widest">
                    <Tv size={14} /> Playing: {currentPlayTitle}
                  </div>
                  <h2 className="font-heading text-3xl md:text-4xl text-lotus">
                    Sanctum Sanctorum Live
                  </h2>
                </div>

                {/* Styled Video Player Container */}
                <div className="video-container relative aspect-video bg-void border-2 border-gold rounded-sm overflow-hidden shadow-[0_0_30px_rgba(201,147,58,0.2)]">
                  {currentPlayUrl ? (
                    <iframe
                      src={normalizeYouTubeEmbedUrl(currentPlayUrl)}
                      title={currentPlayTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full border-0"
                    ></iframe>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <p className="font-accent text-lotus/50">Live feed temporarily offline</p>
                    </div>
                  )}
                </div>

                {/* Description info */}
                <div className="bg-void/50 border border-gold/10 p-6 rounded-sm space-y-2">
                  <h4 className="font-heading text-lg text-gold">{currentPlayTitle}</h4>
                  <p className="font-body text-lotus/80 text-base leading-relaxed">
                    {currentPlayDesc}
                  </p>
                </div>
              </motion.div>
            </div>
          </section>

          {/* Darshan Schedule Section */}
          <section className="py-24 px-6 md:px-12 lg:px-24 bg-void">
            <div className="max-w-5xl mx-auto">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUpVariant}
                className="text-center mb-16"
              >
                <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                  Daily Darshan Schedule
                </h2>
                <p className="font-body text-lotus/70 text-lg">
                  Join the daily rituals in person or via live stream (Indian Standard Time)
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    time: "5:00 AM",
                    title: "Mangla Aarti",
                    description: "First prayers to awaken the Divine presence, performed in deep silence.",
                    icon: "🌅"
                  },
                  {
                    time: "6:00 AM - 7:00 AM",
                    title: "Shringar Darshan",
                    description: "Viewing the beautiful adornments and floral decoration of Maa Kali.",
                    icon: "🌺"
                  },
                  {
                    time: "12:00 PM",
                    title: "Bhog Aarti",
                    description: "Noon offerings of food offerings (prasad) with traditional chants.",
                    icon: "☀️"
                  },
                  {
                    time: "6:30 PM",
                    title: "Sandhya Aarti",
                    description: "Grand evening oil lamp ceremony with full drums and bells.",
                    icon: "🔥"
                  },
                  {
                    time: "8:30 PM",
                    title: "Shayan Aarti",
                    description: "Final nightly prayers to rest the deities for the evening.",
                    icon: "🌙"
                  },
                  {
                    time: "Tuesdays 10:00 AM / Fridays 11:00 PM",
                    title: "Special Havan & Kali Ratri",
                    description: "Weekly grand fire offerings and tantric night Pujas.",
                    icon: "🔱"
                  }
                ].map((schedule, index) => (
                  <motion.div
                    key={schedule.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="bg-earth border border-gold/15 rounded-sm p-6 hover:border-gold hover:shadow-[0_0_20px_rgba(201,147,58,0.15)] transition-all duration-500 flex items-start gap-4"
                  >
                    <span className="text-4xl select-none">{schedule.icon}</span>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-1.5 text-gold">
                        <Clock size={14} />
                        <span className="font-accent text-xs uppercase tracking-widest font-bold">
                          {schedule.time}
                        </span>
                      </div>
                      <h3 className="font-heading text-lg text-lotus">{schedule.title}</h3>
                      <p className="font-body text-lotus/70 text-sm leading-relaxed">
                        {schedule.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Features / Benefits Section */}
          <section className="py-16 px-6 md:px-12 bg-earth/50 border-y border-gold/10">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex items-center gap-4 p-4">
                <div className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold bg-void">
                  <Star size={20} />
                </div>
                <div>
                  <h4 className="font-heading text-base text-lotus">HD Quality Feed</h4>
                  <p className="font-body text-lotus/60 text-xs mt-1">High-definition audio and visual broadcast.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4">
                <div className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold bg-void">
                  <Clock size={20} />
                </div>
                <div>
                  <h4 className="font-heading text-base text-lotus">24/7 Availability</h4>
                  <p className="font-body text-lotus/60 text-xs mt-1">Continuous live access to the temple sanctum.</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4">
                <div className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold bg-void">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="font-heading text-base text-lotus">Multiple Angles</h4>
                  <p className="font-body text-lotus/60 text-xs mt-1">Dynamic camera perspectives of various rituals.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Recorded Darshans / Past Recordings */}
          {pastVideos.length > 0 && (
            <section className="py-24 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
              <div className="max-w-7xl mx-auto">
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUpVariant}
                  className="text-center mb-16"
                >
                  <h2 className="font-heading text-3xl md:text-4xl text-lotus mb-4">
                    Recorded Darshans & Festivals
                  </h2>
                  <p className="font-body text-lotus/70 text-lg">
                    Revisit the auspicious moments and past celebrations
                  </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {pastVideos.map((video) => (
                    <motion.div
                      key={video.id}
                      onClick={() => playVideo(video)}
                      className="bg-void border border-gold/10 rounded-sm overflow-hidden hover:border-gold/45 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500 cursor-pointer flex flex-col group"
                      whileHover={{ y: -5 }}
                    >
                      <div className="relative aspect-video bg-earth overflow-hidden">
                        <img
                          src={getYTThumbnail(video.youtube_url)}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-void/50 flex items-center justify-center group-hover:bg-void/30 transition-colors duration-300">
                          <div className="w-14 h-14 rounded-full bg-gold/25 border border-gold/50 flex items-center justify-center group-hover:bg-gold/80 group-hover:text-void text-gold transition-all duration-300">
                            <Play size={20} className="fill-current ml-1" />
                          </div>
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <h3 className="font-heading text-base text-lotus group-hover:text-gold transition-colors">
                            {video.title}
                          </h3>
                          {video.description && (
                            <p className="font-body text-lotus/60 text-xs line-clamp-2 leading-relaxed">
                              {video.description}
                            </p>
                          )}
                        </div>
                        <span className="font-accent text-[10px] text-gold/60 uppercase tracking-widest mt-4 block">
                          Category: {video.category}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default LiveDarshan;
