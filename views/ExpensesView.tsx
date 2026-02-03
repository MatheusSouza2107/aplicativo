
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  ShoppingBag, 
  DollarSign, 
  Calendar as CalendarIcon, 
  FileText,
  TrendingDown,
  ArrowDownLeft,
  Package,
  X,
  PlusCircle
} from 'lucide-react';
import { User, Transaction, TransactionCategory, PaymentMethod } from '../types';

interface ExpensesViewProps {
  user: User;
  onBack: () => void;
  onAddTransaction: (t: Transaction) => void;
}

const ExpensesView: React.FC<ExpensesViewProps> = ({ user, onBack, onAddTransaction }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form State
  const [item, setItem] = useState('');
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<TransactionCategory>('purchase');
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [notes, setNotes] = useState('');

  const expenseHistory = useMemo(() => {
    return user.transactions
      .filter(t => t.type === 'expense')
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [user.transactions]);

  const totalSpent = useMemo(() => {
    return expenseHistory.reduce((sum, t) => sum + t.amount, 0);
  }, [expenseHistory]);

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || price <= 0) return;

    const totalAmount = price * quantity;
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      description: `${item} (x${quantity})`,
      amount: totalAmount,
      type: 'expense',
      method,
      category,
      date: new Date(date).toISOString(),
      quantity,
      notes
    };

    onAddTransaction(newTransaction);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setItem('');
    setPrice(0);
    setQuantity(1);
    setDate(new Date().toISOString().split('T')[0]);
    setCategory('purchase');
    setMethod('pix');
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Gastos e Compras</h1>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-red-500/10"
          >
            <PlusCircle className="w-5 h-5" /> <span className="hidden sm:inline">Novo Registro</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Summary Card */}
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-8 opacity-5">
              <TrendingDown className="w-32 h-32 text-red-500" />
           </div>
           <div className="relative z-10">
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total de Saídas Acumuladas</p>
              <h2 className="text-4xl font-black text-white">R$ {totalSpent.toFixed(2)}</h2>
              <div className="flex items-center gap-4 mt-4">
                 <div className="flex items-center gap-1 text-xs font-bold text-red-400 bg-red-400/10 px-2 py-1 rounded-md">
                    <ArrowDownLeft className="w-3 h-3" /> Redução de Lucro
                 </div>
              </div>
           </div>
        </div>

        {/* List */}
        <div className="space-y-4">
           <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
             <Package className="w-4 h-4" /> Histórico de Compras e Gastos
           </h3>
           
           {expenseHistory.length === 0 ? (
             <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-16 text-center">
                <ShoppingBag className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Nenhum gasto registrado ainda.</p>
             </div>
           ) : (
             <div className="grid grid-cols-1 gap-3">
               {expenseHistory.map(t => (
                 <div key={t.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between group hover:border-red-500/30 transition-all">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center text-red-500 border border-slate-800">
                          {t.category === 'purchase' ? <ShoppingBag className="w-6 h-6" /> : <DollarSign className="w-6 h-6" />}
                       </div>
                       <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-white">{t.description.split(' (x')[0]}</h4>
                            <span className="text-[10px] bg-slate-950 text-slate-500 px-2 py-0.5 rounded-full font-bold uppercase">
                              {t.category === 'purchase' ? 'Produto' : 'Despesa'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                             <CalendarIcon className="w-3 h-3" /> {new Date(t.date).toLocaleDateString()}
                             {t.notes && <span>• <span className="italic">"{t.notes}"</span></span>}
                          </p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="font-black text-red-500">- R$ {t.amount.toFixed(2)}</p>
                       {t.quantity && t.quantity > 1 && (
                         <p className="text-[10px] text-slate-600 font-bold uppercase">R$ {(t.amount / t.quantity).toFixed(2)} un.</p>
                       )}
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      </main>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-red-500/5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-red-500" /> Registrar Gasto / Compra
              </h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveExpense} className="p-6 space-y-6 overflow-y-auto">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-sm text-slate-400">O que você comprou / pagou?</label>
                    <div className="relative">
                       <FileText className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                       <input 
                        type="text" 
                        value={item}
                        onChange={(e) => setItem(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3.5 text-white focus:ring-2 focus:ring-red-500/20"
                        placeholder="Ex: Gilete, Tinta, Aluguel..."
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm text-slate-400">Valor Unitário (R$)</label>
                    <div className="relative">
                       <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                       <input 
                        type="number" 
                        value={price || ''}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3.5 text-white"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm text-slate-400">Quantidade</label>
                    <div className="relative">
                       <Package className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                       <input 
                        type="number" 
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-10 py-3.5 text-white"
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm text-slate-400">Data da Transação</label>
                    <input 
                      type="date" 
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm text-slate-400">Categoria</label>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-white"
                    >
                      <option value="purchase">Compra de Insumo</option>
                      <option value="expense">Gasto Operacional</option>
                      <option value="other">Outro</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm text-slate-400">Forma de Pagamento</label>
                  <div className="flex gap-2">
                    {(['pix', 'money', 'card'] as PaymentMethod[]).map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m)}
                        className={`flex-1 py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all ${method === m ? 'bg-red-500 border-red-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm text-slate-400">Observações Extras</label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white h-24 resize-none"
                    placeholder="Ex: Comprado na loja X, vencimento dia Y..."
                  ></textarea>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                 <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total do Lançamento</p>
                    <p className="text-2xl font-black text-white">R$ {(price * quantity).toFixed(2)}</p>
                 </div>
                 <div className="text-red-500 bg-red-500/10 p-2 rounded-lg">
                    <TrendingDown className="w-6 h-6" />
                 </div>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-red-500/20 transition-all active:scale-95"
                >
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesView;
