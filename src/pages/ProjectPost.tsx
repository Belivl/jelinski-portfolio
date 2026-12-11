import { useParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Film,
  LayoutGrid,
  Tag,
} from "lucide-react";
import { projects, type Project } from "@/data/projectData";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import { SEO } from "@/components/SEO";
import { SmartImage } from "@/components/ui/SmartImage";
import { WoodyPost } from "@/content/projects/woody.tsx";
import { AudiencePost } from "@/content/projects/audience.tsx";
import { BukPost } from "@/content/projects/buk.tsx";
import { RikoHDPost } from "@/content/projects/rikohd.tsx";
import { AmandelPost } from "@/content/projects/amandel.tsx";
import { VenomPost } from "@/content/projects/venom.tsx";
import { SnePost } from "@/content/projects/sne.tsx";
import { ExonPost } from "@/content/projects/exon.tsx";
import { BookPost } from "@/content/projects/book.tsx";
import { YaoPost } from "@/content/projects/yao.tsx";
import { CoronaPost } from "@/content/projects/corona.tsx";
import { BelialPost } from "@/content/projects/belial.tsx";
import { NotFound } from "@/pages/404";

// Map project IDs to their component implementations
const PROJECT_COMPONENTS: Record<string, React.ComponentType> = {
  "1": WoodyPost, // Woody FoodTruck
  "2": AudiencePost, // Audience
  "3": BukPost, // Buk
  "4": RikoHDPost, // RikoHD
  "6": AmandelPost, // Amandel
  "7": VenomPost, // Venom
  "8": ExonPost, // Exon
  "9": SnePost, // Sne
  "10": BookPost, //Book
  "11": YaoPost, // Yao
  "12": CoronaPost, // Corona
  "13": BelialPost, // Belial

  // Add more project components here as they're created
};

type ProjectTranslations = Record<
  string,
  { title?: string; content?: string } | undefined
>;

/** Prev/next keycap with a thumbnail preview of the neighbouring project. */
function ProjectNavKey({
  project,
  direction,
  label,
}: {
  project: Project | null;
  direction: "prev" | "next";
  label: string;
}) {
  const { t } = useLanguage();
  const isNext = direction === "next";
  // At either end of the list the key stays in place, disabled, labelled as the reel's end
  const title = project
    ? (t.data.projects as ProjectTranslations)[project.id]?.title ||
      project.title
    : isNext
      ? t.projects.lastProject
      : t.projects.firstProject;

  return (
    <KeyCapButton
      to={project ? `/projects/${project.id}` : undefined}
      disabled={!project}
      size="auto"
      socketClassName="flex min-w-0"
      className="w-full h-24 min-w-0"
      innerClassName={cn(
        "gap-3 p-2 min-w-0",
        isNext ? "flex-row-reverse pl-4" : "pr-4",
      )}
      aria-label={`${label}: ${title}`}
    >
      <div className="relative h-full aspect-4/3 shrink-0 overflow-hidden rounded-[4px] border border-black/60 shadow-[inset_0_1px_3px_rgba(0,0,0,0.8)]">
        {project ? (
          <SmartImage
            src={project.coverImage}
            alt=""
            width={240}
            className="w-full h-full object-cover grayscale-[60%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <div className="flex w-full h-full items-center justify-center bg-background dark:bg-neutral-950 text-neutral-600">
            <Film aria-hidden="true" className="size-6" />
          </div>
        )}
      </div>
      <div
        className={cn(
          "flex flex-col gap-1 min-w-0 flex-1",
          isNext ? "items-end text-right" : "items-start text-left",
        )}
      >
        <span
          className={cn(
            "flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider",
            project ? "text-amber-500/80" : "text-neutral-500",
          )}
        >
          {!isNext && <ArrowLeft aria-hidden="true" className="size-3" />}
          {label}
          {isNext && <ArrowRight aria-hidden="true" className="size-3" />}
        </span>
        <span
          className={cn(
            "w-full truncate text-sm font-medium",
            project ? "text-neutral-800 dark:text-neutral-200" : "text-neutral-600 dark:text-neutral-400",
          )}
        >
          {title}
        </span>
      </div>
    </KeyCapButton>
  );
}

