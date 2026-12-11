import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { motion } from "motion/react";
import { LogOut, ExternalLink, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEV_TOOLS } from "@/components/dev/DevNav";

export function AdminDashboard() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#07070a] text-white pt-10 md:pt-14 pb-16 px-4 sm:px-6">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 blur-[130px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 blur-[130px] rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>

      <div className="container mx-auto max-w-5xl relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-white/10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Dev tools
          </h1>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs transition-colors"
            >
              <span>Site</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </Link>
            <Button
              onClick={logout}
              variant="ghost"
              size="sm"
              className="text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 text-xs gap-1.5 h-8 px-3"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log out
            </Button>
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEV_TOOLS.map((tool, index) => {
            return (
              <motion.div
                key={tool.path}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <Link
                  to={tool.path}
                  className="group block relative p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.06] hover:border-amber-400/40 transition-all duration-300 overflow-hidden h-full flex flex-col justify-between"
                >
                  {/* Subtle hover glow */}
                  <div
                    className={`absolute -right-4 -top-4 w-20 h-20 ${tool.bg} blur-2xl group-hover:scale-150 transition-transform duration-500 opacity-60`}
                  />

                  <div className="relative z-10 space-y-3">
                    <div className="flex items-center justify-end">
                      <div className="w-7 h-7 rounded-lg border border-white/10 flex items-center justify-center group-hover:bg-amber-400 group-hover:border-amber-400 group-hover:text-black text-neutral-400 transition-all duration-300">
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-white group-hover:text-amber-300 transition-colors">
                        {tool.title}
                      </h3>
                      <p className="text-neutral-400 text-xs leading-relaxed mt-1 line-clamp-2">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-neutral-500">
                    <span className="truncate">{tool.path}</span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
