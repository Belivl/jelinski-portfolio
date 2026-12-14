import path from "path";
import fs from "fs";
import type { Plugin } from "vite";

export const savePhotosMiddleware = (): Plugin => {
  return {
    name: "save-photos-middleware",
    configureServer(server) {
      server.middlewares.use("/api/save-photos", (req, res, next) => {
        if (req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk.toString();
          });
          req.on("end", () => {
            try {
              const photos = JSON.parse(body);
              const fileContent = `import type { Id } from "../../convex/_generated/dataModel";

export interface Photo {
    id?: string;
    url: string;
    title?: string;
    category: 'session' | 'client' | 'event' | 'wedding' | 'birthday' | 'travel' | 'street' | 'architecture' | 'cars' | 'landscape' | 'animal' | 'studio-session' | 'various' | 'portrait' | 'black-and-white' | 'social-event';
    camera: string;
    tags: string[];
    date?: string;
    place?: string;
    titleKey?: string;
    placeKey?: string;
    blogPostId?: string;
    objectTop?: boolean;
    objectPosition?: string;
    /** People on the photo (Convex \`models\` ids). Only Convex photos carry credits. */
    credits?: PhotoCredit[];
}

export interface PhotoCredit {
    modelId: Id<"models">;
    /** Defaults to "model" when missing. */
    role?: 'model' | 'makeup' | 'styling' | 'hair' | 'other';
}

export const photoData: Photo[] = ${JSON.stringify(photos, null, 4)};

// Helper to ensure all photos have IDs
export const getPhotos = (): Photo[] => {
    return photoData.map((photo, index) => ({
        ...photo,
        id: photo.id || \`photo-\${index}-\${photo.url.split('/').pop()?.split('.')[0] || 'unknown'}\`
    }));
};
`;
              const filePath = path.resolve(process.cwd(), "./src/data/photos.ts");
              fs.writeFileSync(filePath, fileContent);
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true }));
            } catch (error) {
              console.error("Error saving photos:", error);
              res.statusCode = 500;
              res.end(JSON.stringify({ error: "Failed to save photos" }));
            }
          });
        } else {
          next();
        }
      });

      // Add handler for saving home image positions and arrays
      server.middlewares.use("/api/save-home-images", (req, res, next) => {
        if (req.method === "POST") {
          let body = "";
          req.on("data", (chunk) => {
            body += chunk.toString();
          });
          req.on("end", () => {
            try {
              const {
                heroPhotos,
                featuredPhotos,
                ctaPhotos,
                showcaseCategories,
              } = JSON.parse(body);

              const filePath = path.resolve(process.cwd(), "./src/data/home.ts");
              let content = fs.readFileSync(filePath, "utf-8");

              const formatArray = (arr: any[]) => {
                return "[\n" + arr.map(p => {
                  if (typeof p === "string") return `  "${p}"`;
                  const props = [];
                  if (p.objectTop !== undefined) props.push(`objectTop: ${p.objectTop}`);
                  if (p.objectPosition) props.push(`objectPosition: "${p.objectPosition}"`);
                  return `  { url: "${p.url}"${props.length > 0 ? `, ${props.join(", ")}` : ""} }`;
                }).join(",\n") + "\n]";
              };

              const formatShowcasePhotos = (photos: any[]) => {
                if (!photos || photos.length === 0) return "[]";
                return (
                  "[\n" +
                  photos
                    .map((p) => {
                      const lines = [
                        `        url: ${JSON.stringify(p.url || "")},`,
                        `        title: ${JSON.stringify(p.title || "")},`,
                      ];
                      if (p.place) {
                        lines.push(`        place: ${JSON.stringify(p.place)},`);
                      }
                      if (p.objectPosition) {
                        lines.push(
                          `        objectPosition: ${JSON.stringify(p.objectPosition)},`,
                        );
                      }
                      if (p.blogPostId) {
                        lines.push(
                          `        blogPostId: ${JSON.stringify(p.blogPostId)},`,
                        );
                      }
                      if (p.orientation) {
                        lines.push(
                          `        orientation: ${JSON.stringify(p.orientation)},`,
                        );
                      }
                      return `      {\n${lines.join("\n")}\n      },`;
                    })
                    .join("\n") +
                  "\n    ]"
                );
              };

              // Replace heroPhotos
              if (heroPhotos) {
                const heroRegex = /(?:export )?const heroPhotos[\s\S]*?= \[[\s\S]*?\];/;
                if (heroRegex.test(content)) {
                  content = content.replace(heroRegex, `export const heroPhotos: HomePhotoItem[] = ${formatArray(heroPhotos)};`);
                }
              }

              // Replace featuredUrls
              if (featuredPhotos) {
                const featuredRegex = /(?:export )?const featuredUrls[\s\S]*?= \[[\s\S]*?\];/;
                if (featuredRegex.test(content)) {
                  content = content.replace(featuredRegex, `export const featuredUrls: HomePhotoItem[] = ${formatArray(featuredPhotos)};`);
                }
              }

              // Replace CLIENT_SHOWCASE_CATEGORIES photos per category
              if (showcaseCategories && typeof showcaseCategories === "object") {
                for (const [catId, catPhotos] of Object.entries(
                  showcaseCategories,
                )) {
                  if (!Array.isArray(catPhotos)) continue;
                  const catRegex = new RegExp(
                    `(id:\\s*"${catId}"\\s*,[\\s\\S]*?photos:\\s*)\\[(?:[^\\[\\]]*|\\{[^{}]*\\})*\\]`,
                  );
                  if (catRegex.test(content)) {
                    content = content.replace(
                      catRegex,
                      `$1${formatShowcasePhotos(catPhotos)}`,
                    );
                  }
                }
              }

              // Replace ctaPhotos
              if (ctaPhotos) {
                const ctaRegex = /(?:export )?const ctaPhotos[\s\S]*?= \[[\s\S]*?\];/;
                if (ctaRegex.test(content)) {
                  content = content.replace(ctaRegex, `export const ctaPhotos: HomePhotoItem[] = ${formatArray(ctaPhotos)};`);
                }
              }

              fs.writeFileSync(filePath, content);

              // Handle story / blog post cover positions
              const { storyCovers: incomingStoryCovers } = JSON.parse(body);
              if (incomingStoryCovers) {
                const storyCoversFilePath = path.resolve(process.cwd(), "./src/data/storyCovers.ts");
                const storyContent = `export interface StoryCoverItem {
  id: string;
  url: string;
  title?: string;
  objectPosition?: string;
  objectTop?: boolean;
}

export const storyCovers: Record<string, { objectPosition?: string; objectTop?: boolean }> = ${JSON.stringify(incomingStoryCovers, null, 2)};

export const getStoryCoverPosition = (postIdOrUrl: string): string | undefined => {
  if (!postIdOrUrl) return undefined;
  return storyCovers[postIdOrUrl]?.objectPosition;
};
`;
                fs.writeFileSync(storyCoversFilePath, storyContent);
              }
              
              res.statusCode = 200;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ success: true }));
            } catch (error) {
              console.error("Error saving positions:", error);
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Failed to save positions" }));
            }
          });
        } else {
          next();
        }
      });
    },
  };
};
