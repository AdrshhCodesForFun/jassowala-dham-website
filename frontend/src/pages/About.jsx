import React from "react";
import { motion } from "framer-motion";
import { Flame, Heart, Star, Sparkles } from "lucide-react";

const About = () => {
  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.2, ease: "easeOut" },
    },
  };

  return (
    <div className="bg-void pt-20">
      {/* Page Hero */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/6b19dddf20b891863fcd4fbbe41fe0be05d39c1314e0bf9b20d5b3c4327e459b.png"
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
            Home / About
          </p>
          <h1 className="font-heading text-5xl md:text-6xl text-lotus">
            Jassowala Dham
          </h1>
          <p className="font-body text-lotus/70 text-xl mt-4">The Sacred Abode</p>
        </motion.div>
      </section>

      {/* The Dham's Story */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-earth grain-texture">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="space-y-6"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-lotus text-center mb-12">
              Our Sacred Journey
            </h2>
            <p className="font-body text-lotus/80 text-lg leading-relaxed">
              Nestled in the heart of spiritual India, Jassowala Dham stands as
              a living testament to the eternal power of Maa Kali. For over
              twenty-five years, this sacred peetha has been a sanctuary for
              seekers, devotees, and spiritual practitioners from across the
              globe.
            </p>
            <p className="font-body text-lotus/80 text-lg leading-relaxed">
              Founded under divine inspiration, the Dham has become synonymous
              with authentic tantric practices, where ancient rituals are
              preserved with reverence and conducted with unwavering devotion.
              The sacred fire that burns here has never been extinguished —
              symbolizing the eternal presence of the Divine Mother.
            </p>
            <p className="font-body text-lotus/80 text-lg leading-relaxed">
              Every stone, every flame, every chant that rises from this holy
              ground carries the vibration of centuries of devotion. Here, the
              veil between the material and spiritual realms grows thin, and
              sincere seekers often report profound spiritual experiences and
              transformations.
            </p>
            <div className="border-t border-b border-gold/20 py-6 my-8">
              <blockquote className="font-accent text-crimson text-xl md:text-2xl italic text-center">
                "Where devotion meets discipline, where tradition embraces
                transformation — this is Jassowala Dham."
              </blockquote>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Peethadheeshwar Profile */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-transparent rounded-sm"></div>
              <div className="relative border-2 border-gold/20 rounded-sm overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1606298855672-3efb63017be8"
                  alt="Pt. Abhishek Gaur Ji"
                  className="w-full h-[600px] object-cover"
                />
              </div>
            </div>

            <div className="space-y-6">
              <p className="font-accent text-gold text-sm uppercase tracking-widest">
                Peethadheeshwar
              </p>
              <h2 className="font-heading text-4xl md:text-5xl text-lotus">
                Pt. Abhishek Gaur Ji
              </h2>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                Born into a lineage of tantric practitioners, Pt. Abhishek Gaur
                Ji has dedicated his life to the worship of Maa Kali and the
                preservation of ancient spiritual wisdom. From a young age, he
                displayed an extraordinary spiritual sensitivity and a deep
                calling toward the path of the Divine Mother.
              </p>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                After years of intense sadhana under renowned gurus and at
                sacred pilgrimage sites across India, he was guided by Maa Kali
                herself to establish Jassowala Dham. Under his guidance,
                thousands of devotees have experienced spiritual awakening,
                healing, and the grace of the Divine Mother.
              </p>
              <p className="font-body text-lotus/70 text-lg leading-relaxed">
                His teachings emphasize the balance between fierce devotion and
                compassionate living, between tantric discipline and everyday
                dharma. He is known for making ancient esoteric practices
                accessible to modern seekers while maintaining their sacred
                authenticity.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="bg-earth border border-gold/10 rounded-sm px-4 py-2">
                  <p className="font-accent text-gold text-xs uppercase tracking-widest">
                    25+ Years Teaching
                  </p>
                </div>
                <div className="bg-earth border border-gold/10 rounded-sm px-4 py-2">
                  <p className="font-accent text-gold text-xs uppercase tracking-widest">
                    Master of Tantric Rituals
                  </p>
                </div>
                <div className="bg-earth border border-gold/10 rounded-sm px-4 py-2">
                  <p className="font-accent text-gold text-xs uppercase tracking-widest">
                    Vedic Astrologer
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sacred Traditions */}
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
              Sacred Traditions
            </h2>
            <p className="font-body text-lotus/70 text-lg">
              Rituals performed with devotion and precision
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Flame size={32} />,
                title: "Nityapuja",
                description:
                  "Daily worship rituals performed at the sacred kund with unwavering discipline.",
              },
              {
                icon: <Heart size={32} />,
                title: "Tantric Sadhana",
                description:
                  "Ancient esoteric practices taught in the traditional guru-shishya parampara.",
              },
              {
                icon: <Star size={32} />,
                title: "Kali Aradhna",
                description:
                  "Special worship ceremonies for Maa Kali conducted on auspicious dates.",
              },
              {
                icon: <Sparkles size={32} />,
                title: "Navratri Celebrations",
                description:
                  "Nine days of intensive worship with 108 sacred rituals each day.",
              },
            ].map((tradition, index) => (
              <motion.div
                key={tradition.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                className="bg-void border border-gold/10 rounded-sm p-8 text-center hover:border-gold/40 hover:shadow-[0_0_20px_rgba(201,147,58,0.2)] transition-all duration-500"
              >
                <div className="text-gold mb-4 flex justify-center">
                  {tradition.icon}
                </div>
                <h3 className="font-heading text-xl text-lotus mb-3">
                  {tradition.title}
                </h3>
                <p className="font-body text-lotus/70 text-sm leading-relaxed">
                  {tradition.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-24 bg-void">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="space-y-12"
          >
            <div>
              <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-6">
                Our Mission
              </h2>
              <p className="font-body text-lotus/80 text-lg leading-relaxed">
                To preserve and propagate the authentic tantric traditions of
                Maa Kali worship, making ancient spiritual wisdom accessible to
                sincere seekers while maintaining the sanctity and power of
                these sacred practices.
              </p>
            </div>

            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto"></div>

            <div>
              <h2 className="font-heading text-4xl md:text-5xl text-lotus mb-6">
                Our Vision
              </h2>
              <p className="font-body text-lotus/80 text-lg leading-relaxed">
                To become a global center of tantric spirituality where seekers
                from all backgrounds can experience the transformative power of
                Maa Kali's grace, receive authentic spiritual guidance, and
                contribute to the collective awakening of humanity.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
