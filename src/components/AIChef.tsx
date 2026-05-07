import React, { useState, useRef } from 'react';
import { ChefHat, Sparkles, Save, ArrowRight, Loader2, Image as ImageIcon, X, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateRecipe, GeneratedRecipe } from '../services/geminiService';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from './AuthContext';
import { handleFirestoreError, OperationType } from '../lib/firestore-utils';

export default function AIChef() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState<GeneratedRecipe | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    setRecipe(null);
    setSaved(false);
    try {
      const result = await generateRecipe(input);
      setRecipe(result);
    } catch (error) {
      alert("Failed to generate recipe. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipe || !user || saving) return;

    setSaving(true);
    const path = 'recipes';
    try {
      let imageUrl = '';
      if (imageFile) {
        const storageRef = ref(storage, `recipes/${Date.now()}_${imageFile.name}`);
        const uploadResult = await uploadBytes(storageRef, imageFile);
        imageUrl = await getDownloadURL(uploadResult.ref);
      }

      await addDoc(collection(db, path), {
        ...recipe,
        authorId: user.uid,
        authorName: user.displayName || user.email || 'Chef',
        authorPhoto: user.photoURL,
        createdAt: serverTimestamp(),
        theme: input,
        imageUrl: imageUrl
      });
      setSaved(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center justify-center p-3 bg-sage/10 rounded-2xl mb-6"
        >
          <ChefHat className="w-8 h-8 text-sage" />
        </motion.div>
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">AI Chef Concierge</h1>
        <p className="text-clay/60 max-w-lg mx-auto">
          Tell us what's in your fridge or a theme you're craving, and our AI chef will craft a unique recipe for your group.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="relative mb-12">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., Salmon, asparagus, and lemons"
              className="w-full px-6 py-4 bg-white border clay-border rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-sage/20 transition-all text-lg pr-32"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="absolute right-2 top-2 bottom-2 px-6 bg-sage text-white rounded-xl font-medium hover:bg-sage-light transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              <span>Generate</span>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-white border clay-border rounded-xl text-sm font-medium hover:bg-cream transition-colors text-clay/60"
            >
              <Upload className="w-4 h-4" />
              <span>Add recipe photo</span>
            </button>
            {imagePreview && (
              <div className="relative group">
                <img 
                  src={imagePreview} 
                  alt="Preview" 
                  className="w-12 h-12 rounded-lg object-cover border clay-border" 
                />
                <button
                  type="button"
                  onClick={clearImage}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </form>

      <AnimatePresence mode="wait">
        {recipe && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="bg-white rounded-3xl p-8 md:p-12 recipe-shadow border clay-border relative overflow-hidden"
          >
            {imagePreview && (
              <div className="absolute top-0 right-0 w-1/3 h-full opacity-[0.03] pointer-events-none grayscale hidden md:block">
                <img src={imagePreview} alt="" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex justify-between items-start mb-8 relative z-10">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-clay pr-12 leading-tight">
                {recipe.title}
              </h2>
              <button
                onClick={handleSave}
                disabled={saving || saved}
                className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
                  saved 
                    ? 'bg-green-50 text-green-600 cursor-default' 
                    : 'bg-terracotta text-white hover:bg-terracotta/90 hover:scale-105 active:scale-95'
                }`}
              >
                {saved ? <Sparkles className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {saved ? 'Saved to Cookbook' : 'Save Recipe'}
              </button>
            </div>

            <div className="grid md:grid-cols-[1fr_2fr] gap-12 relative z-10">
              <div className="space-y-8">
                {imagePreview && (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="rounded-2xl overflow-hidden aspect-square border-4 border-cream shadow-inner bg-cream"
                  >
                    <img src={imagePreview} alt="Dish" className="w-full h-full object-cover" />
                  </motion.div>
                )}
                <div>
                  <h3 className="uppercase tracking-widest text-[10px] font-bold text-clay/40 mb-6 flex items-center gap-2">
                    <div className="w-1 h-3 bg-sage rounded-full" />
                    Ingredients
                  </h3>
                  <ul className="space-y-4">
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i} className="text-sm border-b clay-border pb-2 last:border-0 italic text-clay/80">
                        {ing}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="uppercase tracking-widest text-[10px] font-bold text-clay/40 mb-6 flex items-center gap-2">
                  <div className="w-1 h-3 bg-terracotta rounded-full" />
                  Instructions
                </h3>
                <ol className="space-y-6">
                  {recipe.instructions.map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="font-serif italic text-sage text-2xl leading-none opacity-50">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <p className="text-clay/90 leading-relaxed pt-1">{step}</p>
                    </li>
                  ))}
                </ol>

                {recipe.tags && recipe.tags.length > 0 && (
                  <div className="mt-12 pt-8 border-t clay-border flex flex-wrap gap-2">
                    {recipe.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-sage/5 rounded-full text-[10px] uppercase tracking-wider font-bold text-sage">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
