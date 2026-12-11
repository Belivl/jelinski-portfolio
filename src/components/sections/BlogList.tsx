import { useState, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { BlogPost } from "@/data/photos";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import { PostCard } from "@/components/ui/PostCard";
import { BlogFilterBar } from "@/components/gallery/BlogFilterBar";
import { BlogMap } from "@/components/gallery/BlogMap";

interface BlogListProps {
  posts: BlogPost[];
}

export function BlogList({ posts }: BlogListProps) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  // Filter and sort posts
  const filteredAndSortedPosts = useMemo(() => {
    return posts
      .filter((post) => {
        const dateParts = post.date.split("-");
        const year =
          dateParts[0].length === 2 ? `20${dateParts[0]}` : dateParts[0];

        const categoryMatch =
          selectedCategory === "all" || post.category === selectedCategory;
        const yearMatch = selectedYear === "all" || year === selectedYear;
        const tagMatch =
          !selectedTag ||
          ((post as any).tags && (post as any).tags.includes(selectedTag));

        return categoryMatch && yearMatch && tagMatch;
      })
      .sort((a, b) => {
        // Parse dates for comparison (handling both YY-MM-DD and YYYY-MM-DD)
        const parseDate = (dateStr: string) => {
          const parts = dateStr.split("-");
          const year = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
          return new Date(`${year}-${parts[1]}-${parts[2]}`);
        };

        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);

        return sortOrder === "desc"
          ? dateB.getTime() - dateA.getTime()
          : dateA.getTime() - dateB.getTime();
      });
  }, [posts, selectedCategory, selectedTag, selectedYear, sortOrder]);

  return (
    <div className="space-y-8">
      {/* Filters and Sort Controls */}
      <BlogFilterBar
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedTag={selectedTag}
        setSelectedTag={setSelectedTag}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        viewMode={viewMode}
        setViewMode={setViewMode}
        posts={posts}
      />

      <AnimatePresence mode="wait">
        {viewMode === "grid" ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 md:mt-24 mt-16 mx-auto perspective-1000"
          >
            {filteredAndSortedPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="map"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <BlogMap posts={filteredAndSortedPosts} />
          </motion.div>
        )}
      </AnimatePresence>

      {filteredAndSortedPosts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-xl text-neutral-400">{t.blog.noPostsFound}</p>
          <Button
            variant="link"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedYear("all");
            }}
            className="text-amber-500 mt-4"
          >
            {t.blog.clearAllFilters}
          </Button>
        </div>
      )}
    </div>
  );
}
