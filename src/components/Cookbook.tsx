import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { ChefHat, Clock, Trash2, User as UserIcon } from 'lucide-react';
import { useAuth } from './AuthContext';
import { handleFirestoreError, OperationType } from '../lib/firestore-utils';

interface Recipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  createdAt: any;
  tags?: string[];
  imageUrl?: string;
}

export default function Cookbook() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'recipes'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Recipe[];
        setRecipes(data);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'recipes');
      }
    );
    return unsubscribe;
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this recipe from the shared cookbook?')) return;
    try {
      await deleteDoc(doc(db, 'recipes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `recipes/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <ChefHat className="w-12 h-12 text-sage/30" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="mb-12 flex items-end justify-between border-b clay-border pb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-clay mb-2">Private Kitchen</h1>
          <p className="text-clay/60">Our group's shared secrets and culinary journeys.</p>
        </div>
        <div className="text-right hidden sm:block">
          <span className="block text-3xl font-serif italic text-sage">{recipes.length}</span>
          <span className="text-[10px] uppercase tracking-widest font-bold text-clay/40">Stored Recipes</span>
        </div>
      </header>

      {recipes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed clay-border">
          <p className="text-clay/40 italic">No recipes yet. Head to the AI Chef to spark some inspiration.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {recipes.map((recipe, index) => (
              <motion.div
                key={recipe.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-3xl recipe-shadow border clay-border group relative overflow-hidden flex flex-col"
              >
                {recipe.imageUrl && (
                  <div className="w-full h-48 overflow-hidden relative">
                    <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="mb-6 relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-serif font-bold group-hover:text-sage transition-colors line-clamp-2 pr-4">
                      {recipe.title}
                    </h2>
                    {user?.uid === recipe.authorId && (
                      <button 
                        onClick={() => handleDelete(recipe.id)}
                        className="p-2 text-clay/20 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-sage/10 flex items-center justify-center overflow-hidden border clay-border">
                      {recipe.authorPhoto ? (
                        <img src={recipe.authorPhoto} alt={recipe.authorName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <UserIcon className="w-4 h-4 text-sage" />
                      )}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest font-bold">
                      <span className="text-sage">{recipe.authorName}</span>
                      <span className="mx-2 text-clay/20">•</span>
                      <span className="text-clay/40 flex items-center gap-1 inline-flex">
                        <Clock className="w-2.5 h-2.5" />
                        {recipe.createdAt?.toDate ? recipe.createdAt.toDate().toLocaleDateString() : 'Just now'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex-1">
                  <ul className="space-y-2 mb-6">
                    {recipe.ingredients.slice(0, 4).map((ing, i) => (
                      <li key={i} className="text-xs italic text-clay/70 line-clamp-1">
                        - {ing}
                      </li>
                    ))}
                    {recipe.ingredients.length > 4 && (
                      <li className="text-[10px] text-sage font-bold uppercase tracking-tight">
                        +{recipe.ingredients.length - 4} more ingredients
                      </li>
                    )}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-auto pt-4 border-t clay-border-v2 border-t-clay/5">
                  {recipe.tags?.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-sage/5 rounded-full text-[9px] uppercase tracking-wider font-bold text-sage">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        </div>
      )}
    </div>
  );
}
