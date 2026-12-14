import { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { projects } from "@/data/projectData";
import { FilterBar } from "@/components/gallery/FilterBar";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { SmartImage } from "@/components/ui/SmartImage";
import {
  PostageStamp,
  getDeterministicStampTransform,
} from "@/components/ui/PostageStamp";

export function ProjectList() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))),
    [],
  );

  const filteredProjects =
    activeCategory === "all"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="mx-auto w-full container mt-12">
      <FilterBar
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        title={t.projects.projectType}
      />

      <div className="gap-6 grid grid-cols-1 md:grid-cols-3 mx-auto mt-8 px-4 perspective-midrange">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

const ProjectCard = ({ project }: { project: any }) => {
  const { t } = useLanguage();
  const boundingRef = useRef<DOMRect | null>(null);

  const translated =
    t.data.projects[project.id as keyof typeof t.data.projects] || {};
  const title = translated.title || project.title;
  const description = translated.description || project.description;

  const { rotation, offsetX, offsetY } = useMemo(() => {
    return getDeterministicStampTransform(project.id || title);
  }, [project.id, title]);

  return (
    <Link to={`/projects/${project.id}`}>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="group flex flex-col"
      >
        <div
          onMouseLeave={() => (boundingRef.current = null)}
          onMouseEnter={(ev) => {
            boundingRef.current = ev.currentTarget.getBoundingClientRect();
          }}
          onMouseMove={(ev) => {
            if (!boundingRef.current) return;
            const x = ev.clientX - boundingRef.current.left;
            const y = ev.clientY - boundingRef.current.top;
            const xPercentage = x / boundingRef.current.width;
            const yPercentage = y / boundingRef.current.height;
            const xRotation = (xPercentage - 0.5) * 20;
            const yRotation = (0.5 - yPercentage) * 20;

            ev.currentTarget.style.setProperty(
              "--x-rotation",
              `${yRotation}deg`,
            );
            ev.currentTarget.style.setProperty(
              "--y-rotation",
              `${xRotation}deg`,
            );
            ev.currentTarget.style.setProperty("--x", `${xPercentage * 100}%`);
            ev.currentTarget.style.setProperty("--y", `${yPercentage * 100}%`);
          }}
          className="group relative flex flex-col dark:bg-neutral-900 shadow-xl p-4 border dark:border-x-neutral-800 dark:border-t-neutral-700 dark:border-b-neutral-900 rounded-xl w-full dark:text-neutral-200 group-hover:transform-[rotateX(var(--x-rotation))_rotateY(var(--y-rotation))_scale(1.05)] transition-transform duration-500 ease-out"
        >
          {/* Physical Postage Stamp */}
          <div
            className="top-2 right-2 z-30 absolute group-hover:scale-105 transition-transform duration-300"
            style={{
              transform: `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY}px)`,
            }}
          >
            <PostageStamp
              category={project.category}
              id={project.id}
              title={title}
              size="md"
            />
          </div>
          {/* Cover Image Container */}
          <div className="block relative mb-6 border dark:border-x-neutral-700 dark:border-t-neutral-900 dark:border-b-neutral-600 rounded-lg aspect-video overflow-hidden">
            <SmartImage
              src={project.coverImage}
              alt={title}
              width={800}
              className="rounded-lg w-full h-full object-cover overflow-clip group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Project Details */}
          <div className="flex flex-col px-1 grow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-sato font-bold dark:text-neutral-100 group-hover:text-amber-600 text-2xl md:text-3xl leading-tight transition-colors">
                {title}
              </h3>
            </div>

            <p className="mb-6 h-10 dark:text-neutral-400 text-sm italic line-clamp-2 leading-relaxed">
              {description}
            </p>

            <div className="flex justify-between items-center mt-auto pt-4 dark:border-neutral-800 border-t">
              <span className="pt-2 text-[10px] text-neutral-600 dark:text-neutral-400 sm:text-xs">
                {project.date}
              </span>

              {/* Plain text: the whole card is already the link */}
              <span className="inline-flex items-center gap-2 font-bold text-neutral-600 group-hover:text-amber-500 text-xs uppercase tracking-widest transition-colors">
                {t.gallery.view || "View Project"}
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>

          {/* Interactive Shine Effect */}
          <div className="absolute inset-0 group-hover:bg-[radial-gradient(at_var(--x)_var(--y),rgba(255,255,255,0.08)_10%,transparent_60%)] rounded-lg overflow-clip transition-opacity duration-300 pointer-events-none" />
        </div>
      </motion.div>
    </Link>
  );
};
