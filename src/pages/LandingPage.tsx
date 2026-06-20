import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain, Search, MessageSquare, BookOpen, Trophy, Heart,
  Star, ChevronRight, Mail, MapPin, Phone,
  ArrowRight, Sparkles, GraduationCap, Target, Lightbulb,
  BookMarked, BarChart3, Languages, CheckCircle2
} from 'lucide-react';
import WordOfTheDay from '../components/WordOfTheDay';
import { LogoIcon } from '../components/LinguaBotLogo';

const features = [
  {
    icon: Search,
    title: 'Smart Dictionary',
    description: 'Search words with detailed definitions, pronunciations, synonyms, antonyms, and example sentences.',
    color: 'blue',
  },
  {
    icon: MessageSquare,
    title: 'AI Assistant',
    description: 'Chat with our AI to get explanations, grammar help, writing assistance, and translations.',
    color: 'green',
  },
  {
    icon: Heart,
    title: 'Vocabulary Builder',
    description: 'Save favorite words, create collections, and track your learning progress over time.',
    color: 'red',
  },
  {
    icon: Trophy,
    title: 'Interactive Quizzes',
    description: 'Test your knowledge with AI-generated quizzes in multiple formats and difficulty levels.',
    color: 'orange',
  },
  {
    icon: Sparkles,
    title: 'Word of the Day',
    description: 'Discover a new word every day with pronunciation, meaning, and usage examples.',
    color: 'purple',
  },
  {
    icon: Target,
    title: 'Progress Tracking',
    description: 'Monitor your learning journey with detailed analytics and achievement tracking.',
    color: 'teal',
  },
];

const testimonials = [
  {
    name: 'Sarah Mitchell',
    role: 'ESL Teacher',
    content: 'This app has transformed how my students learn vocabulary. The AI explanations are incredibly helpful and the quizzes keep them engaged.',
    rating: 5,
  },
  {
    name: 'James Chen',
    role: 'Graduate Student',
    content: 'The dictionary is comprehensive and the AI assistant helps me understand complex academic vocabulary. A must-have tool for any student.',
    rating: 5,
  },
  {
    name: 'Maria Garcia',
    role: 'Content Writer',
    content: 'I use the AI assistant daily for writing assistance and finding the perfect words. The vocabulary collections feature is a game changer.',
    rating: 5,
  },
];

