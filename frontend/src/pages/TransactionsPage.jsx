import { useEffect, useState } from 'react';
import useTransactions from '../hooks/useTransactions';

const CATEGORIES = ['Food','Transport','Entertainment','Shopping','Health','Utilities','Rent','Education','Travel','Salary','Freelance','Investment','Gift','Other'];

const emptyForm = { amount: '', type: 'expense', category: 'Other', date: new Date().toISOString().slice(0, 10), note: '' };

const TransactionsPage = () => {
  const { transactions, loading, error, fetchTransactions, addTransaction, editTransaction, removeTransaction } = useTransactions();

  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState(emptyForm);
  const [editId, setEditId]       = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [filter, setFilter]       = useState({ type: '', category: '' });

  useEffect(() => {
    fetchTransactions({ ...filter, sort: 'desc' });
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => { setForm(emptyForm); setEditId(null); setFormError(''); setShowForm(true); };
  const openEdit = (t) => { setForm({ amount: t.amount, type: t.type, category: t.category, date: t.date.slice(0,10), note: t.note }); setEditId(t._id); setFormError(''); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditId(null); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.amount || Number(form.amount) <= 0) { setFormError('Please enter a valid amount.'); return; }
    setSubmitting(true);
    try {
      if (editId) await editTransaction(editId, form);
      else await addTransaction(form);
      closeForm();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await removeTransaction(id);
  };

  return (
    <main className="flex-1 overflow-auto">
      <div className="h-full px-4 sm:px-6 lg:px-8 py-8 max-w-7xl mx-auto w-full">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Transactions</h1>
            <p className="text-gray-400 mt-2">Manage all your income and expenses</p>
          </div>
          <button onClick={openAdd} className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all flex items-center gap-2 whitespace-nowrap shadow-lg hover:shadow-indigo-500/20">
            <span className="text-lg leading-none">+</span> Add Transaction
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <select name="type" value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })}
            className="px-3 py-2 rounded-xl bg-gray-900 border border-white/10 text-gray-300 text-sm focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors">
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select name="category" value={filter.category} onChange={(e) => setFilter({ ...filter, category: e.target.value })}
            className="px-3 py-2 rounded-xl bg-gray-900 border border-white/10 text-gray-300 text-sm focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {(filter.type || filter.category) && (
            <button onClick={() => setFilter({ type: '', category: '' })} className="px-3 py-2 rounded-xl bg-gray-900 border border-white/10 text-gray-400 text-sm hover:text-white hover:border-white/20 transition-colors">
              Clear ✕
            </button>
          )}
        </div>

        {/* Error */}
        {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

        {/* Transactions Table */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="space-y-3">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-gray-500 text-sm">Loading transactions...</p>
              </div>
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">🧾</p>
              <p className="text-gray-400 mb-2">No transactions found</p>
              <p className="text-gray-500 text-sm">Create your first transaction to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-gray-400 text-left bg-gray-800/50">
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">Note</th>
                    <th className="px-5 py-4 font-medium">Type</th>
                    <th className="px-5 py-4 font-medium text-right">Amount</th>
                    <th className="px-5 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4 text-gray-400">{new Date(t.date).toLocaleDateString('en-IN')}</td>
                      <td className="px-5 py-4 text-white font-medium">{t.category}</td>
                      <td className="px-5 py-4 text-gray-400 max-w-[200px] truncate">{t.note || '—'}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold inline-block ${t.type === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                          {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                        </span>
                      </td>
                      <td className={`px-5 py-4 font-semibold text-right ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {t.type === 'income' ? '+' : '-'}₹{t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openEdit(t)} 
                            className="px-2.5 py-1 rounded-lg text-xs border border-white/10 text-gray-400 hover:text-indigo-400 hover:border-indigo-500/30 transition-all"
                          >
                            Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(t._id)} 
                            className="px-2.5 py-1 rounded-lg text-xs border border-white/10 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-all"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4 py-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-7 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95">
            <h2 className="text-xl font-bold text-white mb-5">{editId ? 'Edit Transaction' : 'New Transaction'}</h2>

            {formError && <div className="mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-lg">{formError}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5 font-medium">Type</label>
                  <select name="type" value={form.type} onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors">
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5 font-medium">Amount (₹)</label>
                  <input type="number" name="amount" value={form.amount} onChange={handleChange} min="0.01" step="0.01" placeholder="0.00"
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5 font-medium">Category</label>
                  <select name="category" value={form.category} onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5 font-medium">Date</label>
                  <input type="date" name="date" value={form.date} onChange={handleChange}
                    className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1.5 font-medium">Note (optional)</label>
                <input type="text" name="note" value={form.note} onChange={handleChange} placeholder="e.g. Grocery shopping"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-800 border border-white/10 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-indigo-500 hover:border-white/20 transition-colors" />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={closeForm} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-300 text-sm hover:bg-white/5 hover:border-white/20 transition-all font-medium">Cancel</button>
                <button type="submit" disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {submitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Saving…
                    </>
                  ) : (editId ? 'Update' : 'Add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default TransactionsPage;
