import React from 'react';
import { motion } from 'framer-motion';
import OmIcon from './OmIcon';

const Loading = () => {
  return (
    <div className="fixed inset-0 bg-void flex items-center justify-center z-50 grain-texture" data-testid="loading-screen">
      <div className="text-center relative">
        {/* Animated Om Symbol */}
        <motion.div
          animate={{
            scale: [0.95, 1.1, 0.95],
            opacity: [0.7, 1, 0.7],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="mb-6 drop-shadow-[0_0_20px_rgba(201,147,58,0.4)] select-none om-loader flex justify-center"
        >
          <OmIcon className="w-28 h-28 text-gold" />
        </motion.div>

        {/* Temple Name */}
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="font-heading text-lotus text-3xl tracking-widest uppercase mb-4"
        >
          Jassowala Dham
        </motion.h2>

        {/* Pulsing Dots Progress */}
        <div className="flex justify-center gap-2 mt-4">
          {[0, 1, 2].map((idx) => (
            <motion.div
              key={idx}
              animate={{
                scale: [0.6, 1, 0.6],
                opacity: [0.4, 1, 0.4]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: idx * 0.2,
                ease: 'easeInOut'
              }}
              className="w-2.5 h-2.5 rounded-full bg-gold"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Loading;