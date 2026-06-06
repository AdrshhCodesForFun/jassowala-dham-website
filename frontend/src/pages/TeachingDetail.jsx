import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, User, Calendar, BookOpen, AlertCircle, Play } from 'lucide-react';
import { endpoints } from '../utils/api';
import { toast } from 'sonner';

const TeachingDetail = () => {
  const { id } = useParams();
  const [teaching, setTeaching] = useState(null);
  const [relatedTeachings, setRelatedTeachings] = useState([]);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTeachingData = async () => {
    setLoading(true);
    setError(false);
    try {
      // Fetch current teaching
      const detailRes = await endpoints.getTeaching(id);
      const currentTeaching = detailRes.data.teaching;
      setTeaching(currentTeaching);

      // Fetch all teachings for related section
      const allRes = await endpoints.getTeachings();
      const allTeachings = allRes.data.teachings || [];
      const related = allTeachings
        .filter(t => t.id !== id && t.category === currentTeaching.category)
        .slice(0, 3);
      setRelatedTeachings(related.length ? related : allTeachings.filter(t => t.id !== id).slice(0, 3));

      // Fetch videos for this category
      const videoRes = await endpoints.getVideos('teaching');
      const allVideos = videoRes.data.videos || [];
      // Find a video that matches the category or teaching title
      const matchingVideo = allVideos.find(
        v => v.category === 'teaching' && v.description.toLowerCase().includes(currentTeaching.category.toLowerCase())
      ) || allVideos[0];
      setVideo(matchingVideo || null);

    } catch (err) {
      console.error(err);
      setError(true);
      toast.error('Failed to load teaching details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="bg-void min-h-screen pt-32 pb-24 text-lotus">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="h-6 w-48 bg-earth/40 border border-gold/5 skeleton mb-8 animate-pulse"></div>
          <div className="h-12 w-3/4 bg-earth/40 border border-gold/5 skeleton mb-6 animate-pulse"></div>
          <div className="h-6 w-64 bg-earth/40 border border-gold/5 skeleton mb-12 animate-pulse"></div>
          <div className="h-80 w-full bg-earth/40 border border-gold/5 skeleton mb-8 animate-pulse"></div>
          <div className="space-y-4">
            <div className="h-6 w-full bg-earth/40 border border-gold/5 skeleton animate-pulse"></div>
            <div className="h-6 w-full bg-earth/40 border border-gold/5 skeleton animate-pulse"></div>
            <div className="h-6 w-5/6 bg-earth/40 border border-gold/5 skeleton animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !teaching) {
    return (
      <div className="bg-void min-h-screen pt-32 pb-24 text-lotus flex items-center justify-center">
        <div className="text-center bg-earth border border-gold/10 rounded-sm max-w-md p-8 md:p-12 shadow-2xl relative grain-texture">
          <AlertCircle className="w-16 h-16 text-crimson mx-auto mb-4" />
          <h2 className="font-heading text-xl mb-2">Failed to Load Article</h2>
          <p className="font-body text-lotus/70 mb-6 leading-relaxed">
            There was an error fetching this teaching. Please try again.
          </p>
          <button onClick={fetchTeachingData} className="w-full bg-gold hover:bg-gold-light text-void font-accent tracking-widest uppercase py-3 rounded-sm font-bold transition-all duration-300">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-void min-h-screen pt-32 pb-24 text-lotus">
      <div className="max-w-4xl mx-auto px-6 md:px-12">
        {/* Back Link */}
        <Link 
          to="/teachings" 
          className="inline-flex items-center gap-2 font-accent text-xs text-gold hover:text-gold-light uppercase tracking-widest transition-colors mb-8"
        >
          <ArrowLeft size={14} /> Back to Teachings
        </Link>

        {/* Article Container */}
        <motion.article 
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-earth border border-gold/10 rounded-sm p-8 md:p-12 shadow-2xl relative grain-texture before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] before:bg-gradient-to-r before:from-gold/30 before:via-gold before:to-gold/30"
        >
          {/* Category Badge */}
          <div className="inline-block bg-gold/20 text-gold px-3 py-1 font-accent text-xs uppercase tracking-widest rounded-sm mb-4">
            {teaching.category}
          </div>

          {/* Title */}
          <h1 className="font-heading text-3xl md:text-5xl text-lotus mb-6 leading-tight">
            {teaching.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 text-xs text-lotus/60 border-b border-gold/10 pb-6 mb-8 font-accent uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <User size={14} className="text-gold" /> By {teaching.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar size={14} className="text-gold" /> {teaching.date || 'Sacred Discourse'}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={14} className="text-gold" /> {teaching.read_time} Read
            </span>
          </div>

          {/* Intro Excerpt */}
          <p className="font-body italic text-ash text-xl md:text-2xl leading-relaxed mb-8 border-l-2 border-gold pl-6 py-2">
            {teaching.excerpt}
          </p>

          {/* Full Article Content */}
          <div className="font-body text-lg md:text-xl text-lotus/85 space-y-6 leading-relaxed mb-12">
            {teaching.content ? (
              teaching.content.split('\n\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))
            ) : (
              <p>No additional content available for this discourse. Please refer to teachings or video resources for more insights.</p>
            )}
          </div>

          {/* Embedded Video (If available) */}
          {video && (
            <div className="mt-12 border-t border-gold/10 pt-8">
              <h3 className="font-heading text-lg text-lotus mb-6 flex items-center gap-2">
                <Play size={16} className="text-gold" /> Related Discourse Video
              </h3>
              <div className="bg-void border border-gold/10 rounded-sm p-2 max-w-2xl mx-auto">
                <div className="video-container aspect-video">
                  <iframe
                    src={video.youtube_url}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
              <p className="font-body text-sm text-lotus/60 text-center mt-3">
                {video.title}
              </p>
            </div>
          )}
        </motion.article>

        {/* Related Teachings */}
        {relatedTeachings.length > 0 && (
          <div className="mt-16">
            <h2 className="font-heading text-2xl text-lotus mb-8 text-center tracking-wider">
              More Discourses & Teachings
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedTeachings.map((t, idx) => (
                <Link to={`/teachings/${t.id}`} key={t.id || idx} className="no-underline block group">
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="bg-earth border border-gold/10 p-6 rounded-sm hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500 h-full flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-accent text-gold uppercase tracking-wider mb-2 block">{t.category}</span>
                      <h4 className="font-heading text-base text-lotus mb-3 group-hover:text-gold transition-colors duration-300">
                        {t.title}
                      </h4>
                      <p className="font-body text-sm text-lotus/60 line-clamp-3 mb-4">
                        {t.excerpt}
                      </p>
                    </div>
                    <span className="font-accent text-[10px] text-gold uppercase tracking-wider border-t border-gold/10 pt-2 mt-auto block">
                      Read Discourse
                    </span>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeachingDetail;
