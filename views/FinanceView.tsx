
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Minus, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  History, 
  X,
  Wallet,
  CreditCard,
  Smartphone,
  BarChart3,
  Calendar as CalendarIcon,
  Users,
  Menu,
  Eye,
  EyeOff
} from 'lucide-react';
import { User, Transaction, TransactionCategory, PaymentMethod } from '../types';

interface FinanceViewProps {
  user: User;
  onAddTransaction: (t: Transaction) => void;
  onNavigate: (tab: 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more') => void;
}

const FinanceView: React.FC<FinanceViewProps> = ({ user, onAddTransaction, onNavigate }) => {
  const [filterPeriod, setFilterPeriod] = useState<'day' | 'week' | 'month'>('day');
  const [showModal, setShowModal] = useState<'income' | 'expense' | null>(null);
  const [showValues, setShowValues] = useState(() => {
    const saved = localStorage.getItem('barber_show_values');
    return saved === null ? true : saved === 'true';
  });

  // Persist preference
  useEffect(() => {
    localStorage.setItem('barber_show_values', String(showValues));
  }, [showValues]);

  const formatValue = (val: number) => {
    if (!showValues) return "R$ ••••";
    return `R$ ${val.toFixed(2)}`;
  };

  // Form State
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [category, setCategory] = useState<TransactionCategory>('other');

  const today = new Date().toISOString().split('T')[0];
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const startOfMonth = new Date().toISOString().slice(0, 7);

  const filteredTransactions = useMemo(() => {
    return user.transactions.filter(t => {
      if (filterPeriod === 'day') return t.date.startsWith(today);
      if (filterPeriod === 'month') return t.date.startsWith(startOfMonth);
      if (filterPeriod === 'week') {
         const tDate = new Date(t.date);
         return tDate >= startOfWeek;
      }
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [user.transactions, filterPeriod, today, startOfMonth, startOfWeek]);

  const stats = useMemo(() => {
    const incomes = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { incomes, expenses, balance: incomes - expenses };
  }, [filteredTransactions]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || amount <= 0) return;

    const newT: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      description: desc,
      amount: amount,
      type: showModal === 'income' ? 'income' : 'expense',
      method,
      category,
      date: new Date().toISOString()
    };

    onAddTransaction(newT);
    setShowModal(null);
    setDesc('');
    setAmount(0);
    setMethod('pix');
    setCategory('other');
  };

  const getMethodIcon = (m: PaymentMethod) => {
    switch (m) {
      case 'pix': return <Smartphone className="w-4 h-4" />;
      case 'card': return <CreditCard className="w-4 h-4" />;
      case 'money': return <DollarSign className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-white">Fluxo de Caixa</h1>
          </div>
          <div className="flex gap-2 items-center">
            <button 
              onClick={() => setShowValues(!showValues)}
              className="p-2 text-slate-400 hover:text-amber-500 hover:bg-slate-800 rounded-xl transition-all mr-2"
              title={showValues ? "Ocultar valores" : "Mostrar valores"}
            >
              {showValues ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => { setShowModal('expense'); setCategory('expense'); }}
              className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all"
            >
              <Minus className="w-6 h-6" />
            </button>
            <button 
              onClick={() => { setShowModal('income'); setCategory('service'); }}
              className="p-2 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-xl transition-all"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-6">
        {/* Filter */}
        <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800">
          {(['day', 'week', 'month'] as const).map(p => (
            <button 
              key={p}
              onClick={() => setFilterPeriod(p)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${filterPeriod === p ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-slate-500'}`}
            >
              {p === 'day' ? 'Hoje' : p === 'week' ? 'Semana' : 'Mês'}
            </button>
          ))}
        </div>

        {/* Financial Dashboard */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-2">
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Saldo no Período</p>
              <h2 className={`text-3xl font-black transition-all ${stats.balance >= 0 ? 'text-white' : 'text-red-500'}`}>
                {formatValue(stats.balance)}
              </h2>
           </div>
           <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex items-center justify-between group hover:border-green-500/30 transition-all">
              <div>
                <p className="text-[10px] text-green-500/70 font-black uppercase tracking-[0.2em]">Total Entradas</p>
                <h3 className="text-xl font-bold text-green-500 transition-all">+ {formatValue(stats.incomes)}</h3>
              </div>
              <div className="p-3 bg-green-500/10 rounded-2xl"><TrendingUp className="w-6 h-6 text-green-500" /></div>
           </div>
           <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex items-center justify-between group hover:border-red-500/30 transition-all">
              <div>
                <p className="text-[10px] text-red-500/70 font-black uppercase tracking-[0.2em]">Total Saídas</p>
                <h3 className="text-xl font-bold text-red-500 transition-all">- {formatValue(stats.expenses)}</h3>
              </div>
              <div className="p-3 bg-red-500/10 rounded-2xl"><TrendingDown className="w-6 h-6 text-red-500" /></div>
           </div>
        </section>

        {/* History */}
        <section className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
             <h3 className="font-bold text-white flex items-center gap-2">
               <History className="w-5 h-5 text-amber-500" /> Histórico de Lançamentos
             </h3>
             <span className="text-xs text-slate-500">{filteredTransactions.length} registros</span>
          </div>
          <div className="divide-y divide-slate-800">
            {filteredTransactions.length === 0 ? (
              <div className="p-16 text-center text-slate-600">
                 <Wallet className="w-12 h-12 mx-auto mb-4 opacity-20" />
                 <p>Nenhum lançamento no período.</p>
              </div>
            ) : (
              filteredTransactions.map(t => (
                <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-all">
                  <div className="flex items-center gap-4">
                     <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${t.type === 'income' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {t.type === 'income' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                     </div>
                     <div>
                        <h4 className="font-bold text-white text-sm">{t.description}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                           <span className="text-[10px] text-slate-500 uppercase font-bold px-1.5 py-0.5 bg-slate-950 rounded-md flex items-center gap-1">
                              {getMethodIcon(t.method)} {t.method === 'pix' ? 'Pix' : t.method === 'money' ? 'Dinheiro' : 'Cartão'}
                           </span>
                           <span className="text-[10px] text-slate-500 font-medium">
                              {new Date(t.date).toLocaleDateString()}
                           </span>
                        </div>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className={`font-black transition-all ${t.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'} {formatValue(t.amount)}
                     </p>
                     <p className="text-[9px] text-slate-600 uppercase font-bold tracking-widest">{t.category}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
            <div className={`p-6 border-b border-slate-800 flex items-center justify-between ${showModal === 'income' ? 'bg-green-500/5' : 'bg-red-500/5'}`}>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {showModal === 'income' ? <TrendingUp className="text-green-500" /> : <TrendingDown className="text-red-500" />}
                {showModal === 'income' ? 'Novo Recebimento' : 'Novo Gasto/Compra'}
              </h2>
              <button onClick={() => setShowModal(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
               <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Descrição</label>
                  <input 
                    type="text" 
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    placeholder="Ex: Compra de lâminas, Aluguel..."
                    required
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Valor (R$)</label>
                    <input 
                      type="number" 
                      value={amount || ''}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Forma</label>
                    <select 
                      value={method}
                      onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                    >
                      <option value="pix">Pix</option>
                      <option value="money">Dinheiro</option>
                      <option value="card">Cartão</option>
                    </select>
                  </div>
               </div>

               <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Categoria</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                  >
                    {showModal === 'income' ? (
                      <>
                        <option value="service">Atendimento</option>
                        <option value="other">Outros</option>
                      </>
                    ) : (
                      <>
                        <option value="expense">Gasto Fixo/Variável</option>
                        <option value="purchase">Compra de Produtos</option>
                        <option value="other">Outros</option>
                      </>
                    )}
                  </select>
               </div>

               <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowModal(null)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className={`flex-1 font-bold py-4 rounded-2xl shadow-lg transition-all ${showModal === 'income' ? 'bg-green-500 text-slate-950 shadow-green-500/10' : 'bg-red-500 text-white shadow-red-500/10'}`}
                  >
                    Confirmar Lançamento
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Bottom Nav for Mobile */}
      <nav className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 md:hidden flex justify-around items-center py-4 z-20 px-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <button onClick={() => onNavigate('dashboard')} className="flex flex-col items-center gap-1 text-slate-500">
          <BarChart3 className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Dashboard</span>
        </button>
        <button onClick={() => onNavigate('agenda')} className="flex flex-col items-center gap-1 text-slate-500">
          <CalendarIcon className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Agenda</span>
        </button>
        <button onClick={() => onNavigate('finance')} className="flex flex-col items-center gap-1 text-amber-500">
          <Wallet className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Caixa</span>
        </button>
        <button onClick={() => onNavigate('clients')} className="flex flex-col items-center gap-1 text-slate-500">
          <Users className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Clientes</span>
        </button>
        <button onClick={() => onNavigate('more')} className="flex flex-col items-center gap-1 text-slate-500">
          <Menu className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Mais</span>
        </button>
      </nav>
    </div>
  );
};

export default FinanceView;
