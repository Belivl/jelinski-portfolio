import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { ART_SECTION_PATHS, artSectionPath, isArtSectionPath, sectionFromTab } from "@/components/art/artPaths";
import { SEO } from "@/components/SEO";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { setSoundsEnabled } from "@/lib/mechanicalAudio";

// Lazy-loaded components
const Home = lazy(() =>
  import("@/pages/Home").then((module) => ({ default: module.Home })),
);
const Gallery = lazy(() =>
  import("@/pages/Gallery").then((module) => ({ default: module.Gallery })),
);
const Projects = lazy(() =>
  import("./pages/Projects").then((module) => ({ default: module.Projects })),
);
const Services = lazy(() =>
  import("@/pages/Services").then((module) => ({ default: module.Services })),
);
const ProjectPost = lazy(() =>
  import("./pages/ProjectPost").then((module) => ({
    default: module.ProjectPost,
  })),
);
const BlogPost = lazy(() =>
  import("@/pages/BlogPost").then((module) => ({ default: module.BlogPost })),
);
const About = lazy(() =>
  import("@/pages/About").then((module) => ({ default: module.About })),
);
const Contact = lazy(() =>
  import("@/pages/Contact").then((module) => ({ default: module.Contact })),
);
const AdminLogin = lazy(() =>
  import("@/pages/AdminLogin").then((module) => ({
    default: module.AdminLogin,
  })),
);
const AdminDashboard = lazy(() =>
  import("@/pages/AdminDashboard").then((module) => ({
    default: module.AdminDashboard,
  })),
);
const PhotoManager = lazy(() =>
  import("@/pages/PhotoManager").then((module) => ({
    default: module.PhotoManager,
  })),
);
const SecurityTests = lazy(() =>
  import("@/pages/SecurityTests").then((module) => ({
    default: module.SecurityTests,
  })),
);
const ModelsManager = lazy(() =>
  import("@/pages/ModelsManager").then((module) => ({
    default: module.ModelsManager,
  })),
);
const DatabaseTools = lazy(() =>
  import("@/pages/DatabaseTools").then((module) => ({
    default: module.DatabaseTools,
  })),
);
const DebugImagePosition = lazy(() =>
  import("@/pages/DebugImagePosition").then((module) => ({
    default: module.DebugImagePosition,
  })),
);
const CardManager = lazy(() => import("@/pages/CardManager").then(module => ({ default: module.CardManager })));
const SiteSettingsStudio = lazy(() =>
  import("@/pages/SiteSettingsStudio").then((module) => ({
    default: module.SiteSettingsStudio,
  })),
);
// PROTOTYPE: throwaway art-page banner variants
const ArtNavPrototype = lazy(() =>
  import("@/pages/ArtNavPrototype").then((module) => ({
    default: module.ArtNavPrototype,
  })),
);
const SectionSandbox = lazy(() =>
  import("@/pages/SectionSandbox").then((module) => ({
    default: module.SectionSandbox,
  })),
);
const SakuraLab = lazy(() =>
  import("@/pages/SakuraLab").then((module) => ({
    default: module.SakuraLab,
  })),
);
const PaperShaderStudio = lazy(() =>
  import("@/pages/PaperShaderStudio").then((module) => ({
    default: module.PaperShaderStudio,
  })),
);
const OrigamiLab = lazy(() =>
  import("@/pages/OrigamiLab").then((module) => ({
    default: module.OrigamiLab,
  })),
);
const EnvelopePlayground = lazy(() =>
  import("@/pages/EnvelopePlayground").then((module) => ({
    default: module.EnvelopePlayground,
  })),
);
const NotFound = lazy(() =>
  import("@/pages/404").then((module) => ({ default: module.NotFound })),
);

// Loading component for Suspense
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-background w-full transition-opacity duration-300">
    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin shadow-lg"></div>
  </div>
);

/** `/art`, `/projects` and old `/art?tab=3d` links → `/art/<section>`. */
function ArtIndexRedirect() {
  const [searchParams] = useSearchParams();
  const section = sectionFromTab(searchParams.get("tab")) ?? "projects";
  return <Navigate to={artSectionPath(section)} replace />;
}

function AppContent() {
  const location = useLocation();
  const isStandalonePage = location.pathname === "/dev/photo-manager" || location.pathname.startsWith("/dev/");

  // Sync global interactive sound engine with siteSettings features
  const { settings } = useSiteSettings();
  useEffect(() => {
    const enabled = settings.features?.enableSounds ?? true;
    setSoundsEnabled(enabled);
  }, [settings?.features?.enableSounds]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
      {!isStandalonePage && <Navbar />}
      <main className="grow flex flex-col">
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={isArtSectionPath(location.pathname) ? "art-sections" : location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/services" element={<Services />} />
              <Route path="/pricing" element={<Services />} />
              <Route
                path="/book"
                element={<Navigate to="/contact" replace />}
              />
              <Route
                path="/booking"
                element={<Navigate to="/contact" replace />}
              />
              <Route path="/art" element={<ArtIndexRedirect />} />
              {ART_SECTION_PATHS.map((path) => (
                <Route key={path} path={path} element={<Projects />} />
              ))}
              <Route path="/art/:id" element={<ProjectPost />} />
              <Route path="/projects" element={<ArtIndexRedirect />} />
              <Route path="/projects/:id" element={<ProjectPost />} />
              <Route
                path="/blog"
                element={<Navigate to="/gallery?view=stories" replace />}
              />
              <Route path="/blog/:id" element={<BlogPost />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              {/* Admin & Auth */}
              <Route path="/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Dev Tools (Secured) */}
              <Route path="/dev/cards" element={<ProtectedRoute><CardManager /></ProtectedRoute>} />
              <Route
                path="/dev/site-settings"
                element={
                  <ProtectedRoute>
                    <SiteSettingsStudio />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/photo-manager"
                element={
                  <ProtectedRoute>
                    <PhotoManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/security-test"
                element={
                  <ProtectedRoute>
                    <SecurityTests />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/models"
                element={
                  <ProtectedRoute>
                    <ModelsManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/db-tools"
                element={
                  <ProtectedRoute>
                    <DatabaseTools />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/image-position"
                element={
                  <ProtectedRoute>
                    <DebugImagePosition />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/art-prototype"
                element={
                  <ProtectedRoute>
                    <ArtNavPrototype />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/sandbox"
                element={
                  <ProtectedRoute>
                    <SectionSandbox />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/sakura"
                element={
                  <ProtectedRoute>
                    <SakuraLab />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/paper-shader"
                element={
                  <ProtectedRoute>
                    <PaperShaderStudio />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/origami"
                element={
                  <ProtectedRoute>
                    <OrigamiLab />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dev/envelope-lab"
                element={
                  <ProtectedRoute>
                    <EnvelopePlayground />
                  </ProtectedRoute>
                }
              />
              {/* 404 */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      {!isStandalonePage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <SEO
          title="Michał Jeliński"
          description="Portraits, parties, weddings and corporate events in Tricity."
        />
        <AppContent />
        <Toaster position="bottom-right" theme="dark" richColors />
      </Router>
    </AuthProvider>
  );
}

export default App;
