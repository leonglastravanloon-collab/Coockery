import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import Navbar from './components/Navbar';
import AIChef from './components/AIChef';
import Cookbook from './components/Cookbook';
import { ChefHat, LogIn, Sparkles, Heart, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { testConnection } from './lib/firestore-utils';

function MainApp() {
  const { user, loading, login } = useAuth();
  const [view, setView] = useState<'chef' | 'cookbook'>('chef');

  useEffect(() => {
    testConnection();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-sage"
        >
          <ChefHat className="w-12 h-12" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-cream selection:bg-sage/20 selection:text-sage overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-sage/5 rounded-full blur-3xl -mr-[25vw] -mt-[10vw]" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-terracotta/5 rounded-full blur-3xl -ml-[20vw] -mb-[10vw]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-20 min-h-screen flex flex-col items-center justify-center">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-sage text-white p-4 rounded-3xl mb-8 shadow-xl"
            >
              <ChefHat size={48} strokeWidth={1.5} />
            </motion.div>
            
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-serif font-bold text-clay mb-6 leading-tight"
            >
              Every meal has a <span className="text-sage italic">story.</span>
            </motion.h1>
            
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-clay/60 max-w-2xl mb-12 leading-relaxed"
            >
              Collaborate on your private group cookbook. Generate recipes with AI, 
              share culinary inspirations, and build a lasting kitchen legacy with your favorite people.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 mb-20"
            >
              <button
                onClick={login}
                className="flex items-center justify-center gap-3 px-10 py-5 bg-sage text-white rounded-2xl font-bold text-lg hover:bg-sage-light hover:scale-105 active:scale-95 transition-all shadow-lg shadow-sage/20"
              >
                <LogIn className="w-6 h-6" />
                Enter Private Kitchen
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl text-left"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border clay-border">
                  <Sparkles className="w-6 h-6 text-sage" />
                </div>
                <h3 className="text-xl font-serif font-bold">AI Chef Assistant</h3>
                <p className="text-sm text-clay/50 leading-relaxed">Turn ingredients into gourmet adventures with our advanced culinary intelligence.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border clay-border">
                  <Users className="w-6 h-6 text-sage" />
                </div>
                <h3 className="text-xl font-serif font-bold">Group Collaboration</h3>
                <p className="text-sm text-clay/50 leading-relaxed">Share recipes with family and friends in a dedicated, private workspace.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border clay-border">
                  <Heart className="w-6 h-6 text-sage" />
                </div>
                <h3 className="text-xl font-serif font-bold">Personal Favorites</h3>
                <p className="text-sm text-clay/50 leading-relaxed">Curate your group's unique history through the art of cooking and sharing.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream pb-20">
      <Navbar view={view} setView={setView} />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'chef' ? (
            <motion.div
              key="chef"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              <AIChef />
            </motion.div>
          ) : (
            <motion.div
              key="cookbook"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              <Cookbook />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Visual background accents */}
      <div className="fixed bottom-0 right-0 w-64 h-64 bg-sage/5 rounded-full blur-3xl -z-10 translate-y-1/2 translate-x-1/2" />
      <div className="fixed top-0 left-0 w-96 h-96 bg-terracotta/5 rounded-full blur-3xl -z-10 -translate-y-1/2 -translate-x-1/2" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
