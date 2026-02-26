import { Navbar } from "@/components/layout/Navbar";
import { GamifiedButton } from "@/components/GamifiedButton";
import { motion } from "framer-motion";
import { BrainCircuit, Target, Zap, Rocket, Terminal } from "lucide-react";

export function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-accent/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-96 bg-secondary/10 rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 py-20 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/80 border border-slate-700 text-secondary font-bold mb-8">
              <Zap className="w-4 h-4 fill-secondary/40" />
              Next-Gen Coding Platform
            </div>
            
            <h1 className="text-6xl md:text-8xl font-display font-black leading-[1.1] mb-6">
              Learn to code.<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
                Zero Fear. 100% Fun.
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto mb-12 font-body">
              Master 6 programming languages through an epic story campaign, real-world simulations, and an AI mentor that explains mistakes like a human tutor.
            </p>

            <GamifiedButton size="xl" onClick={() => window.location.href = "/api/login"} className="text-xl px-12 group">
              Start Playing Free
              <Rocket className="w-6 h-6 ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </GamifiedButton>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 text-left"
          >
            <div className="gamified-card p-8 bg-slate-800/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 border border-primary/30">
                <BrainCircuit className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-bold font-display mb-3">AI Coding Mentor</h3>
              <p className="text-slate-400 leading-relaxed">
                Stuck on a bug? Our AI doesn't just give you the answer. It gives you gentle hints and explains concepts visually.
              </p>
            </div>

            <div className="gamified-card p-8 bg-slate-800/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-secondary/20 rounded-2xl flex items-center justify-center mb-6 border border-secondary/30">
                <Target className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="text-2xl font-bold font-display mb-3">Skill Trees</h3>
              <p className="text-slate-400 leading-relaxed">
                Ditch the boring course lists. Unlock paths, level up your avatar, and visually map your progress from Beginner to Pro.
              </p>
            </div>

            <div className="gamified-card p-8 bg-slate-800/50 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mb-6 border border-accent/30">
                <Terminal className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-2xl font-bold font-display mb-3">Real-World Sims</h3>
              <p className="text-slate-400 leading-relaxed">
                Practice coding inside simulated environments. Fix a banking bug, build a startup website, or script a game engine.
              </p>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