export function ProjectPost() {
  const { t } = useLanguage();
  const { id } = useParams();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return <NotFound />;
  }

  const translated = (t.data.projects as ProjectTranslations)[project.id] ?? {};
  const title = translated.title || project.title;

  // Get the component for this project if it exists
  const ProjectComponent = PROJECT_COMPONENTS[project.id];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-10 md:pt-14 pb-20 bg-background"
    >
      <SEO
        title={title}
        description={translated.content || project.content?.substring(0, 150)} // Simple fallback for description
        image={project.coverImage}
        type="article"
      />
      <article className="container mx-auto px-6 max-w-4xl cursor-default">
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4 w-full ">
            <Link to="/art/projects">
              <Button
                variant="ghost"
                className=" text-gray-600 dark:text-gray-400 hover:text-amber-500 hover:bg-transparent hover:underline underline-offset-4 w-full md:fit"
              >
                <ArrowLeft className="mr-2 w-4 h-4" /> {t.projects.back}
              </Button>
            </Link>
          </div>
          <div className="flex flex-col items-center justify-center gap-4 my-16">
            <span className="bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider">
              {t.gallery.tagCategories[
                project.category as keyof typeof t.gallery.tagCategories
              ] ||
                project.category ||
                "Photography"}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold  leading-tight text-foreground text-center font-sato">
              {title}
            </h1>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4" />
              <span>{project.date}</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-6 max-w-5xl">
          {/* Content */}
          {ProjectComponent ? (
            <div className="prose dark:prose-invert prose-lg max-w-none mb-16">
              <ProjectComponent />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-16">
                <div className="lg:col-span-2">
                  <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-6">
                    {t.projects.about}
                  </h2>
                  <div className="prose dark:prose-invert prose-lg max-w-none text-gray-700 dark:text-gray-300">
                    <p className="whitespace-pre-line">
                      {translated.content || project.content}
                    </p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-black/[0.03] dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                      <Tag className="w-4 h-4 text-amber-500" />
                      {t.projects.tags}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-sm bg-black/5 dark:bg-black/50 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full border border-black/10 dark:border-white/10"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Image Gallery */}
              <div className="space-y-8">
                <h2 className="text-3xl font-bold text-neutral-900 dark:text-white mb-8 border-b border-black/10 dark:border-white/10 pb-4">
                  {t.projects.gallery}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.images &&
                    project.images.map((img, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className={`rounded-xl overflow-hidden border border-black/10 dark:border-white/10`}
                      >
                        <SmartImage
                          src={img}
                          alt={`${title} detail ${index + 1}`}
                          width={1200}
                          priority={index < 4}
                          className="w-full h-auto object-contain hover:scale-105 transition-transform duration-700"
                        />
                      </motion.div>
                    ))}
                </div>
              </div>
            </>
          )}
          {/* Navigation: keycap prev / back / next with project previews */}
          {(() => {
            const currentIndex = projects.findIndex((p) => p.id === project.id);
            const prevProject =
              currentIndex > 0 ? projects[currentIndex - 1] : null;
            const nextProject =
              currentIndex < projects.length - 1
                ? projects[currentIndex + 1]
                : null;

            return (
              <nav
                aria-label={t.projects.back}
                className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-stretch pt-8 border-t border-black/10 dark:border-white/10 mt-16"
              >
                <ProjectNavKey
                  project={prevProject}
                  direction="prev"
                  label={t.blog.prev}
                />

                <KeyCapButton
                  to="/art/projects"
                  size="auto"
                  socketClassName="flex"
                  className="w-full h-14 md:h-24"
                  innerClassName="flex-col gap-1.5 px-5 text-[11px] font-medium uppercase tracking-wider"
                >
                  <LayoutGrid aria-hidden="true" className="size-4" />
                  {t.projects.back}
                </KeyCapButton>

                <ProjectNavKey
                  project={nextProject}
                  direction="next"
                  label={t.blog.next}
                />
              </nav>
            );
          })()}
        </div>
      </article>
    </motion.div>
  );
}
