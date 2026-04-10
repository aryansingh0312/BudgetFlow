import useInsights from '../hooks/useInsights';

// ── Colours & styles per insight type ──────────────────────────────────────────
const TYPE_STYLES = {
  warning: {
    card:    'border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-600/5',
    badge:   'bg-amber-500/20 text-amber-400 border-amber-500/30',
    iconBg:  'bg-amber-500/20',
    dot:     'bg-amber-400',
  },
  success: {
    card:    'border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5',
    badge:   'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    iconBg:  'bg-emerald-500/20',
    dot:     'bg-emerald-400',
  },
  tip: {
    card:    'border-indigo-500/30 bg-gradient-to-br from-indigo-500/10 to-indigo-600/5',
    badge:   'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    iconBg:  'bg-indigo-500/20',
    dot:     'bg-indigo-400',
  },
  info: {
    card:    'border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-cyan-600/5',
    badge:   'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    iconBg:  'bg-cyan-500/20',
    dot:     'bg-cyan-400',
  },
};

const TYPE_LABELS = {
  warning: 'Alert',
  success: 'Great job',
  tip:     'Tip',
  info:    'Insight',
};

// ── Single insight card ────────────────────────────────────────────────────────
const InsightItem = ({ insight, index }) => {
  const styles = TYPE_STYLES[insight.type] || TYPE_STYLES.info;
  const label  = TYPE_LABELS[insight.type]  || 'Insight';

  return (
    <div
      className={`group relative rounded-xl border ${styles.card} p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`shrink-0 w-11 h-11 rounded-xl ${styles.iconBg} flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300`}>
          {insight.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h4 className="text-sm font-semibold text-white">{insight.title}</h4>
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles.badge}`}>
              {label}
            </span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">{insight.message}</p>
        </div>
      </div>
    </div>
  );
};

// ── Skeleton loader ────────────────────────────────────────────────────────────
const InsightSkeleton = () => (
  <div className="space-y-3">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="rounded-xl border border-white/5 bg-white/3 p-5 animate-pulse">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-white/10 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <div className="h-3.5 bg-white/10 rounded w-32" />
              <div className="h-3 bg-white/5 rounded w-12" />
            </div>
            <div className="h-3 bg-white/5 rounded w-full" />
            <div className="h-3 bg-white/5 rounded w-3/4" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// ── Main component ─────────────────────────────────────────────────────────────
const AIInsightsCard = () => {
  const { insights, period, generatedAt, source, loading, error, generateInsights } = useInsights();

  const hasInsights = insights && insights.length > 0;

  const formattedTime = generatedAt
    ? new Date(generatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <section className="rounded-2xl bg-gray-900 border border-white/10 p-6 hover:border-white/20 transition-all">
      {/* ── Header ── */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500/30 to-purple-600/20 flex items-center justify-center text-xl border border-indigo-500/20">
            🤖
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">AI Insights</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {period
                ? `Analysing ${period.previousMonth} → ${period.currentMonth}`
                : 'Powered by Google Gemini'}
            </p>
          </div>
          {source && (
            <span className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full border ${
              source.startsWith('ai')
                ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30'
                : 'bg-gray-500/20 text-gray-400 border-gray-500/30'
            }`}>
              {source.startsWith('ai') ? '✨ AI' : '📐 Smart rules'}
            </span>
          )}
        </div>

        {/* Generate / Regenerate button */}
        <button
          onClick={generateInsights}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-400 text-sm font-medium hover:from-indigo-500/30 hover:to-purple-500/30 hover:border-indigo-500/50 hover:text-indigo-300 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              Analysing…
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {hasInsights ? 'Regenerate' : 'Generate Insights'}
            </>
          )}
        </button>
      </div>

      {/* ── Body ── */}
      {loading ? (
        <InsightSkeleton />
      ) : error ? (
        /* Error state */
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 flex items-start gap-3">
          <span className="text-xl shrink-0">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-rose-400 mb-1">Failed to generate insights</p>
            <p className="text-xs text-gray-400">{error}</p>
            <button
              onClick={generateInsights}
              className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      ) : !hasInsights ? (
        /* Empty / prompt state */
        <div className="text-center py-10">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-linear-to-br from-indigo-500/20 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center text-3xl mb-4">
            ✨
          </div>
          <p className="text-white font-semibold mb-1">Get personalised insights</p>
          <p className="text-sm text-gray-500 max-w-xs mx-auto mb-5">
            Click "Generate Insights" and our AI will analyse your spending patterns and suggest ways to save money.
          </p>
          <button
            onClick={generateInsights}
            className="px-6 py-2.5 rounded-xl bg-linear-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all duration-200"
          >
            Generate Insights
          </button>
        </div>
      ) : (
        /* Insights grid */
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {insights.map((insight, i) => (
              <InsightItem key={i} insight={insight} index={i} />
            ))}
          </div>

          {/* Footer */}
          {formattedTime && (
            <p className="mt-4 text-xs text-gray-600 text-right">
              Generated at {formattedTime} ·{' '}
              {source?.startsWith('ai') ? `Powered by Gemini (${source.split(':')[1]})` : 'Smart rule-based analysis'}
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default AIInsightsCard;
