import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import { QuizQuestion } from '../types';
import {
  Trophy, Play, CheckCircle2, XCircle, ArrowRight, RotateCcw,
  Brain, Target, Zap, BookOpen, Shuffle, ChevronRight, Star, Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';

const QUIZ_TYPES = [
  { id: 'multiple_choice', name: 'Multiple Choice', icon: Target, description: 'Choose the correct meaning from options' },
  { id: 'fill_blank', name: 'Fill in the Blank', icon: BookOpen, description: 'Complete the sentence with the right word' },
  { id: 'match_definition', name: 'Match Definition', icon: Shuffle, description: 'Match words to their definitions' },
  { id: 'synonym', name: 'Synonym Challenge', icon: Zap, description: 'Find words with similar meanings' },
  { id: 'antonym', name: 'Antonym Challenge', icon: Shuffle, description: 'Find words with opposite meanings' },
];

export default function QuizPage() {
  const { user } = useAuthStore();
  const [selectedType, setSelectedType] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizState, setQuizState] = useState<'select' | 'loading' | 'playing' | 'finished'>('select');
  const [answers, setAnswers] = useState<{ question: number; correct: boolean; selected: number }[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const generateQuiz = async () => {
    if (!selectedType) return;
    setQuizState('loading');
    setLoadingProgress(0);

    const interval = setInterval(() => {
      setLoadingProgress(p => Math.min(p + 8, 85));
    }, 350);

    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          quizType: selectedType,
          difficulty,
          count: questionCount,
        }),
      });

      clearInterval(interval);
      setLoadingProgress(100);

      if (!response.ok) throw new Error('Failed to generate quiz');

      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentQuestion(0);
        setScore(0);
        setAnswers([]);
        setSelectedAnswer(null);
        setQuizState('playing');
      } else {
        throw new Error('No questions generated');
      }
    } catch {
      const fallback: QuizQuestion[] = [
        {
          question: 'What does "ephemeral" mean?',
          options: ['Lasting a very short time', 'Extremely beautiful', 'Very loud', 'Extremely old'],
          correctAnswer: 0,
          explanation: 'Ephemeral means lasting for a very short time.',
        },
        {
          question: 'Which word means "fluent or persuasive in speaking"?',
          options: ['Eloquent', 'Silent', 'Awkward', 'Shy'],
          correctAnswer: 0,
          explanation: 'Eloquent means fluent or persuasive in speaking or writing.',
        },
        {
          question: 'What is a synonym for "resilience"?',
          options: ['Fragility', 'Toughness', 'Weakness', 'Breakability'],
          correctAnswer: 1,
          explanation: 'Resilience means the capacity to recover quickly from difficulties; toughness.',
        },
        {
          question: '"Ubiquitous" means:',
          options: ['Rare', 'Present everywhere', 'Expensive', 'Difficult'],
          correctAnswer: 1,
          explanation: 'Ubiquitous means present, appearing, or found everywhere.',
        },
        {
          question: 'What does "pragmatic" mean?',
          options: ['Idealistic', 'Dealing with things sensibly and realistically', 'Very emotional', 'Extremely creative'],
          correctAnswer: 1,
          explanation: 'Pragmatic means dealing with things sensibly and realistically.',
        },
      ].slice(0, questionCount);
      setQuestions(fallback);
      setCurrentQuestion(0);
      setScore(0);
      setAnswers([]);
      setSelectedAnswer(null);
      setQuizState('playing');
    }
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    const isCorrect = index === questions[currentQuestion].correctAnswer;
    if (isCorrect) setScore(s => s + 1);
    setAnswers(prev => [...prev, { question: currentQuestion, correct: isCorrect, selected: index }]);
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(c => c + 1);
      setSelectedAnswer(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setQuizState('finished');
    if (user) {
      await supabase.from('quiz_results').insert({
        quiz_type: selectedType,
        score,
        total_questions: questions.length,
        questions_data: { questions, answers },
      });
    }
  };

  const restartQuiz = () => {
    setQuizState('select');
    setSelectedType('');
    setQuestions([]);
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setSelectedAnswer(null);
  };

  const currentQ = questions[currentQuestion];
  const progress = questions.length > 0 ? ((currentQuestion + (selectedAnswer !== null ? 1 : 0)) / questions.length) * 100 : 0;

  if (quizState === 'select') {
    return (
      <div className="page-container max-w-4xl">
        <div className="text-center mb-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mx-auto mb-4 shadow-[0_8px_24px_rgba(2,132,199,0.25)]">
            <Trophy className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <h1 className="section-title mb-3">
            <span className="gradient-text">Vocabulary Quiz</span>
          </h1>
          <p className="section-subtitle mx-auto">Test your knowledge with AI-generated quizzes</p>
        </div>

        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">Select Quiz Type</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {QUIZ_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={cn(
                    'glass-card p-5 text-left card-hover transition-all duration-200 border-2',
                    selectedType === type.id
                      ? 'border-primary-400/60 bg-primary-50/40 dark:bg-primary-950/15 shadow-[0_0_20px_rgba(2,132,199,0.1)]'
                      : 'border-transparent'
                  )}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform duration-300',
                    selectedType === type.id
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                      : 'bg-surface-100 dark:bg-surface-800/60 text-surface-500 dark:text-surface-400'
                  )}>
                    <type.icon className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <h4 className="font-semibold text-surface-900 dark:text-surface-100 text-sm mb-1">{type.name}</h4>
                  <p className="text-xs text-surface-500 dark:text-surface-400 leading-relaxed">{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">Difficulty</h3>
              <div className="flex gap-2">
                {['easy', 'medium', 'hard'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      'flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 capitalize',
                      difficulty === d
                        ? 'bg-primary-500 text-white shadow-[0_4px_12px_rgba(2,132,199,0.35)]'
                        : 'bg-surface-100 dark:bg-surface-800/60 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 border border-surface-200/40 dark:border-surface-700/30'
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider mb-4">Questions</h3>
              <div className="flex gap-2">
                {[5, 10, 15].map((c) => (
                  <button
                    key={c}
                    onClick={() => setQuestionCount(c)}
                    className={cn(
                      'flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200',
                      questionCount === c
                        ? 'bg-primary-500 text-white shadow-[0_4px_12px_rgba(2,132,199,0.35)]'
                        : 'bg-surface-100 dark:bg-surface-800/60 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 border border-surface-200/40 dark:border-surface-700/30'
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={generateQuiz}
            disabled={!selectedType}
            className={cn(
              'w-full py-4 rounded-2xl text-base font-bold flex items-center justify-center gap-2.5 transition-all duration-300',
              selectedType
                ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-500 hover:to-primary-400 shadow-[0_8px_24px_rgba(2,132,199,0.35)] hover:shadow-[0_12px_32px_rgba(2,132,199,0.45)] active:scale-[0.98]'
                : 'bg-surface-200 dark:bg-surface-800 text-surface-400 cursor-not-allowed'
            )}
          >
            <Play className="w-5 h-5" strokeWidth={2.2} />
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  if (quizState === 'loading') {
    return (
      <div className="page-container max-w-2xl text-center py-20">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_8px_24px_rgba(2,132,199,0.25)] animate-pulse-soft">
          <Brain className="w-8 h-8 text-white" strokeWidth={2} />
        </div>
        <h2 className="text-2xl font-bold text-surface-900 dark:text-surface-100 mb-3 tracking-tight">Generating Quiz...</h2>
        <p className="text-surface-500 dark:text-surface-400 mb-8 text-sm">Our AI is crafting personalized questions for you.</p>
        <div className="max-w-md mx-auto">
          <div className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${loadingProgress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (quizState === 'playing' && currentQ) {
    return (
      <div className="page-container max-w-2xl">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-surface-500 dark:text-surface-400 uppercase tracking-wider">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-xs font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/30 px-2.5 py-1 rounded-full">
              Score: {score}
            </span>
          </div>
          <div className="h-2 bg-surface-200 dark:bg-surface-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="glass-card p-6 sm:p-8 mb-5">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-950/20 flex items-center justify-center">
              <Target className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-surface-900 dark:text-surface-100 tracking-tight leading-snug">
              {currentQ.question}
            </h2>
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((option, i) => {
              const isSelected = selectedAnswer === i;
              const isCorrect = i === currentQ.correctAnswer;
              const showCorrect = selectedAnswer !== null;

              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={selectedAnswer !== null}
                  className={cn(
                    'w-full p-4 rounded-xl text-left text-sm sm:text-base font-medium transition-all duration-200 border-2',
                    !showCorrect && isSelected
                      ? 'border-primary-400 bg-primary-50/60 dark:bg-primary-950/15 text-primary-700 dark:text-primary-300 shadow-[0_0_12px_rgba(2,132,199,0.1)]'
                      : !showCorrect
                      ? 'border-surface-200/60 dark:border-surface-700/40 hover:border-primary-300/60 dark:hover:border-primary-700/40 hover:bg-surface-50/50 dark:hover:bg-surface-800/40 text-surface-700 dark:text-surface-300'
                      : isCorrect
                      ? 'border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/15 text-emerald-700 dark:text-emerald-300'
                      : isSelected
                      ? 'border-red-400 bg-red-50/60 dark:bg-red-950/15 text-red-700 dark:text-red-300'
                      : 'border-surface-200/40 dark:border-surface-700/30 opacity-40'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors',
                      showCorrect && isCorrect
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                        : showCorrect && isSelected
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                        : isSelected
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-400'
                    )}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="leading-relaxed">{option}</span>
                    {showCorrect && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto flex-shrink-0" strokeWidth={2.2} />}
                    {showCorrect && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500 ml-auto flex-shrink-0" strokeWidth={2.2} />}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div className="mt-5 p-4 bg-blue-50/60 dark:bg-blue-950/15 rounded-xl border border-blue-200/40 dark:border-blue-800/30">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-blue-500" strokeWidth={2} />
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Explanation</span>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}
        </div>

        {selectedAnswer !== null && (
          <button
            onClick={nextQuestion}
            className="w-full btn-primary py-3.5"
          >
            {currentQuestion < questions.length - 1 ? (
              <>
                Next Question <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </>
            ) : (
              <>
                Finish Quiz <CheckCircle2 className="w-4 h-4" strokeWidth={2.2} />
              </>
            )}
          </button>
        )}
      </div>
    );
  }

  if (quizState === 'finished') {
    const percentage = Math.round((score / questions.length) * 100);
    const isPerfect = percentage === 100;
    const isGood = percentage >= 70;

    return (
      <div className="page-container max-w-2xl">
        <div className="glass-card p-8 sm:p-10 text-center mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-primary-400/10 to-secondary-400/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_8px_24px_rgba(2,132,199,0.3)]">
              <Trophy className="w-10 h-10 text-white" strokeWidth={2} />
            </div>
            <h2 className="text-3xl font-bold text-surface-900 dark:text-surface-100 mb-2 tracking-tight">Quiz Complete!</h2>
            <p className="text-surface-500 dark:text-surface-400 mb-6">
              You scored <span className="font-bold text-surface-900 dark:text-surface-100">{score}</span> out of <span className="font-bold text-surface-900 dark:text-surface-100">{questions.length}</span>
            </p>

            <div className="flex items-center justify-center gap-1.5 mb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    'w-7 h-7',
                    i < Math.ceil((percentage / 100) * 5)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-surface-200 dark:text-surface-700'
                  )}
                  strokeWidth={1.5}
                />
              ))}
            </div>

            <div className={cn(
              'inline-block px-7 py-3 rounded-2xl text-3xl font-bold mb-6 shadow-sm',
              isPerfect ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40' :
              isGood ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/40' :
              'bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border border-orange-200/50 dark:border-orange-800/40'
            )}>
              {percentage}%
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto mb-8">
              <div className="p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200/30 dark:border-surface-700/30">
                <div className="text-lg font-bold text-emerald-600">{score}</div>
                <div className="text-[10px] text-surface-500 font-medium uppercase tracking-wider">Correct</div>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200/30 dark:border-surface-700/30">
                <div className="text-lg font-bold text-red-500">{questions.length - score}</div>
                <div className="text-[10px] text-surface-500 font-medium uppercase tracking-wider">Wrong</div>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl border border-surface-200/30 dark:border-surface-700/30">
                <div className="text-lg font-bold text-primary-600">{questions.length}</div>
                <div className="text-[10px] text-surface-500 font-medium uppercase tracking-wider">Total</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button onClick={restartQuiz} className="btn-primary">
                <RotateCcw className="w-4 h-4" strokeWidth={2} />
                Try Again
              </button>
              <button
                onClick={() => setQuizState('select')}
                className="btn-secondary"
              >
                <ChevronRight className="w-4 h-4 rotate-180" strokeWidth={2.2} />
                New Quiz
              </button>
            </div>
          </div>
        </div>

        {/* Review */}
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-surface-900 dark:text-surface-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-surface-400" strokeWidth={2} />
            Review Answers
          </h3>
          {questions.map((q, i) => {
            const answer = answers.find(a => a.question === i);
            return (
              <div key={i} className={cn(
                'glass-card p-4 border-l-[3px]',
                answer?.correct ? 'border-l-emerald-400' : 'border-l-red-400'
              )}>
                <div className="flex items-start gap-3">
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                    answer?.correct ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600' : 'bg-red-50 dark:bg-red-950/30 text-red-600'
                  )}>
                    {answer?.correct ? <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.2} /> : <XCircle className="w-3.5 h-3.5" strokeWidth={2.2} />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-surface-900 dark:text-surface-100 text-sm leading-snug">{q.question}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400 mt-1.5">
                      Your answer: <span className={answer?.correct ? 'text-emerald-600 font-medium' : 'text-red-500 font-medium'}>{q.options[answer?.selected || 0]}</span>
                      {!answer?.correct && (
                        <span className="ml-2">Correct: <span className="text-emerald-600 font-medium">{q.options[q.correctAnswer]}</span></span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
