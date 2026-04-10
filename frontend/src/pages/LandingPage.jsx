import { Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

/* ─── tiny hook: animate counter ─── */
const useCounter = (target, duration = 1800, start = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
};

/* ─── intersection observer hook ─── */
const useInView = (threshold = 0.2) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

/* ─── Nav ─── */
const LandingNav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-gray-950/90 backdrop-blur-xl border-b border-white/10 shadow-2xl' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all">
            <span className="text-white text-sm font-bold">B</span>
          </div>
          <span className="text-white font-heading font-700 text-lg tracking-tight">
            Budget<span className="text-indigo-400">Flow</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-8">
          {['Features', 'How it works', 'Pricing'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, '-')}`}
              className="text-sm text-gray-400 hover:text-white transition-colors font-medium"
            >
              {item}
            </a>
          ))}
        </nav>

        {/* CTA buttons */}
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden sm:block text-sm text-gray-400 hover:text-white transition-colors font-medium px-4 py-2 rounded-lg hover:bg-white/5"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-400 hover:to-purple-500 transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0"
          >
            Get started free
          </Link>
          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 text-gray-400 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-gray-900/95 backdrop-blur-xl border-t border-white/10 px-4 py-4 space-y-2">
          {['Features', 'How it works', 'Pricing'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, '-')}`}
              onClick={() => setMenuOpen(false)}
              className="block py-2.5 text-sm text-gray-300 hover:text-white transition-colors"
            >
              {item}
            </a>
          ))}
          <Link to="/login" className="block py-2.5 text-sm text-gray-300 hover:text-white">Sign in</Link>
        </div>
      )}
    </header>
  );
};

