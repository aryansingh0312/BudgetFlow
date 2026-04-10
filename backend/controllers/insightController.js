const Groq = require('groq-sdk');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// Groq models to try in order (fast & capable)
const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama3-70b-8192', 'mixtral-8x7b-32768'];

// ─────────────────────────────────────────────────────────────────────────────
// Rule-based fallback: generates insights purely from the aggregated numbers
// Used when all AI models are rate-limited or unavailable
// ─────────────────────────────────────────────────────────────────────────────
const ruleBasedInsights = (curr, prev, currentMonthName) => {
  const insights = [];
  const fmt = (n) => `₹${Math.abs(n).toLocaleString('en-IN')}`;

  // 1. Savings rate / overspending
  const savings = curr.income - curr.expenses;
  if (curr.income === 0) {
    insights.push({ type: 'info', icon: '📊', title: 'No income logged', message: `No income recorded for ${currentMonthName}. Log your income to get a complete picture.` });
  } else if (savings < 0) {
    insights.push({ type: 'warning', icon: '⚠️', title: 'Overspending this month', message: `You've spent ${fmt(Math.abs(savings))} more than you earned in ${currentMonthName}. Consider cutting back.` });
  } else {
    const rate = Math.round((savings / curr.income) * 100);
    const type = rate >= 20 ? 'success' : 'info';
    insights.push({ type, icon: rate >= 20 ? '🎉' : '💰', title: 'Monthly savings rate', message: `You saved ${fmt(savings)} (${rate}%) of your income in ${currentMonthName}. ${rate >= 20 ? 'Great work!' : 'Try to aim for 20%.'}` });
  }

  // 2. Top spending category
  const topCat = Object.entries(curr.byCategory).sort((a, b) => b[1] - a[1])[0];
  if (topCat) {
    const pct = curr.expenses > 0 ? Math.round((topCat[1] / curr.expenses) * 100) : 0;
    insights.push({ type: 'info', icon: '🏷️', title: `Top spend: ${topCat[0]}`, message: `${topCat[0]} is your biggest expense at ${fmt(topCat[1])} (${pct}% of total spending) this month.` });
  }

  // 3. Month-over-month expense change
  if (prev.expenses > 0) {
    const diff = curr.expenses - prev.expenses;
    const pct = Math.round((Math.abs(diff) / prev.expenses) * 100);
    if (diff > 0) {
      insights.push({ type: 'warning', icon: '📈', title: 'Expenses increased', message: `Your spending rose by ${fmt(diff)} (${pct}%) compared to last month. Review where the increase came from.` });
    } else if (diff < 0) {
      insights.push({ type: 'success', icon: '📉', title: 'Expenses decreased', message: `Great! You spent ${fmt(Math.abs(diff))} (${pct}%) less than last month. Keep it up!` });
    } else {
      insights.push({ type: 'info', icon: '↔️', title: 'Spending unchanged', message: `Your total expenses are the same as last month at ${fmt(curr.expenses)}.` });
    }
  }

  // 4. Actionable tip based on top category
  const tipMap = {
    Food:          { icon: '🍽️', tip: 'Try meal prepping at home to reduce food expenses by up to 40%.' },
    Transport:     { icon: '🚌', tip: 'Consider public transport or carpooling to lower your travel costs.' },
    Entertainment: { icon: '🎬', tip: 'Look for free or discounted entertainment options to cut this category.' },
    Shopping:      { icon: '🛍️', tip: 'Wait 24 hours before non-essential purchases to avoid impulse buying.' },
    Health:        { icon: '🏥', tip: 'Check if your employer offers health benefits that could offset medical costs.' },
    Utilities:     { icon: '💡', tip: 'Switching off idle appliances can noticeably reduce your utility bills.' },
  };
  const tip = topCat && tipMap[topCat[0]];
  if (tip) {
    insights.push({ type: 'tip', icon: tip.icon, title: `Save on ${topCat[0]}`, message: tip.tip });
  } else {
    insights.push({ type: 'tip', icon: '💡', title: 'Build an emergency fund', message: 'Aim to save 3–6 months of expenses as an emergency buffer for financial security.' });
  }

  return insights.slice(0, 4);
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Generate AI-powered financial insights for the logged-in user
// @route   POST /api/insights
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getInsights = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // ── 1. Gather last 60 days of transactions ───────────────────────────────
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const transactions = await Transaction.find({
      userId: userObjectId,
      date: { $gte: sixtyDaysAgo },
    }).sort({ date: -1 });

    if (!transactions || transactions.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          insights: [{ type: 'info', icon: '📊', title: 'Not enough data', message: 'Add at least a few transactions to get personalised AI insights.' }],
          generatedAt: new Date().toISOString(),
          source: 'none',
        },
      });
    }

    // ── 2. Aggregate data ────────────────────────────────────────────────────
    const now = new Date();
    const cm = now.getMonth(), cy = now.getFullYear();
    const pm = cm === 0 ? 11 : cm - 1;
    const py = cm === 0 ? cy - 1 : cy;

    const summarize = (txList) => {
      const income   = txList.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expenses = txList.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const byCategory = {};
      txList.filter(t => t.type === 'expense').forEach(t => {
        byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
      });
      const topCats = Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([k, v]) => `${k}:₹${Math.round(v)}`).join(', ');
      return { income: Math.round(income), expenses: Math.round(expenses), byCategory, topCats };
    };

    const curr = summarize(transactions.filter(t => { const d = new Date(t.date); return d.getMonth() === cm && d.getFullYear() === cy; }));
    const prev = summarize(transactions.filter(t => { const d = new Date(t.date); return d.getMonth() === pm && d.getFullYear() === py; }));

    const currentMonthName = now.toLocaleString('default', { month: 'long' });
    const prevMonthName    = new Date(py, pm).toLocaleString('default', { month: 'long' });

    // ── 3. Build compact prompt ──────────────────────────────────────────────
    const prompt = `You are a concise financial advisor. Return ONLY a valid JSON array of exactly 4 insights. No markdown, no extra text, no explanation.
Each insight must follow this exact shape:
{"type":"tip|warning|success|info","icon":"single emoji","title":"max 5 words","message":"one sentence, max 20 words, include ₹ amounts where relevant"}

User data:
${currentMonthName}: income=₹${curr.income}, expenses=₹${curr.expenses}, net=₹${curr.income - curr.expenses}, top categories: ${curr.topCats || 'none'}
${prevMonthName}: income=₹${prev.income}, expenses=₹${prev.expenses}, top categories: ${prev.topCats || 'none'}`;

    // ── 4. Try Groq models — fall back to rule-based on any failure ──────────
    const apiKey = process.env.GROQ_API_KEY;
    let insights = null;
    let source = 'rule-based';

    if (apiKey) {
      const groq = new Groq({ apiKey });
      for (const model of GROQ_MODELS) {
        try {
          const completion = await groq.chat.completions.create({
            model,
            messages: [
              { role: 'system', content: 'You are a financial advisor. Always respond with raw JSON only — no markdown, no explanation.' },
              { role: 'user', content: prompt },
            ],
            temperature: 0.4,
            max_tokens: 512,
          });

          const rawText = completion.choices[0]?.message?.content?.trim() || '';
          // Strip any accidental markdown fences
          const cleaned = rawText.replace(/^```(?:json)?|```$/gim, '').trim();
          const parsed = JSON.parse(cleaned);
          if (!Array.isArray(parsed)) throw new Error('Response is not a JSON array');

          insights = parsed.slice(0, 4).map(item => ({
            type:    ['tip', 'warning', 'success', 'info'].includes(item.type) ? item.type : 'info',
            icon:    item.icon    || '💡',
            title:   String(item.title   || 'Insight').slice(0, 60),
            message: String(item.message || '').slice(0, 200),
          }));
          source = `ai:${model}`;
          console.log(`✅ AI insights generated via Groq model: ${model}`);
          break;
        } catch (err) {
          console.warn(`⚠️  Groq model ${model} failed: ${err.status ?? err.message?.slice(0, 80)}`);
        }
      }
    }

    // Fall back to rule-based if AI failed or no key
    if (!insights) {
      insights = ruleBasedInsights(curr, prev, currentMonthName);
      source = 'rule-based';
      console.log('ℹ️  Using rule-based insights (Groq AI unavailable)');
    }

    return res.status(200).json({
      success: true,
      data: {
        insights,
        period: { currentMonth: currentMonthName, previousMonth: prevMonthName },
        generatedAt: new Date().toISOString(),
        source, // 'ai:model-name' | 'rule-based'
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getInsights };
