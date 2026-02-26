import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useLesson, useCheckCode, useLessonHint } from "@/hooks/use-lessons";
import { GamifiedButton } from "@/components/GamifiedButton";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Lightbulb, CheckCircle2, ChevronRight, AlertTriangle, MessageSquareHeart } from "lucide-react";
import confetti from "canvas-confetti";

export function LessonView() {
  const [, params] = useRoute("/lesson/:id");
  const [, setLocation] = useLocation();
  const lessonId = parseInt(params?.id || "0");
  
  const { data: lesson, isLoading } = useLesson(lessonId);
  const checkCodeMut = useCheckCode(lessonId);
  const hintMut = useLessonHint(lessonId);

  const [code, setCode] = useState("");
  const [outputMessage, setOutputMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  // Initialize code when lesson loads
  useEffect(() => {
    if (lesson?.initialCode && !code) {
      setCode(lesson.initialCode);
    }
  }, [lesson, code]);

  if (isLoading || !lesson) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary border-r-4 border-r-transparent"></div>
    </div>
  );

  const handleRunCode = () => {
    checkCodeMut.mutate(code, {
      onSuccess: (res) => {
        if (res.success) {
          setIsSuccess(true);
          setOutputMessage(res.message);
          setHint(null);
          // Fire gamified confetti!
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#58CC02', '#1CB0F6', '#CE82FF', '#FF4B4B', '#FFC800']
          });
        } else {
          setIsSuccess(false);
          setOutputMessage(res.message);
        }
      },
      onError: (err) => {
        setIsSuccess(false);
        setOutputMessage(err.message || "Something went wrong.");
      }
    });
  };

  const handleAskMentor = () => {
    if (hintMut.isPending) return;
    hintMut.mutate({ code, error: outputMessage || undefined }, {
      onSuccess: (res) => setHint(res.hint),
    });
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#0B0F19] overflow-hidden text-slate-200">
      
      {/* Top Nav Bar */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/80">
        <div className="flex items-center gap-4">
          <Link href={`/language/python`} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </Link>
          <div className="h-2 w-48 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-1/2 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-300">{lesson.xpReward} XP</span>
        </div>
      </header>

      {/* Split Pane */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Pane - Instructions */}
        <div className="w-full md:w-5/12 border-r border-slate-800 p-6 md:p-8 flex flex-col overflow-y-auto bg-slate-900/30">
          <h1 className="text-3xl font-display font-bold text-white mb-6">{lesson.title}</h1>
          
          <div className="prose prose-invert prose-slate max-w-none font-body text-lg leading-relaxed mb-8">
            <p>{lesson.content}</p>
          </div>

          <div className="mt-auto space-y-4 pt-8">
            {/* Fear-free Error Display */}
            <AnimatePresence>
              {outputMessage && !isSuccess && (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-destructive/10 border-2 border-destructive/30 p-4 rounded-2xl flex items-start gap-3"
                >
                  <div className="bg-destructive/20 p-2 rounded-xl">
                    <AlertTriangle className="w-6 h-6 text-destructive" />
                  </div>
                  <div>
                    <h4 className="font-bold text-destructive font-display">Oops! Not quite right.</h4>
                    <p className="text-slate-300 text-sm mt-1 font-code">{outputMessage}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Hint Display */}
            <AnimatePresence>
              {hint && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="bg-accent/10 border-2 border-accent/30 p-5 rounded-2xl relative"
                >
                  <div className="absolute -top-4 -left-2 bg-accent text-white p-2 rounded-xl shadow-lg border-2 border-accent-shadow rotate-12">
                    <MessageSquareHeart className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-accent font-display ml-8 mb-2">AI Mentor says:</h4>
                  <p className="text-slate-300 text-sm leading-relaxed">{hint}</p>
                </motion.div>
              )}
            </AnimatePresence>

            <GamifiedButton 
              variant="secondary" 
              className="w-full"
              onClick={handleAskMentor}
              isPending={hintMut.isPending}
            >
              <Lightbulb className="w-5 h-5 mr-2" />
              Ask AI Mentor for a Hint
            </GamifiedButton>
          </div>
        </div>

        {/* Right Pane - Editor */}
        <div className="w-full md:w-7/12 flex flex-col bg-[#0d1321]">
          <div className="flex-1 p-4 md:p-6 relative flex flex-col">
            <div className="bg-slate-800/50 rounded-t-xl border border-slate-700 border-b-0 px-4 py-2 flex items-center">
              <span className="text-xs font-code text-slate-400">main.js</span>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 w-full bg-[#1e293b] text-emerald-400 font-code p-6 text-lg rounded-b-xl border border-slate-700 focus:border-secondary focus:ring-1 focus:ring-secondary outline-none resize-none shadow-inner"
              spellCheck="false"
              placeholder="Write your code here..."
            />
          </div>

          {/* Action Bar */}
          <div className="h-24 border-t border-slate-800 bg-slate-900 flex items-center justify-end px-6 md:px-8">
            <GamifiedButton 
              size="lg"
              onClick={handleRunCode}
              isPending={checkCodeMut.isPending}
              disabled={isSuccess}
            >
              <Play className="w-5 h-5 fill-current mr-2" />
              Run Code
            </GamifiedButton>
          </div>
        </div>
      </main>

      {/* Success Modal Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-slate-900 border-2 border-primary/50 w-full max-w-md rounded-3xl p-8 text-center shadow-2xl shadow-primary/20"
            >
              <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-primary">
                <CheckCircle2 className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-4xl font-display font-black text-white mb-2">Awesome!</h2>
              <p className="text-slate-400 text-lg mb-8">You earned <strong className="text-secondary">{lesson.xpReward} XP</strong>.</p>
              
              <GamifiedButton 
                size="lg" 
                className="w-full flex justify-between items-center"
                onClick={() => setLocation(`/language/python`)} // In a real app, go to next lesson or path
              >
                Continue
                <ChevronRight className="w-6 h-6" />
              </GamifiedButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
