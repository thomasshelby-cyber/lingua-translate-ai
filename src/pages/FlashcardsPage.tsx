import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { FlashcardDeck, Flashcard } from '../types';
import { Layers, Plus, Play, RotateCcw, CheckCircle2, XCircle, ChevronRight, Trash2, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';

export default function FlashcardsPage() {
  const { user } = useAuthStore();
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<string | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [studying, setStudying] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showNewDeck, setShowNewDeck] = useState(false);
  const [newDeckName, setNewDeckName] = useState('');
  const [studyComplete, setStudyComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (user) loadDecks();
  }, [user]);

  const loadDecks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('flashcard_decks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setDecks(data);
  };

  const loadCards = async (deckId: string) => {
    const { data } = await supabase
      .from('flashcards')
      .select('*')
      .eq('deck_id', deckId);
    if (data) {
      setCards(data);
      if (data.length === 0) {
        // Generate sample cards if empty
        const sampleCards = [
          { deck_id: deckId, front: 'Serendipity', back: 'The occurrence of events by chance in a happy way', pronunciation: '/ˌser.ənˈdɪp.ə.ti/', example: 'Finding that book was pure serendipity.', difficulty: 'hard' },
          { deck_id: deckId, front: 'Ephemeral', back: 'Lasting for a very short time', pronunciation: '/ɪˈfem.ər.əl/', example: 'The beauty of the sunset was ephemeral.', difficulty: 'hard' },
          { deck_id: deckId, front: 'Eloquent', back: 'Fluent or persuasive in speaking', pronunciation: '/ˈel.ə.kwənt/', example: 'She gave an eloquent speech.', difficulty: 'medium' },
          { deck_id: deckId, front: 'Resilience', back: 'The capacity to recover quickly from difficulties', pronunciation: '/rɪˈzɪl.jəns/', example: 'Her resilience was inspiring.', difficulty: 'medium' },
          { deck_id: deckId, front: 'Ubiquitous', back: 'Present everywhere', pronunciation: '/juːˈbɪk.wɪ.təs/', example: 'Smartphones are ubiquitous.', difficulty: 'hard' },
        ];
        const { data: newCards } = await supabase.from('flashcards').insert(sampleCards).select();
        if (newCards) setCards(newCards);
      }
    }
  };

  const createDeck = async () => {
    if (!newDeckName.trim() || !user) return;
    await supabase.from('flashcard_decks').insert({ name: newDeckName.trim() });
    setNewDeckName('');
    setShowNewDeck(false);
    loadDecks();
  };

  const deleteDeck = async (id: string) => {
    await supabase.from('flashcard_decks').delete().eq('id', id);
    loadDecks();
    if (selectedDeck === id) {
      setSelectedDeck(null);
      setCards([]);
    }
  };

  const startStudy = () => {
    setStudying(true);
    setCurrentCard(0);
    setFlipped(false);
    setStudyComplete(false);
    setCorrectCount(0);
  };

  const handleAnswer = (correct: boolean) => {
    if (correct) setCorrectCount(c => c + 1);
    if (currentCard < cards.length - 1) {
      setCurrentCard(c => c + 1);
      setFlipped(false);
    } else {
      setStudyComplete(true);
    }
  };

  const handleDeckSelect = async (deckId: string) => {
    setSelectedDeck(deckId);
    await loadCards(deckId);
  };

  if (!user) {
    return (
      <div className="page-container text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
          <Layers className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2">Sign in to use flashcards</h2>
      </div>
    );
  }

  if (studying && !studyComplete) {
    const card = cards[currentCard];
    return (
      <div className="page-container max-w-xl">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold text-surface-500 uppercase tracking-wider">
            Card {currentCard + 1} of {cards.length}
          </span>
          <button onClick={() => setStudying(false)} className="btn-ghost text-xs">Exit</button>
        </div>
        <div className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden mb-6">
          <div className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all" style={{ width: `${((currentCard + 1) / cards.length) * 100}%` }} />
        </div>

        <div
          onClick={() => setFlipped(!flipped)}
          className={cn(
            'glass-card p-8 min-h-[280px] flex items-center justify-center cursor-pointer transition-all duration-500 relative',
            flipped && 'bg-primary-50/30 dark:bg-primary-950/10'
          )}
        >
          <div className="text-center">
            {!flipped ? (
              <>
                <h2 className="text-3xl font-bold text-surface-900 dark:text-surface-100 mb-2">{card.front}</h2>
                {card.pronunciation && <p className="text-sm text-surface-400 font-mono">{card.pronunciation}</p>}
                <p className="text-xs text-surface-400 mt-4">Tap to reveal</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-surface-900 dark:text-surface-100 mb-3">{card.back}</h3>
                {card.example && <p className="text-sm text-surface-600 dark:text-surface-400 italic">&ldquo;{card.example}&rdquo;</p>}
              </>
            )}
          </div>
        </div>

        {flipped && (
          <div className="flex gap-3 mt-5">
            <button onClick={() => handleAnswer(false)} className="flex-1 btn-secondary py-3">
              <XCircle className="w-4 h-4 text-red-500" strokeWidth={2} />
              Need Practice
            </button>
            <button onClick={() => handleAnswer(true)} className="flex-1 btn-primary py-3">
              <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
              Got It
            </button>
          </div>
        )}
      </div>
    );
  }

  if (studyComplete) {
    const pct = Math.round((correctCount / cards.length) * 100);
    return (
      <div className="page-container max-w-xl text-center">
        <div className="glass-card p-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_8px_24px_rgba(2,132,199,0.3)]">
            <CheckCircle2 className="w-8 h-8 text-white" strokeWidth={2} />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-2">Study Complete!</h2>
          <p className="text-surface-500 dark:text-surface-400 mb-6">You got {correctCount} out of {cards.length} correct ({pct}%)</p>
          <div className="flex gap-3 justify-center">
            <button onClick={startStudy} className="btn-primary">
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
              Study Again
            </button>
            <button onClick={() => setStudying(false)} className="btn-secondary">Back to Decks</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1 className="section-title">
            <span className="gradient-text">AI Flashcards</span>
          </h1>
          <p className="section-subtitle mt-1">Study vocabulary with interactive flashcards</p>
        </div>
        <button onClick={() => setShowNewDeck(true)} className="btn-primary text-sm py-2.5">
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          New Deck
        </button>
      </div>

      {showNewDeck && (
        <div className="glass-card p-5 mb-6 animate-slide-down">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">Create New Deck</h3>
            <button onClick={() => setShowNewDeck(false)} className="icon-btn-sm"><XCircle className="w-4 h-4" strokeWidth={2} /></button>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={newDeckName}
              onChange={(e) => setNewDeckName(e.target.value)}
              placeholder="Deck name"
              className="input-field text-sm flex-1"
            />
            <button onClick={createDeck} className="btn-primary">Create</button>
          </div>
        </div>
      )}

      {selectedDeck ? (
        <div>
          <button onClick={() => setSelectedDeck(null)} className="btn-ghost text-sm mb-4">
            <ChevronRight className="w-4 h-4 rotate-180" strokeWidth={2.2} />
            Back to Decks
          </button>
          {cards.length > 0 && (
            <button onClick={startStudy} className="w-full btn-primary py-4 mb-5 text-base">
              <Play className="w-5 h-5" strokeWidth={2} />
              Start Studying ({cards.length} cards)
            </button>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            {cards.map((card) => (
              <div key={card.id} className="glass-card p-4">
                <p className="font-semibold text-surface-900 dark:text-surface-100 text-sm">{card.front}</p>
                <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">{card.back}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {decks.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800/60 flex items-center justify-center mx-auto mb-4">
                <Layers className="w-8 h-8 text-surface-300 dark:text-surface-600" strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-2">No decks yet</h3>
              <p className="text-surface-500 dark:text-surface-400 text-sm">Create your first flashcard deck to start studying.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {decks.map((deck) => (
                <div key={deck.id} className="glass-card p-5 card-hover group relative">
                  <div className="w-10 h-10 rounded-xl bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center mb-3">
                    <BookOpen className="w-5 h-5 text-primary-600 dark:text-primary-400" strokeWidth={2} />
                  </div>
                  <h3 className="font-bold text-surface-900 dark:text-surface-100 text-sm mb-1">{deck.name}</h3>
                  <p className="text-xs text-surface-500 dark:text-surface-400 mb-3">{deck.card_count} cards</p>
                  <button
                    onClick={() => handleDeckSelect(deck.id)}
                    className="btn-primary w-full text-xs py-2"
                  >
                    <Play className="w-3.5 h-3.5" strokeWidth={2} />
                    Study Now
                  </button>
                  <button
                    onClick={() => deleteDeck(deck.id)}
                    className="absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
