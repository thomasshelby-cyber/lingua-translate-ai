import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { Favorite, VocabularyCollection, Word } from '../types';
import {
  Heart, Plus, X, Folder, Trash2, BookOpen,
  Search, Grid3X3, LayoutList, ChevronLeft
} from 'lucide-react';
import { cn } from '../lib/utils';
import WordCard from '../components/WordCard';

const COLORS = [
  { name: 'blue', bg: 'bg-blue-50/80 dark:bg-blue-950/30', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200/50 dark:border-blue-800/40' },
  { name: 'green', bg: 'bg-emerald-50/80 dark:bg-emerald-950/30', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/50 dark:border-emerald-800/40' },
  { name: 'purple', bg: 'bg-violet-50/80 dark:bg-violet-950/30', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-200/50 dark:border-violet-800/40' },
  { name: 'orange', bg: 'bg-orange-50/80 dark:bg-orange-950/30', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200/50 dark:border-orange-800/40' },
  { name: 'red', bg: 'bg-rose-50/80 dark:bg-rose-950/30', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-200/50 dark:border-rose-800/40' },
  { name: 'teal', bg: 'bg-teal-50/80 dark:bg-teal-950/30', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-200/50 dark:border-teal-800/40' },
];

export default function VocabularyPage() {
  const { user } = useAuthStore();
  const [favorites, setFavorites] = useState<(Favorite & { words: Word })[]>([]);
  const [collections, setCollections] = useState<(VocabularyCollection & { word_count?: number })[]>([]);
  const [activeTab, setActiveTab] = useState<'favorites' | 'collections'>('favorites');
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');
  const [selectedColor, setSelectedColor] = useState('blue');
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [collectionWords, setCollectionWords] = useState<(Word & { notes?: string })[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('favorites')
      .select('*, words(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setFavorites(data as unknown as (Favorite & { words: Word })[]);
  }, [user]);

  const loadCollections = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('vocabulary_collections')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) {
      const withCounts = await Promise.all(
        data.map(async (col) => {
          const { count } = await supabase
            .from('collection_words')
            .select('*', { count: 'exact', head: true })
            .eq('collection_id', col.id);
          return { ...col, word_count: count || 0 };
        })
      );
      setCollections(withCounts);
    }
  }, [user]);

  const loadCollectionWords = async (collectionId: string) => {
    const { data } = await supabase
      .from('collection_words')
      .select('*, words(*)')
      .eq('collection_id', collectionId);
    if (data) {
      setCollectionWords(data.map((cw: Record<string, unknown>) => ({
        ...(cw.words as Word),
        notes: (cw.notes as string) || undefined,
      })));
    }
  };

  useEffect(() => {
    loadFavorites();
    loadCollections();
  }, [loadFavorites, loadCollections]);

  const createCollection = async () => {
    if (!newCollectionName.trim() || !user) return;
    await supabase.from('vocabulary_collections').insert({
      name: newCollectionName.trim(),
      description: newCollectionDesc.trim() || null,
      color: selectedColor,
    });
    setNewCollectionName('');
    setNewCollectionDesc('');
    setShowNewCollection(false);
    loadCollections();
  };

  const deleteCollection = async (id: string) => {
    await supabase.from('vocabulary_collections').delete().eq('id', id);
    loadCollections();
    if (selectedCollection === id) setSelectedCollection(null);
  };

  const removeFromFavorites = async (wordId: string) => {
    if (!user) return;
    await supabase.from('favorites').delete().eq('word_id', wordId).eq('user_id', user.id);
    loadFavorites();
  };

  const filteredFavorites = favorites.filter(f =>
    f.words.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.words.definition.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2">Sign in to manage your vocabulary</h2>
        <p className="text-surface-500 dark:text-surface-400">Save words, create collections, and track your progress.</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="section-title">
            <span className="gradient-text">My Vocabulary</span>
          </h1>
          <p className="section-subtitle mt-1">Manage your favorite words and collections</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="icon-btn-sm border border-surface-200/40 dark:border-surface-700/30"
          >
            {viewMode === 'grid' ? <LayoutList className="w-4 h-4" strokeWidth={2} /> : <Grid3X3 className="w-4 h-4" strokeWidth={2} />}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-surface-200/60 dark:border-surface-800/60">
        <button
          onClick={() => { setActiveTab('favorites'); setSelectedCollection(null); }}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2',
            activeTab === 'favorites'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300'
          )}
        >
          <Heart className="w-4 h-4" strokeWidth={2} />
          Favorites <span className="text-xs bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded-md">{favorites.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('collections')}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-200 border-b-2',
            activeTab === 'collections'
              ? 'border-primary-500 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300'
          )}
        >
          <Folder className="w-4 h-4" strokeWidth={2} />
          Collections <span className="text-xs bg-surface-100 dark:bg-surface-800 px-1.5 py-0.5 rounded-md">{collections.length}</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" strokeWidth={2} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={activeTab === 'favorites' ? 'Search favorites...' : 'Search collections...'}
          className="input-field pl-10 py-2.5 text-sm"
        />
      </div>

      {activeTab === 'favorites' && (
        <>
          {filteredFavorites.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">No favorites yet</h3>
              <p className="text-surface-500 dark:text-surface-400 text-sm">Start exploring the dictionary and save words you want to learn.</p>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-3' : 'space-y-2.5'}>
              {filteredFavorites.map((fav) => (
                <div key={fav.id} className="relative group">
                  <WordCard word={fav.words} isFavorite compact />
                  <button
                    onClick={() => removeFromFavorites(fav.word_id)}
                    className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 dark:bg-surface-800/90 shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'collections' && (
        <>
          {!selectedCollection ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold text-surface-900 dark:text-surface-100">My Collections</h2>
                <button
                  onClick={() => setShowNewCollection(true)}
                  className="btn-primary text-xs py-2 px-3.5"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
                  New Collection
                </button>
              </div>

              {showNewCollection && (
                <div className="glass-card p-5 mb-6 animate-slide-down border border-primary-200/30 dark:border-primary-800/20">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">Create New Collection</h3>
                    <button onClick={() => setShowNewCollection(false)} className="icon-btn-sm">
                      <X className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={newCollectionName}
                      onChange={(e) => setNewCollectionName(e.target.value)}
                      placeholder="Collection name"
                      className="input-field text-sm py-2.5"
                    />
                    <textarea
                      value={newCollectionDesc}
                      onChange={(e) => setNewCollectionDesc(e.target.value)}
                      placeholder="Description (optional)"
                      rows={2}
                      className="input-field text-sm resize-none py-2.5"
                    />
                    <div>
                      <label className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-2 block">Color</label>
                      <div className="flex gap-2">
                        {COLORS.map((c) => (
                          <button
                            key={c.name}
                            onClick={() => setSelectedColor(c.name)}
                            className={cn(
                              'w-8 h-8 rounded-lg transition-all duration-200',
                              c.bg,
                              selectedColor === c.name ? 'ring-2 ring-offset-2 ring-primary-400 scale-110' : 'hover:scale-105 opacity-70 hover:opacity-100'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                    <button onClick={createCollection} className="btn-primary w-full text-sm py-2.5">
                      Create Collection
                    </button>
                  </div>
                </div>
              )}

              {collections.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
                    <Folder className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">No collections yet</h3>
                  <p className="text-surface-500 dark:text-surface-400 text-sm">Create collections to organize your vocabulary by topic or difficulty.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {collections.map((col) => {
                    const color = COLORS.find(c => c.name === col.color) || COLORS[0];
                    return (
                      <div key={col.id} className="glass-card p-5 card-hover group relative">
                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', color.bg)}>
                          <Folder className={cn('w-5 h-5', color.text)} strokeWidth={2} />
                        </div>
                        <h3 className="font-bold text-surface-900 dark:text-surface-100 text-sm mb-1 tracking-tight">{col.name}</h3>
                        {col.description && (
                          <p className="text-xs text-surface-500 dark:text-surface-400 mb-3 line-clamp-2 leading-relaxed">{col.description}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-surface-400 font-medium">
                            {col.word_count} word{col.word_count !== 1 ? 's' : ''}
                          </span>
                          <button
                            onClick={() => { setSelectedCollection(col.id); loadCollectionWords(col.id); }}
                            className="flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-500 transition-colors"
                          >
                            View <ChevronLeft className="w-3 h-3 rotate-180" strokeWidth={2.2} />
                          </button>
                        </div>
                        <button
                          onClick={() => deleteCollection(col.id)}
                          className="absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400 hover:text-red-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div>
              <button
                onClick={() => setSelectedCollection(null)}
                className="flex items-center gap-2 text-sm text-surface-500 dark:text-surface-400 hover:text-surface-700 dark:hover:text-surface-300 mb-4 transition-colors font-medium"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
                Back to collections
              </button>
              {collectionWords.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">No words in this collection</h3>
                  <p className="text-surface-500 dark:text-surface-400 text-sm">Add words from the dictionary to this collection.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {collectionWords.map((word) => (
                    <WordCard key={word.id} word={word} compact />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