const faqs = [
  {
    question: 'Is the AI Vocabulary Assistant free to use?',
    answer: 'Yes! The core dictionary, word of the day, and basic vocabulary features are completely free. Premium AI features may require an account.',
  },
  {
    question: 'How accurate is the AI assistant?',
    answer: 'Our AI is powered by state-of-the-art language models through OpenRouter, providing accurate and helpful responses for vocabulary, grammar, and writing questions.',
  },
  {
    question: 'Can I use this for exam preparation?',
    answer: 'Absolutely! The quiz system and vocabulary tracking are perfect for SAT, GRE, TOEFL, and other standardized test preparation.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, we use industry-standard security practices. Your personal data and learning progress are encrypted and never shared with third parties.',
  },
  {
    question: 'Can I access my vocabulary offline?',
    answer: 'Currently, an internet connection is required. We are working on offline support for saved vocabulary collections.',
  },
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const scrolled = window.scrollY;
        heroRef.current.style.transform = `translateY(${scrolled * 0.25}px)`;
        heroRef.current.style.opacity = `${1 - scrolled / 600}`;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-50 via-white to-primary-50/40 dark:from-surface-950 dark:via-surface-950 dark:to-surface-900/60" />
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute top-16 left-[10%] w-72 h-72 bg-primary-400/15 rounded-full blur-[80px] animate-float" />
          <div className="absolute bottom-24 right-[8%] w-96 h-96 bg-secondary-400/12 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-accent-400/8 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2 animate-float" style={{ animationDelay: '4s' }} />
        </div>

        <div ref={heroRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50/80 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300 rounded-full text-sm font-semibold mb-8 animate-fade-in border border-primary-200/40 dark:border-primary-800/30 shadow-sm">
            <Sparkles className="w-4 h-4" strokeWidth={2} />
            AI-Powered Vocabulary Learning
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 animate-fade-in-up tracking-tight">
            <span className="text-surface-900 dark:text-surface-50">Master Words with</span>
            <br />
            <span className="gradient-text">AI Intelligence</span>
          </h1>

          <p className="text-lg sm:text-xl text-surface-500 dark:text-surface-400 max-w-2xl mx-auto mb-10 animate-fade-in-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
            Discover, learn, and master vocabulary with our AI-powered dictionary,
            intelligent assistant, and interactive quizzes.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/dictionary" className="btn-primary text-base px-7 py-3.5">
              <Search className="w-[18px] h-[18px]" strokeWidth={2} />
              Explore Dictionary
            </Link>
            <Link to="/ai-assistant" className="btn-secondary text-base px-7 py-3.5">
              <MessageSquare className="w-[18px] h-[18px]" strokeWidth={2} />
              Try AI Assistant
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
            {[
              { value: '10K+', label: 'Words', icon: BookMarked },
              { value: '5', label: 'AI Models', icon: Brain },
              { value: '5', label: 'Quiz Types', icon: BarChart3 },
              { value: '100%', label: 'Free', icon: CheckCircle2 },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-4 text-center card-hover">
                <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-950/30 flex items-center justify-center mx-auto mb-2">
                  <stat.icon className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
                </div>
                <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-surface-500 dark:text-surface-400 font-medium mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Word of the Day */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <WordOfTheDay />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">
              Everything You Need to <span className="gradient-text">Master Vocabulary</span>
            </h2>
            <p className="section-subtitle mx-auto">
              A complete suite of tools designed to make vocabulary learning effective, engaging, and fun.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {features.map((feature, i) => {
              const colorMap: Record<string, { bg: string; icon: string; border: string }> = {
                blue: { bg: 'bg-blue-50/70 dark:bg-blue-950/20', icon: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200/40 dark:border-blue-800/30' },
                green: { bg: 'bg-emerald-50/70 dark:bg-emerald-950/20', icon: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200/40 dark:border-emerald-800/30' },
                red: { bg: 'bg-rose-50/70 dark:bg-rose-950/20', icon: 'text-rose-600 dark:text-rose-400', border: 'border-rose-200/40 dark:border-rose-800/30' },
                orange: { bg: 'bg-orange-50/70 dark:bg-orange-950/20', icon: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200/40 dark:border-orange-800/30' },
                purple: { bg: 'bg-violet-50/70 dark:bg-violet-950/20', icon: 'text-violet-600 dark:text-violet-400', border: 'border-violet-200/40 dark:border-violet-800/30' },
                teal: { bg: 'bg-teal-50/70 dark:bg-teal-950/20', icon: 'text-teal-600 dark:text-teal-400', border: 'border-teal-200/40 dark:border-teal-800/30' },
              };
              const c = colorMap[feature.color] || colorMap.blue;
              return (
                <div
                  key={i}
                  className="glass-card p-6 card-hover animate-fade-in-up"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.border} border flex items-center justify-center mb-4 transition-transform duration-300 hover:scale-110`}>
                    <feature.icon className={`w-5 h-5 ${c.icon}`} strokeWidth={2} />
                  </div>
                  <h3 className="text-base font-bold text-surface-900 dark:text-surface-100 mb-2 tracking-tight">{feature.title}</h3>
                  <p className="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Showcase */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-gradient-to-b from-surface-50 to-white dark:from-surface-950 dark:to-surface-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-semibold mb-6 border border-emerald-200/40 dark:border-emerald-800/30">
                <Brain className="w-4 h-4" strokeWidth={2} />
                AI-Powered
              </div>
              <h2 className="section-title mb-5">
                Your Personal <span className="gradient-text">AI Language Tutor</span>
              </h2>
              <div className="space-y-5">
                {[
                  { icon: Lightbulb, title: 'Instant Explanations', desc: 'Get clear, contextual explanations for any word or grammar concept.' },
                  { icon: GraduationCap, title: 'Writing Assistance', desc: 'Improve your writing with AI-powered suggestions and vocabulary enhancements.' },
                  { icon: Languages, title: 'Multiple AI Models', desc: 'Choose from GPT, Claude, Gemini, and DeepSeek models for the best experience.' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-primary-50/80 dark:bg-primary-950/20 flex items-center justify-center flex-shrink-0 mt-0.5 border border-primary-200/40 dark:border-primary-800/30">
                      <item.icon className="w-4 h-4 text-primary-600 dark:text-primary-400" strokeWidth={2} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-surface-900 dark:text-surface-100 text-sm">{item.title}</h4>
                      <p className="text-sm text-surface-500 dark:text-surface-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/ai-assistant" className="btn-primary mt-8">
                Start Chatting
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </Link>
            </div>

            <div className="relative">
              <div className="glass-card p-5 sm:p-6 space-y-4 shadow-glass-lg">
                <div className="flex items-center gap-3 pb-3 border-b border-surface-200/50 dark:border-surface-700/30">
                  <LogoIcon size={32} />
                  <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">AI Assistant</span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-surface-400">Online</span>
                  </div>
                </div>
                <div className="space-y-3.5">
                  <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 ml-8 sm:ml-12 shadow-[0_2px_8px_rgba(2,132,199,0.2)]">
                    <p className="text-sm leading-relaxed">What does &ldquo;serendipity&rdquo; mean?</p>
                  </div>
                  <div className="bg-surface-50 dark:bg-surface-800/60 border border-surface-200/50 dark:border-surface-700/30 rounded-2xl rounded-tl-sm px-4 py-3 mr-8 sm:mr-12">
                    <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed">
                      <strong className="text-surface-900 dark:text-surface-100">Serendipity</strong> is the occurrence of events by chance in a happy or beneficial way.
                    </p>
                    <p className="text-sm text-surface-500 dark:text-surface-400 mt-2 italic leading-relaxed">
                      Example: Finding that rare book at a garage sale was pure serendipity.
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 ml-8 sm:ml-12 shadow-[0_2px_8px_rgba(2,132,199,0.2)]">
                    <p className="text-sm leading-relaxed">Can you give me synonyms?</p>
                  </div>
                  <div className="bg-surface-50 dark:bg-surface-800/60 border border-surface-200/50 dark:border-surface-700/30 rounded-2xl rounded-tl-sm px-4 py-3 mr-8 sm:mr-12">
                    <p className="text-sm text-surface-700 dark:text-surface-300 leading-relaxed">
                      Sure! Synonyms for <em>serendipity</em> include: <span className="text-emerald-600 dark:text-emerald-400 font-medium">fortune, luck, chance, happenstance, fluke</span>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">
              Loved by <span className="gradient-text">Learners Worldwide</span>
            </h2>
            <p className="section-subtitle mx-auto">
              See what our users say about their vocabulary learning journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <div key={i} className="glass-card p-6 card-hover">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" strokeWidth={1.5} />
                  ))}
                </div>
                <p className="text-surface-600 dark:text-surface-400 mb-5 text-sm leading-relaxed">&ldquo;{t.content}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-surface-900 dark:text-surface-100 text-sm">{t.name}</p>
                    <p className="text-xs text-surface-500 dark:text-surface-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-gradient-to-b from-white to-surface-50 dark:from-surface-900 dark:to-surface-950">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <details key={i} className="glass-card group overflow-hidden">
                <summary className="flex items-center justify-between p-5 cursor-pointer list-none select-none">
                  <span className="font-semibold text-surface-900 dark:text-surface-100 text-sm pr-4">{faq.question}</span>
                  <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center flex-shrink-0 group-open:bg-primary-50 dark:group-open:bg-primary-950/30 transition-colors">
                    <ChevronRight className="w-4 h-4 text-surface-400 group-open:rotate-90 group-open:text-primary-500 transition-all duration-200" strokeWidth={2.2} />
                  </div>
                </summary>
                <div className="px-5 pb-5 text-surface-600 dark:text-surface-400 text-sm leading-relaxed">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title mb-3">
              Get in <span className="gradient-text">Touch</span>
            </h2>
            <p className="section-subtitle mx-auto">
              Have questions or feedback? We would love to hear from you.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: Mail, title: 'Email', value: 'hello@aivocabulary.app', color: 'blue' },
              { icon: MapPin, title: 'Location', value: 'San Francisco, CA', color: 'green' },
              { icon: Phone, title: 'Support', value: '24/7 Online', color: 'orange' },
            ].map((item, i) => {
              const colorMap: Record<string, { bg: string; icon: string }> = {
                blue: { bg: 'bg-blue-50/70 dark:bg-blue-950/20', icon: 'text-blue-600 dark:text-blue-400' },
                green: { bg: 'bg-emerald-50/70 dark:bg-emerald-950/20', icon: 'text-emerald-600 dark:text-emerald-400' },
                orange: { bg: 'bg-orange-50/70 dark:bg-orange-950/20', icon: 'text-orange-600 dark:text-orange-400' },
              };
              const c = colorMap[item.color];
              return (
                <div key={i} className="glass-card p-6 text-center card-hover">
                  <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center mx-auto mb-3`}>
                    <item.icon className={`w-5 h-5 ${c.icon}`} strokeWidth={2} />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-surface-100 text-sm mb-1">{item.title}</h3>
                  <p className="text-sm text-surface-500 dark:text-surface-400">{item.value}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-primary-400/10 to-secondary-400/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-accent-400/8 to-primary-400/8 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-surface-100 mb-4 tracking-tight">
                Ready to Expand Your <span className="gradient-text">Vocabulary</span>?
              </h2>
              <p className="text-surface-500 dark:text-surface-400 mb-8 max-w-xl mx-auto leading-relaxed">
                Join thousands of learners using AI to master new words and improve their language skills.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link to="/register" className="btn-primary text-base px-7 py-3.5">
                  <BookOpen className="w-[18px] h-[18px]" strokeWidth={2} />
                  Get Started Free
                </Link>
                <Link to="/dictionary" className="btn-secondary text-base px-7 py-3.5">
                  <Search className="w-[18px] h-[18px]" strokeWidth={2} />
                  Try Dictionary
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-200/60 dark:border-surface-800/60 py-12 sm:py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <LogoIcon size={32} />
                <span className="font-bold text-surface-900 dark:text-surface-100 text-sm">Lingua Translate AI</span>
              </div>
              <p className="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">
                AI-powered translation, dictionary, and language assistant platform for everyone.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-surface-900 dark:text-surface-100 text-sm mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Dictionary', to: '/dictionary' },
                  { label: 'AI Assistant', to: '/ai-assistant' },
                  { label: 'Quizzes', to: '/quiz' },
                  { label: 'Vocabulary', to: '/vocabulary' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-surface-500 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-surface-900 dark:text-surface-100 text-sm mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Dashboard', to: '/dashboard' },
                  { label: 'Word of the Day', to: '/dictionary' },
                  { label: 'Learning Progress', to: '/dashboard' },
                ].map((item) => (
                  <li key={item.label}>
                    <Link to={item.to} className="text-surface-500 dark:text-surface-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-surface-900 dark:text-surface-100 text-sm mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><span className="text-surface-500 dark:text-surface-400 cursor-pointer hover:text-primary-600 transition-colors">Privacy Policy</span></li>
                <li><span className="text-surface-500 dark:text-surface-400 cursor-pointer hover:text-primary-600 transition-colors">Terms of Service</span></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-surface-200/60 dark:border-surface-800/60 pt-8 text-center">
            <p className="text-sm text-surface-400 dark:text-surface-500">
              &copy; {new Date().getFullYear()} AI Vocabulary Assistant. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