/* ─── Hero ─── */
const Hero = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
    {/* Animated gradient orbs */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-indigo-600/20 blur-[120px] animate-pulse" />
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-cyan-600/10 blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />
      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgb(255 255 255 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      />
    </div>

    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/10 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-8 shadow-lg shadow-indigo-500/10">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
        Smart personal finance — now simple
      </div>

      {/* Headline */}
      <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-800 text-white leading-tight mb-6">
        Take control of{' '}
        <span className="relative inline-block">
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
            your finances
          </span>
          {/* underline accent */}
          <svg className="absolute -bottom-2 left-0 w-full" height="6" viewBox="0 0 300 6" fill="none">
            <path d="M0 3 Q75 0 150 3 Q225 6 300 3" stroke="url(#ug)" strokeWidth="2.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="ug" x1="0" x2="300" y1="0" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#818cf8"/>
                <stop offset="0.5" stopColor="#c084fc"/>
                <stop offset="1" stopColor="#22d3ee"/>
              </linearGradient>
            </defs>
          </svg>
        </span>
      </h1>

      <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
        BudgetFlow tracks your income, expenses, and budgets in one beautiful dashboard.
        Visualise where your money goes and build habits that last.
      </p>

      {/* CTA row */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
        <Link
          to="/register"
          className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-base shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2"
        >
          Start for free
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
        <Link
          to="/login"
          className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-white/10 bg-white/5 text-white font-semibold text-base hover:bg-white/10 hover:border-white/20 transition-all duration-200 text-center"
        >
          Sign in to dashboard
        </Link>
      </div>

      {/* Hero dashboard preview card */}
      <div className="relative mx-auto max-w-4xl">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/5 to-gray-950 rounded-3xl pointer-events-none z-10" />
        <div className="rounded-3xl border border-white/10 bg-gray-900/80 backdrop-blur-xl p-6 shadow-2xl shadow-indigo-500/10">
          {/* Mock top bar */}
          <div className="flex items-center gap-2 mb-5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            <div className="flex-1 mx-4 h-6 rounded-md bg-white/5 flex items-center px-3">
              <span className="text-gray-600 text-xs">budgetflow.app/dashboard</span>
            </div>
          </div>

          {/* Mock stat cards row */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'Balance', value: '₹1,24,500', color: 'from-indigo-500/20 to-indigo-600/10', accent: 'text-indigo-400', icon: '💰' },
              { label: 'Income', value: '₹45,000', color: 'from-emerald-500/20 to-emerald-600/10', accent: 'text-emerald-400', icon: '📈' },
              { label: 'Expenses', value: '₹18,320', color: 'from-rose-500/20 to-rose-600/10', accent: 'text-rose-400', icon: '📉' },
            ].map(({ label, value, color, accent, icon }) => (
              <div key={label} className={`rounded-2xl bg-gradient-to-br ${color} border border-white/5 p-4`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-500">{label}</span>
                  <span>{icon}</span>
                </div>
                <p className={`text-xl font-heading font-700 ${accent}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Mock chart bar */}
          <div className="rounded-xl bg-white/5 border border-white/5 p-4">
            <p className="text-xs text-gray-500 mb-3">Monthly Trend</p>
            <div className="flex items-end gap-2 h-16">
              {[35, 55, 40, 70, 60, 80, 50, 90, 65, 75, 85, 95].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t-sm bg-gradient-to-t from-indigo-600/60 to-indigo-400/80"
                    style={{ height: `${h}%`, transition: `height 0.5s ease ${i * 0.05}s` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ─── Stats ─── */
const stats = [
  { value: 12000, suffix: '+', label: 'Active users' },
  { value: 98, suffix: '%', label: 'Uptime SLA' },
  { value: 50, suffix: 'M+', label: 'Transactions tracked' },
  { value: 4.9, suffix: '★', label: 'Average rating', decimal: true },
];

const Stats = () => {
  const [ref, inView] = useInView(0.3);
  return (
    <section ref={ref} className="py-20 border-y border-white/5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(({ value, suffix, label, decimal }) => {
            const count = useCounter(decimal ? 0 : value, 1800, inView);
            return (
              <div key={label} className="group">
                <p className="font-heading text-4xl lg:text-5xl font-800 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-1">
                  {decimal ? (inView ? '4.9' : '0.0') : count.toLocaleString('en-IN')}{suffix}
                </p>
                <p className="text-sm text-gray-500">{label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ─── Features ─── */
const features = [
  {
    icon: '📊',
    title: 'Smart Analytics',
    description: 'Get deep insights into your spending patterns with beautiful charts and graphs. See exactly where every rupee goes.',
    gradient: 'from-indigo-500/20 to-indigo-600/5',
    border: 'border-indigo-500/20 hover:border-indigo-500/40',
    glow: 'hover:shadow-indigo-500/10',
  },
  {
    icon: '🎯',
    title: 'Budget Goals',
    description: 'Set monthly budgets per category. Get real-time alerts when you\'re approaching your limit before it\'s too late.',
    gradient: 'from-purple-500/20 to-purple-600/5',
    border: 'border-purple-500/20 hover:border-purple-500/40',
    glow: 'hover:shadow-purple-500/10',
  },
  {
    icon: '⚡',
    title: 'Instant Tracking',
    description: 'Log income and expenses in seconds. Categorise transactions automatically and keep your records always up-to-date.',
    gradient: 'from-cyan-500/20 to-cyan-600/5',
    border: 'border-cyan-500/20 hover:border-cyan-500/40',
    glow: 'hover:shadow-cyan-500/10',
  },
  {
    icon: '🔒',
    title: 'Bank-level Security',
    description: 'Your data is encrypted end-to-end. We take your privacy seriously — no third-party data sharing, ever.',
    gradient: 'from-emerald-500/20 to-emerald-600/5',
    border: 'border-emerald-500/20 hover:border-emerald-500/40',
    glow: 'hover:shadow-emerald-500/10',
  },
  {
    icon: '📅',
    title: 'Monthly Reports',
    description: 'Get auto-generated monthly summaries. Understand your finances at a glance with our clear, visual reports.',
    gradient: 'from-amber-500/20 to-amber-600/5',
    border: 'border-amber-500/20 hover:border-amber-500/40',
    glow: 'hover:shadow-amber-500/10',
  },
  {
    icon: '📱',
    title: 'Works Everywhere',
    description: 'Fully responsive on desktop, tablet, and mobile. Your finances are always at your fingertips, wherever you are.',
    gradient: 'from-rose-500/20 to-rose-600/5',
    border: 'border-rose-500/20 hover:border-rose-500/40',
    glow: 'hover:shadow-rose-500/10',
  },
];

const Features = () => (
  <section id="features" className="py-28">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section header */}
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Features
        </span>
        <h2 className="font-heading text-4xl lg:text-5xl font-700 text-white mb-4">
          Everything you need to{' '}
          <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
            thrive financially
          </span>
        </h2>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Powerful tools designed to give you total visibility and control over your money.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map(({ icon, title, description, gradient, border, glow }) => (
          <div
            key={title}
            className={`group relative rounded-2xl bg-gradient-to-br ${gradient} border ${border} p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${glow} cursor-default`}
          >
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
            <h3 className="font-heading text-lg font-600 text-white mb-2">{title}</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── How it works ─── */
const steps = [
  { number: '01', title: 'Create your free account', description: 'Sign up in under 60 seconds. No credit card required. Just your name and email.' },
  { number: '02', title: 'Log your transactions', description: 'Add income and expenses manually with just a few taps. Categorise them for better insights.' },
  { number: '03', title: 'Set a monthly budget', description: 'Define spending limits per month and get notified when you\'re close to the edge.' },
  { number: '04', title: 'Watch your money grow', description: 'Track your savings rate, analyse trends, and make smarter decisions month after month.' },
];

const HowItWorks = () => (
  <section id="how-it-works" className="py-28 bg-gray-900/50">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-semibold uppercase tracking-widest mb-4">
          How it works
        </span>
        <h2 className="font-heading text-4xl lg:text-5xl font-700 text-white mb-4">
          Up and running in{' '}
          <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            minutes
          </span>
        </h2>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          No steep learning curve. No complex setup. Just open the app and start tracking.
        </p>
      </div>

      <div className="relative">
        {/* Connecting line */}
        <div className="hidden md:block absolute top-10 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {steps.map(({ number, title, description }) => (
            <div key={number} className="relative text-center group">
              {/* Step number bubble */}
              <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-purple-600/20 border border-indigo-500/30 flex items-center justify-center group-hover:border-indigo-500/60 group-hover:shadow-lg group-hover:shadow-indigo-500/20 transition-all duration-300">
                <span className="font-heading text-2xl font-700 bg-gradient-to-br from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                  {number}
                </span>
              </div>
              <h3 className="font-heading text-base font-600 text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

/* ─── Testimonials ─── */
const testimonials = [
  {
    avatar: '👩‍💼',
    name: 'Priya Sharma',
    role: 'Freelance Designer',
    quote: 'BudgetFlow completely changed how I manage my variable income. The charts make it so easy to spot where I\'m overspending.',
  },
  {
    avatar: '👨‍💻',
    name: 'Rahul Verma',
    role: 'Software Engineer',
    quote: 'I\'ve tried every finance app out there. BudgetFlow is the only one that\'s both powerful AND actually looks good.',
  },
  {
    avatar: '👩‍🎓',
    name: 'Ananya Iyer',
    role: 'Graduate Student',
    quote: 'On a student budget, every rupee matters. The budget alerts have literally saved me from going over multiple times.',
  },
];

const Testimonials = () => (
  <section className="py-28">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Testimonials
        </span>
        <h2 className="font-heading text-4xl lg:text-5xl font-700 text-white mb-4">
          Loved by thousands of{' '}
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            smart savers
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map(({ avatar, name, role, quote }) => (
          <div
            key={name}
            className="group rounded-2xl bg-gradient-to-br from-gray-800/60 to-gray-900/40 border border-white/8 p-6 hover:border-white/15 hover:-translate-y-1 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5"
          >
            {/* Quote marks */}
            <span className="text-4xl text-indigo-500/30 font-heading font-800 leading-none">"</span>
            <p className="text-gray-300 text-sm leading-relaxed mb-5 -mt-2">{quote}</p>
            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-xl">
                {avatar}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{name}</p>
                <p className="text-xs text-gray-500">{role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Pricing ─── */
const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    description: 'Perfect to get started',
    features: ['Up to 100 transactions/month', 'Basic charts & analytics', 'Monthly budget', 'Mobile friendly'],
    cta: 'Start for free',
    href: '/register',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '₹299',
    period: 'per month',
    description: 'For serious money managers',
    features: ['Unlimited transactions', 'Advanced charts & insights', 'Unlimited budgets', 'Export to CSV / PDF', 'Priority support', 'Early access to new features'],
    cta: 'Get Pro',
    href: '/register',
    highlight: true,
    badge: 'Most popular',
  },
];

const Pricing = () => (
  <section id="pricing" className="py-28 bg-gray-900/50">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Pricing
        </span>
        <h2 className="font-heading text-4xl lg:text-5xl font-700 text-white mb-4">
          Simple,{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            transparent pricing
          </span>
        </h2>
        <p className="text-gray-400 text-lg max-w-md mx-auto">Start free. Upgrade when you need more power.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {plans.map(({ name, price, period, description, features, cta, href, highlight, badge }) => (
          <div
            key={name}
            className={`relative rounded-2xl border p-8 transition-all duration-300 ${
              highlight
                ? 'bg-gradient-to-br from-indigo-500/20 to-purple-600/10 border-indigo-500/50 shadow-2xl shadow-indigo-500/20 scale-105'
                : 'bg-gray-900/60 border-white/10 hover:border-white/20'
            }`}
          >
            {badge && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-semibold shadow-lg shadow-indigo-500/40">
                {badge}
              </div>
            )}
            <h3 className="font-heading text-xl font-700 text-white mb-1">{name}</h3>
            <p className="text-sm text-gray-500 mb-4">{description}</p>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="font-heading text-4xl font-800 text-white">{price}</span>
              <span className="text-gray-500 text-sm">/{period}</span>
            </div>
            <ul className="space-y-3 mb-8">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-gray-300">
                  <svg className="w-4 h-4 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to={href}
              className={`block w-full text-center py-3.5 rounded-xl font-semibold transition-all duration-200 ${
                highlight
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-400 hover:to-purple-500 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5'
                  : 'bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-white/20'
              }`}
            >
              {cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── CTA Banner ─── */
const CTABanner = () => (
  <section className="py-28">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-3xl overflow-hidden border border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-cyan-500/10 p-12 text-center shadow-2xl shadow-indigo-500/10">
        {/* background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-indigo-500/20 blur-3xl" />
        </div>
        <div className="relative">
          <h2 className="font-heading text-4xl lg:text-5xl font-800 text-white mb-4">
            Start your financial journey{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">today</span>
          </h2>
          <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
            Join thousands of people who already track smarter with BudgetFlow. Setup takes less than 60 seconds.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold text-base shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 active:translate-y-0 transition-all duration-200"
          >
            Create free account
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <p className="text-xs text-gray-600 mt-4">No credit card required · Cancel anytime</p>
        </div>
      </div>
    </div>
  </section>
);

/* ─── Footer ─── */
const Footer = () => (
  <footer className="border-t border-white/5 py-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">B</span>
          </div>
          <span className="text-white font-heading font-700 text-base tracking-tight">
            Budget<span className="text-indigo-400">Flow</span>
          </span>
        </div>

        <div className="flex items-center gap-8 text-sm text-gray-500">
          {['Privacy', 'Terms', 'Contact'].map((item) => (
            <a key={item} href="#" className="hover:text-gray-300 transition-colors">{item}</a>
          ))}
        </div>

        <p className="text-sm text-gray-600">
          © {new Date().getFullYear()} BudgetFlow. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

/* ─── Page ─── */
const LandingPage = () => (
  <div className="min-h-screen bg-gray-950 text-white">
    <LandingNav />
    <Hero />
    <Stats />
    <Features />
    <HowItWorks />
    <Testimonials />
    <Pricing />
    <CTABanner />
    <Footer />
  </div>
);

export default LandingPage;
