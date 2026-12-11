import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Heart,
  PartyPopper,
  Camera,
  Mail,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export function ClientServices() {
  const services = [
    {
      id: "weddings-events",
      title: "Weddings, Birthdays & Celebrations",
      badge: "Special Moments",
      category: "wedding",
      icon: Heart,
      description:
        "Authentic storytelling for life's milestones—weddings, birthday parties, anniversaries, and private gatherings.",
      features: [
        "Full-Day & Multi-Day Coverage",
        "Candid & Posed Storytelling",
        "High-Res Online Client Gallery",
        "Sneak Peek Delivery within 48h",
      ],
      color: "from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-400",
    },
    {
      id: "studio-portrait",
      title: "Studio & Portrait Sessions",
      badge: "Individual & Team",
      category: "studio-session",
      icon: Camera,
      description:
        "Professional studio portraits, headshots, and creative brand sessions tailored for individuals, creators, and teams.",
      features: [
        "Controlled Studio Lighting Setup",
        "Posing Guidance & Expression Control",
        "Retouched High-End Deliverables",
        "Personal & Commercial Licensing",
      ],
      color: "from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-cyan-400",
    },
    {
      id: "corporate-social",
      title: "Corporate & Social Events",
      badge: "Business & Gala",
      category: "social-event",
      icon: PartyPopper,
      description:
        "Comprehensive event coverage for corporate galas, product launches, networking mixers, and brand pop-ups.",
      features: [
        "Multi-Photographer Execution",
        "Real-Time Event Content Delivery",
        "PR & Press Ready Formatting",
        "VIP & Executive Coverage",
      ],
      color: "from-purple-500/20 to-violet-500/10 border-purple-500/30 text-purple-400",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-neutral-950 text-white relative overflow-hidden border-t border-b border-white/10">
      {/* Background Subtle Grid Pattern */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Commercial Photography Services</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              Tailored Visual Solutions for Clients & Brands
            </h2>
            <p className="text-neutral-400 text-sm md:text-base leading-relaxed">
              Explore specialized shooting formats designed to capture your unique story, commercial vision, or memorable event with maximum impact.
            </p>
          </div>

          <div className="flex gap-3 shrink-0">
            <Link to="/contact">
              <Button
                variant="gold"
                size="lg"
                className="text-xs uppercase font-bold gap-2 shadow-lg"
              >
                <Mail className="w-4 h-4" />
                Contact Me
              </Button>
            </Link>
            <Link to="/gallery?category=client">
              <Button
                variant="outline"
                size="lg"
                className="text-xs uppercase border-white/20 text-neutral-300 hover:text-white"
              >
                Browse Client Work
              </Button>
            </Link>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className={`p-6 md:p-8 rounded-2xl bg-linear-to-br ${service.color} bg-neutral-900/60 backdrop-blur-xl border transition-all duration-300 hover:border-amber-400/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.12)] flex flex-col justify-between group`}
              >
                <div className="space-y-6">
                  {/* Card Header */}
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-neutral-950/80 border border-white/10 text-amber-400 shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-neutral-950/80 border border-white/10 text-neutral-300">
                      {service.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-amber-400 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-xs md:text-sm text-neutral-400 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-2 pt-2 border-t border-white/10">
                    {service.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-center gap-2 text-xs text-neutral-300 font-sans"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Action Link */}
                <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between">
                  <Link
                    to={`/gallery?category=${service.category}`}
                    className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1.5 font-bold group-hover:translate-x-1 transition-transform"
                  >
                    <span>View Category Examples</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link to="/contact">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-neutral-400 hover:text-white hover:bg-neutral-800/80 h-8"
                    >
                      Inquire & Quote
                    </Button>
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
