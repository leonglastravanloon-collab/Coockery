import { useAuth } from './AuthContext';
import { ChefHat, Book, Sparkles, LogOut, User as UserIcon } from 'lucide-react';

interface NavbarProps {
  view: 'chef' | 'cookbook';
  setView: (view: 'chef' | 'cookbook') => void;
}

export default function Navbar({ view, setView }: NavbarProps) {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b clay-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('chef')}>
            <div className="bg-sage p-2 rounded-xl">
              <ChefHat className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight">CulinaShare</span>
          </div>

          <div className="flex items-center gap-4 sm:gap-8">
            <div className="flex items-center gap-1 bg-cream p-1 rounded-2xl border clay-border">
              <button
                onClick={() => setView('chef')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  view === 'chef' ? 'bg-white shadow-sm text-sage' : 'text-clay/40 hover:text-clay'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">AI Chef</span>
              </button>
              <button
                onClick={() => setView('cookbook')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  view === 'cookbook' ? 'bg-white shadow-sm text-sage' : 'text-clay/40 hover:text-clay'
                }`}
              >
                <Book className="w-4 h-4" />
                <span className="hidden sm:inline">Cookbook</span>
              </button>
            </div>

            <div className="flex items-center gap-4 pl-4 border-l clay-border">
              <div className="flex flex-col items-end hidden lg:flex">
                <span className="text-[10px] uppercase tracking-widest font-bold text-clay/40">Logged in</span>
                <span className="text-xs font-medium text-clay truncate max-w-[150px]">{user?.displayName || user?.email}</span>
              </div>
              <div className="group relative">
                <div className="w-10 h-10 rounded-full bg-sage/10 border-2 border-sage overflow-hidden flex items-center justify-center cursor-pointer">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="User Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserIcon className="w-6 h-6 text-sage" />
                  )}
                </div>
                <button
                  onClick={logout}
                  className="absolute right-0 top-full mt-2 w-40 bg-white border clay-border rounded-xl shadow-lg p-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-sm text-red-500 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
