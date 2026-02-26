import { useRoute, Link } from "wouter";
import { useLanguages } from "@/hooks/use-languages";
import { useLessons } from "@/hooks/use-lessons";
import { useUserProgress } from "@/hooks/use-progress";
import { Navbar } from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { ArrowLeft, Star, Lock, Check, Crown } from "lucide-react";
import { clsx } from "clsx";

export function LanguageView() {
  const [, params] = useRoute("/language/:slug");
  const slug = params?.slug || "";
  
  const { data: languages } = useLanguages();
  const { data: lessons, isLoading: loadingLessons } = useLessons(slug);
  const { data: progress } = useUserProgress();

  const language = languages?.find(l => l.slug === slug);
  
  if (loadingLessons) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary border-r-4 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  if (!language || !lessons) return <div>Not found</div>;

  // Group lessons by level
  const levels = [
    { num: 1, title: "Beginner", desc: "Core Fundamentals" },
    { num: 2, title: "Intermediate", desc: "Problem Solving & Logic" },
    { num: 3, title: "Applied", desc: "Mini Projects & Real-World" }
  ];

  const progressSet = new Set(progress?.filter(p => p.completed).map(p => p.lessonId));

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 pb-20">
      <Navbar />
      
      {/* Header */}
      <div className={`${language.color.replace('bg-', 'bg-')}/10 border-b border-${language.color.replace('bg-', 'border-')}/20 pt-8 pb-12`}>
        <div className="max-w-4xl mx-auto px-4">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Paths
          </Link>
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg shadow-${language.color.replace('bg-', '')}/20 ${language.color}`}>
              <span className="text-4xl font-black text-white uppercase">{language.slug[0]}</span>
            </div>
            <div>
              <h1 className="text-4xl font-display font-black text-white">{language.name} Path</h1>
              <p className="text-slate-300 text-lg mt-1">{language.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Skill Tree */}
      <main className="max-w-4xl mx-auto px-4 pt-12 w-full flex-1">
        <div className="space-y-24 relative">
          {/* Connecting line behind nodes */}
          <div className="absolute top-10 bottom-10 left-1/2 w-3 bg-slate-800 rounded-full -translate-x-1/2 z-0" />

          {levels.map((level, levelIdx) => {
            const levelLessons = lessons.filter(l => l.level === level.num).sort((a,b) => a.order - b.order);
            if (levelLessons.length === 0) return null;

            return (
              <div key={level.num} className="relative z-10">
                <div className="text-center mb-12 relative z-10">
                  <div className="inline-block bg-slate-900 border-2 border-slate-700 px-6 py-2 rounded-2xl shadow-xl shadow-black/50">
                    <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
                      Level {level.num}: <span className="text-primary">{level.title}</span>
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">{level.desc}</p>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-12">
                  {levelLessons.map((lesson, index) => {
                    const isCompleted = progressSet.has(lesson.id);
                    // Unlock logic: First lesson is always unlocked, others need previous to be completed
                    const isFirst = levelIdx === 0 && index === 0;
                    const prevLesson = index > 0 ? levelLessons[index - 1] : null;
                    const isUnlocked = isFirst || isCompleted || (prevLesson && progressSet.has(prevLesson.id));
                    
                    // Stagger position left/right
                    const isLeft = index % 2 === 0;

                    return (
                      <motion.div
                        key={lesson.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={clsx(
                          "relative flex items-center w-full max-w-[500px]",
                          isLeft ? "justify-end pr-[50%] md:pr-0 md:-ml-24" : "justify-start pl-[50%] md:pl-0 md:ml-24"
                        )}
                      >
                        {/* The Node Button */}
                        <Link href={isUnlocked ? `/lesson/${lesson.id}` : "#"}>
                          <div className={clsx(
                            "relative group flex flex-col items-center",
                            !isUnlocked && "opacity-60 cursor-not-allowed",
                            isUnlocked && "cursor-pointer hover:scale-105 transition-transform"
                          )}>
                            
                            {/* Floating title tooltip */}
                            <div className="absolute -top-14 w-max px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex flex-col items-center">
                              <span className="font-bold text-white block">{lesson.title}</span>
                              <span className="text-xs text-primary block mt-0.5">{lesson.type.toUpperCase()}</span>
                              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-800 border-b border-r border-slate-700 rotate-45" />
                            </div>

                            {/* Circular Button */}
                            <div className={clsx(
                              "w-20 h-20 rounded-full border-b-[6px] flex items-center justify-center shadow-lg relative z-10",
                              isCompleted 
                                ? "bg-primary border-[hsl(var(--primary-shadow))] text-white" 
                                : isUnlocked
                                ? "bg-secondary border-[hsl(var(--secondary-shadow))] text-white"
                                : "bg-slate-800 border-slate-900 text-slate-500"
                            )}>
                              {isCompleted ? (
                                <Check className="w-8 h-8" />
                              ) : isUnlocked ? (
                                <Star className="w-8 h-8 fill-white/20" />
                              ) : (
                                <Lock className="w-8 h-8" />
                              )}
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          
          {/* Final Goal */}
          <div className="flex justify-center relative z-10 pt-10">
            <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl rotate-45 flex items-center justify-center shadow-[0_0_50px_rgba(250,204,21,0.3)] border-4 border-yellow-200">
              <Crown className="w-10 h-10 text-yellow-900 -rotate-45" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
