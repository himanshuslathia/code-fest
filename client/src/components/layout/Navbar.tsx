import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Flame, Star, LogOut, Code2 } from "lucide-react";
import { GamifiedButton } from "../GamifiedButton";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-x-0 border-t-0 rounded-none px-4 py-3 shadow-lg shadow-black/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-2xl font-display font-black text-white hover:opacity-80 transition-opacity">
          <div className="bg-primary p-2 rounded-xl border-b-4 border-[hsl(var(--primary-shadow))]">
            <Code2 className="w-6 h-6 text-white" />
          </div>
          CodeQuest
        </Link>

        {isAuthenticated && user ? (
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700">
              <div className="flex items-center gap-1.5 font-bold text-orange-400" title="Daily Streak">
                <Flame className="w-5 h-5 fill-orange-400/20" />
                <span>{user.streak || 0}</span>
              </div>
              <div className="w-px h-6 bg-slate-700"></div>
              <div className="flex items-center gap-1.5 font-bold text-secondary" title="Total XP">
                <Star className="w-5 h-5 fill-secondary/20" />
                <span>{user.xp || 0} XP</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center overflow-hidden">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt={user.firstName || 'User'} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-accent">{user.firstName?.[0] || 'U'}</span>
                )}
              </div>
              <button 
                onClick={() => logout()} 
                className="text-muted-foreground hover:text-white transition-colors"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <GamifiedButton variant="ghost" onClick={() => window.location.href = "/api/login"}>
              Log In
            </GamifiedButton>
            <GamifiedButton variant="primary" onClick={() => window.location.href = "/api/login"}>
              Get Started
            </GamifiedButton>
          </div>
        )}
      </div>
    </nav>
  );
}
