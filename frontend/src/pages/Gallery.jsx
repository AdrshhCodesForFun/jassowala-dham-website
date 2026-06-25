import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Play, Loader2, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import { endpoints } from "../utils/api";
import { toast } from "sonner";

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

const Gallery = () => {
  const [activeTab, setActiveTab] = useState("photos"); // "photos" or "videos"
  const [galleryItems, setGalleryItems] = useState([]);
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const [loading, setLoading] = useState(true);
  const [videosLoading, setVideosLoading] = useState(false);
  
  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  // Fetch photos
  const fetchGallery = useCallback(async (cat) => {
    setLoading(true);
    try {
      const categoryFilter = cat === "All" ? null : cat;
      const res = await endpoints.getGallery(categoryFilter);
      setGalleryItems(res.data.gallery || []);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching gallery:", error);
      }
      toast.error("Failed to load gallery items.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await endpoints.getGalleryCategories();
      const fetchedCats = res.data.categories || [];
      setCategories(["All", ...fetchedCats]);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching gallery categories:", error);
      }
    }
  }, []);

  // Fetch videos
  const fetchVideos = useCallback(async () => {
    setVideosLoading(true);
    try {
      const res = await endpoints.getVideos();
      setVideos(res.data.videos || []);
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Error fetching videos:", error);
      }
      toast.error("Failed to load videos.");
    } finally {
      setVideosLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (activeTab === "photos") {
      fetchGallery(selectedCategory);
    } else {
      fetchVideos();
    }
  }, [activeTab, selectedCategory, fetchGallery, fetchVideos]);

  // Lightbox navigation
  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(-1);
  };

  const showPrev = (e) => {
    e?.stopPropagation();
    if (lightboxIndex > 0) {
      setLightboxIndex(lightboxIndex - 1);
    } else {
      setLightboxIndex(galleryItems.length - 1);
    }
  };

  const showNext = (e) => {
    e?.stopPropagation();
    if (lightboxIndex < galleryItems.length - 1) {
      setLightboxIndex(lightboxIndex + 1);
    } else {
      setLightboxIndex(0);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === -1) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxIndex, galleryItems]);

  const selectedImage = lightboxIndex !== -1 ? galleryItems[lightboxIndex] : null;

  return (
    <div className="bg-void pt-20 text-lotus min-h-screen">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1679396147007-bb5c1af5ba22"
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-void/70"></div>
        </div>
        <div className="relative z-10 text-center px-6">
          <p className="font-accent text-gold text-sm uppercase tracking-widest mb-4">
            Home / Gallery
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Sacred Gallery
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">
            Glimpses of the Divine Abode
          </p>
        </div>
      </section>

      {/* Tabs and Categories Bar */}
      <section className="py-8 px-6 md:px-12 lg:px-24 bg-earth border-b border-gold/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Photos/Videos Tab Switcher */}
          <div className="flex bg-void border border-gold/25 p-1 rounded-sm">
            <button
              onClick={() => setActiveTab("photos")}
              className={`flex items-center gap-2 px-6 py-2 rounded-sm font-accent text-xs uppercase tracking-widest transition-all duration-300 ${
                activeTab === "photos"
                  ? "bg-gold text-void font-bold"
                  : "text-gold hover:text-gold-light"
              }`}
            >
              <ImageIcon size={14} /> Photos
            </button>
            <button
              onClick={() => setActiveTab("videos")}
              className={`flex items-center gap-2 px-6 py-2 rounded-sm font-accent text-xs uppercase tracking-widest transition-all duration-300 ${
                activeTab === "videos"
                  ? "bg-gold text-void font-bold"
                  : "text-gold hover:text-gold-light"
              }`}
            >
              <VideoIcon size={14} /> Videos
            </button>
          </div>

          {/* Categories Filter (Only visible for Photos) */}
          {activeTab === "photos" && (
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  data-testid={`gallery-filter-${category.toLowerCase()}`}
                  className={`px-4 py-1.5 rounded-full font-accent text-xs uppercase tracking-widest transition-all duration-300 border ${
                    selectedCategory === category
                      ? "bg-gold border-gold text-void font-bold"
                      : "bg-transparent border-gold/30 text-gold hover:border-gold"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery Content */}
      <section className="py-24 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          {activeTab === "photos" ? (
            loading ? (
              // Shimmer Loading Skeleton for Masonry
              <div className="masonry-grid">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="masonry-item h-64 skeleton bg-earth/50"></div>
                ))}
              </div>
            ) : galleryItems.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-body text-lotus/60 text-lg">No photos found in this category.</p>
              </div>
            ) : (
              // Masonry layout
              <div className="masonry-grid">
                {galleryItems.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => openLightbox(index)}
                    data-testid={`gallery-item-${index}`}
                    className="masonry-item relative overflow-hidden rounded-sm group cursor-pointer border border-gold/10 hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500 bg-earth"
                  >
                    <div className="image-hover">
                      <img
                        src={getThumbnailUrl(item.image_url || item.url, 400)}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-auto object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 z-10 pointer-events-none">
                      <span className="font-accent text-gold text-[10px] uppercase tracking-widest mb-1">
                        {item.category}
                      </span>
                      <h4 className="font-heading text-sm text-lotus">
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="font-body text-lotus/75 text-xs line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            // Videos Grid
            videosLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="aspect-video skeleton bg-earth/50"></div>
                ))}
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-body text-lotus/60 text-lg">No videos found.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-earth border border-gold/10 rounded-sm p-4 hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
                  >
                    <div className="video-container">
                      <iframe
                        src={video.youtube_url}
                        title={video.title}
                        allowFullScreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      ></iframe>
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="bg-gold/20 text-gold px-2.5 py-0.5 rounded-sm font-accent text-[10px] uppercase tracking-widest">
                          {video.category}
                        </span>
                        {video.is_live && (
                          <span className="flex items-center gap-1.5 font-accent text-crimson text-[10px] uppercase tracking-widest font-bold">
                            <span className="w-2 h-2 rounded-full bg-crimson animate-pulse"></span> LIVE
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-lg text-lotus">{video.title}</h3>
                      {video.description && (
                        <p className="font-body text-lotus/70 text-sm leading-relaxed line-clamp-3">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-void/98 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-lotus/60 hover:text-gold transition-colors duration-300 z-55"
            data-testid="lightbox-close-button"
          >
            <X size={32} />
          </button>

          {/* Previous Button */}
          <button
            onClick={showPrev}
            className="absolute left-4 md:left-8 top-1/2 transform -translate-y-1/2 text-lotus/40 hover:text-gold transition-colors duration-300 z-55"
          >
            <ChevronLeft size={48} />
          </button>

          {/* Content Container */}
          <div
            className="max-w-4xl w-full flex flex-col items-center justify-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative border border-gold/20 rounded-sm overflow-hidden bg-void/90 flex justify-center items-center max-h-[70vh]">
              <img
                src={selectedImage.image_url || selectedImage.url}
                alt={selectedImage.title}
                className="w-full h-auto max-h-[70vh] object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="text-center space-y-1 max-w-2xl px-6">
              <span className="font-accent text-gold text-xs uppercase tracking-widest">
                {selectedImage.category}
              </span>
              <h3 className="font-heading text-xl text-lotus">
                {selectedImage.title}
              </h3>
              {selectedImage.description && (
                <p className="font-body text-lotus/70 text-sm leading-relaxed">
                  {selectedImage.description}
                </p>
              )}
            </div>
          </div>

          {/* Next Button */}
          <button
            onClick={showNext}
            className="absolute right-4 md:right-8 top-1/2 transform -translate-y-1/2 text-lotus/40 hover:text-gold transition-colors duration-300 z-55"
          >
            <ChevronRight size={48} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Gallery;
