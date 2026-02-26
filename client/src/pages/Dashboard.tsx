import { useLanguages } from "@/hooks/use-languages";
import { useUserProgress } from "@/hooks/use-progress";
import { Navbar } from "@/components/layout/Navbar";
import { GamifiedButton } from "@/components/GamifiedButton";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Code2, Trophy, Clock, Lock, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function Dashboard() {
  const { data: languages, isLoading: loadingLangs } = useLanguages();
  const { data: progress, isLoading: loadingProgress } = useUserProgress();
  const { user } = useAuth();

  if (loadingLangs || loadingProgress) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary border-r-4 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  // Calculate completed lessons per language
  const progressMap = progress?.reduce((acc, p) => {
    if (p.completed && p.lessonId) {
      // We would ideally have the languageId in the progress object or join it,
      // but without it directly on progress, we assume the UI handles it conceptually.
      // For this gamified dash, we'll just mock language progression visually based on total.
      acc[p.lessonId] = true;
    }
    return acc;
  }, {} as Record<number, boolean>) || {};

  return (
    <div className="min-h-screen flex flex-col pb-20">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 pt-10 w-full">
        
        {/* Daily Quest Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-accent/20 to-secondary/20 border-2 border-accent/50 rounded-3xl p-6 mb-12 flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center shadow-lg shadow-accent/30 rotate-12">
              <Clock className="w-8 h-8 text-white -rotate-12" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-bold text-white mb-1">Daily Micro-Lesson</h2>
              <p className="text-slate-300 font-body">Spend 10 minutes today to keep your streak alive!</p>
            </div>
          </div>
          <GamifiedButton variant="accent" size="lg">Play Daily Quest</GamifiedButton>
        </motion.div>

        <h2 className="text-3xl font-display font-black text-white mb-8 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-yellow-400 fill-yellow-400/20" />
          Choose Your Path
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {languages?.map((lang, index) => (
            <motion.div
              key={lang.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link href={`/language/${lang.slug}`} className="block h-full gamified-card hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 group cursor-pointer overflow-hidden relative">
                
                {/* Background glow based on language color */}
                <div className={`absolute top-0 right-0 w-32 h-32 opacity-20 rounded-full blur-3xl group-hover:opacity-40 transition-opacity ${lang.color.replace('bg-', 'bg-')}`} />
                
                <div className="p-6 h-full flex flex-col relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-white/10 shadow-lg ${lang.color}`}>
                      <Code2 className="w-7 h-7 text-white" />
                    </div>
                    {/* Mock Progress Badge */}
                    <div className="bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-sm font-bold text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      Lvl 1
                    </div>
                  </div>
                  
                  <h3 className="text-2xl font-display font-bold text-white mb-2">{lang.name}</h3>
                  <p className="text-slate-400 font-body text-sm flex-1 leading-relaxed">
                    {lang.description}
                  </p>
                  
                  <div className="mt-6 pt-4 border-t border-slate-700/50 flex items-center justify-between">
                    <span className="text-primary font-bold text-sm uppercase tracking-wider group-hover:text-primary-shadow transition-colors">Start Path</span>
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors text-slate-500">
                      →
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
          
          {/* Coming Soon Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: (languages?.length || 0) * 0.1 }}
          >
            <div className="block h-full gamified-card bg-slate-800/30 border-slate-700 border-dashed opacity-70">
              <div className="p-6 h-full flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center border-2 border-slate-700 mb-4">
                  <Lock className="w-6 h-6 text-slate-500" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-400 mb-2">More Languages</h3>
                <p className="text-slate-500 font-body text-sm">
                  Rust, Go, and Ruby are unlocking soon!
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
