import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, Clock, User, Search, Play, Loader2 } from "lucide-react";
import { endpoints } from "../utils/api";
import { normalizeYouTubeEmbedUrl } from "../utils/youtube";
import { toast } from "sonner";

const Teachings = () => {
  const [teachings, setTeachings] = useState([]);
  const [teachingVideos, setTeachingVideos] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [videosLoading, setVideosLoading] = useState(false);

  const fetchTeachings = useCallback(async () => {
    try {
      const response = await endpoints.getTeachings();
      setTeachings(response.data.teachings || []);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching teachings:", error);
      }
      toast.error("Failed to load spiritual teachings.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTeachingVideos = useCallback(async () => {
    setVideosLoading(true);
    try {
      const response = await endpoints.getVideos("teaching");
      const videos = response.data.videos || [];
      setTeachingVideos(videos);
      if (videos.length > 0) {
        setActiveVideo(videos[0]);
      }
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching teaching videos:", error);
      }
    } finally {
      setVideosLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachings();
    fetchTeachingVideos();
  }, [fetchTeachings, fetchTeachingVideos]);

  // Client side filtering & searching
  const filteredTeachings = teachings.filter((teaching) => {
    const matchesCategory = filter === "All" || teaching.category === filter;
    const matchesSearch =
      teaching.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      teaching.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
            Home / Teachings
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Words from the Sacred Path
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Spiritual Teachings & Insights by Pt. Abhishek Gaur Ji
          </p>
        </motion.div>
      </section>

      {/* Video Discourses Banner (If available) */}
      {activeVideo && (
        <section className="py-24 px-6 md:px-12 lg:px-24 bg-earth grain-texture border-b border-gold/15">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Active video player */}
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 border border-gold/30 px-4 py-1.5 rounded-full bg-void/50 text-gold font-accent text-[10px] uppercase tracking-widest">
                  <Play size={12} /> Video Discourse
                </div>
                <div className="video-container relative aspect-video bg-void border border-gold rounded-sm overflow-hidden shadow-[0_0_20px_rgba(201,147,58,0.15)]">
                  <iframe
                    src={normalizeYouTubeEmbedUrl(activeVideo.youtube_url)}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="p-4 bg-void/40 border border-gold/10 rounded-sm">
                  <h3 className="font-heading text-xl text-lotus">{activeVideo.title}</h3>
                  <p className="font-body text-lotus/75 text-sm mt-1">{activeVideo.description}</p>
                </div>
              </div>

              {/* Video playlist selection */}
              <div className="lg:col-span-5 space-y-6">
                <h3 className="font-heading text-2xl text-gold border-b border-gold/25 pb-3">
                  Satsang Discourses
                </h3>
                <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                  {teachingVideos.map((video) => (
                    <div
                      key={video.id}
                      onClick={() => setActiveVideo(video)}
                      className={`p-4 rounded-sm border cursor-pointer transition-all duration-300 ${
                        activeVideo.id === video.id
                          ? "border-gold bg-void/80 shadow-md"
                          : "border-gold/15 hover:border-gold/40 hover:bg-void/40"
                      }`}
                    >
                      <h4 className="font-heading text-base text-lotus leading-snug">{video.title}</h4>
                      <p className="font-body text-lotus/60 text-xs line-clamp-2 mt-1">{video.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Filter and Search Bar */}
      <section className="py-8 px-6 md:px-12 lg:px-24 bg-void border-b border-gold/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Categories */}
          <div className="flex flex-wrap gap-3 justify-center">
            {["All", "Philosophy", "Sadhana", "Rituals", "Astrology"].map(
              (category) => (
                <button
                  key={category}
                  onClick={() => setFilter(category)}
                  data-testid={`teachings-filter-${category.toLowerCase()}`}
                  className={`px-6 py-2 rounded-full font-accent text-xs uppercase tracking-widest transition-all duration-300 ${
                    filter === category
                      ? "bg-gold text-void font-bold animate-pulse-slow"
                      : "bg-transparent border border-gold/30 text-gold hover:border-gold"
                  }`}
                >
                  {category}
                </button>
              )
            )}
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80 border border-gold/25 focus-within:border-gold rounded-sm overflow-hidden bg-earth transition-colors">
            <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gold/60"><Search size={16} /></span>
            <input
              type="text"
              placeholder="Search teachings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent pl-10 pr-4 py-2 text-sm text-lotus outline-none placeholder-text-muted/50"
            />
          </div>
        </div>
      </section>

      {/* Teachings Grid */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            // Shimmer Loading Skeleton
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-earth border border-gold/5 rounded-sm p-6 space-y-4 h-96 skeleton animate-pulse"></div>
              ))}
            </div>
          ) : filteredTeachings.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-body text-lotus/60 text-lg">
                No discourses found matching your filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredTeachings.map((teaching, index) => (
                <motion.article
                  key={teaching.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  data-testid={`teaching-card-${index}`}
                  className="bg-earth border border-gold/10 rounded-sm overflow-hidden hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500 flex flex-col justify-between"
                >
                  <div>
                    {teaching.image_url && (
                      <div className="h-56 overflow-hidden image-hover border-b border-gold/10">
                        <img
                          src={teaching.image_url}
                          alt={teaching.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6 space-y-4">
                      <span className="inline-block bg-gold/20 text-gold px-3 py-1 font-accent text-[10px] uppercase tracking-widest rounded-sm">
                        {teaching.category}
                      </span>
                      <h3 className="font-heading text-xl text-lotus line-clamp-2">
                        {teaching.title}
                      </h3>
                      <p className="font-body text-lotus/70 text-sm leading-relaxed line-clamp-3">
                        {teaching.excerpt}
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-6 pt-0 space-y-4">
                    <div className="flex items-center justify-between text-[10px] font-accent text-lotus/55 pt-3 border-t border-gold/10 uppercase tracking-wider">
                      <span className="flex items-center gap-1"><User size={12} className="text-gold" /> Pt. Abhishek Gaur Ji</span>
                      <span className="flex items-center gap-1"><Clock size={12} className="text-gold" /> {teaching.read_time}</span>
                    </div>
                    
                    <Link
                      to={"/teachings/" + teaching.id}
                      className="w-full bg-gradient-to-r from-crimson to-[#5A0000] text-lotus border border-gold/30 hover:shadow-[0_0_15px_rgba(201,147,58,0.3)] transition-all duration-300 rounded-sm py-2 uppercase tracking-widest font-accent text-[11px] font-bold text-center block"
                    >
                      Read Discourse
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Teachings;
