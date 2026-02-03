
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft, 
  DollarSign, 
  Users, 
  Scissors, 
  Award,
  Lock,
  CheckCircle2,
  X
} from 'lucide-react';
import { User, Transaction, Appointment } from '../types';

interface ReportsViewProps {
  user: User;
  onBack: () => void;
}

const ReportsView: React.FC<ReportsViewProps> = ({ user, onBack }) => {
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [showCloseModal, setShowCloseModal] = useState<'week' | 'month' | null>(null);

  // Helper date logic
  const dateRanges = useMemo(() => {
    const now = new Date();
    
    // Week
    const startOfCurrentWeek = new Date(now);
    startOfCurrentWeek.setDate(now.getDate() - now.getDay());
    startOfCurrentWeek.setHours(0,0,0,0);
    
    const startOfPreviousWeek = new Date(startOfCurrentWeek);
    startOfPreviousWeek.setDate(startOfCurrentWeek.getDate() - 7);
    
    // Month
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    return {
      currentWeek: { start: startOfCurrentWeek, end: now },
      previousWeek: { start: startOfPreviousWeek, end: startOfCurrentWeek },
      currentMonth: { start: startOfCurrentMonth, end: now },
      previousMonth: { start: startOfPreviousMonth, end: endOfPreviousMonth }
    };
  }, []);

  const getMetrics = (start: Date, end: Date) => {
    const periodTransactions = user.transactions.filter(t => {
      const d = new Date(t.date);
      return d >= start && d <= end;
    });

    const periodAppointments = user.appointments.filter(a => {
      const d = new Date(a.dateTime);
      return d >= start && d <= end && a.status === 'completed';
    });

    const revenue = periodTransactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = periodTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const profit = revenue - expenses;
    const count = periodAppointments.length;
    const ticket = count > 0 ? revenue / count : 0;

    // Service ranking
    const serviceCounts: Record<string, number> = {};
    periodAppointments.forEach(a => {
      const serviceName = user.profile?.services.find(s => s.id === a.serviceId)?.name || 'Outro';
      serviceCounts[serviceName] = (serviceCounts[serviceName] || 0) + 1;
    });

    const topServices = Object.entries(serviceCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return { revenue, expenses, profit, count, ticket, topServices };
  };

  const currentMetrics = useMemo(() => {
    const range = period === 'week' ? dateRanges.currentWeek : dateRanges.currentMonth;
    return getMetrics(range.start, range.end);
  }, [period, dateRanges, user]);

  const previousMetrics = useMemo(() => {
    const range = period === 'week' ? dateRanges.previousWeek : dateRanges.previousMonth;
    return getMetrics(range.start, range.end);
  }, [period, dateRanges, user]);

  const calcDiff = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return Math.round(((curr - prev) / prev) * 100);
  };

  const renderMetricCard = (label: string, value: number, prevValue: number, prefix = 'R$ ', isMoney = true) => {
    const diff = calcDiff(value, prevValue);
    const isPositive = diff >= 0;
    const isProfit = label === 'Lucro' || label === 'Faturamento' || label === 'Atendimentos';
    
    // For expenses, positive diff is bad (red), negative diff is good (green)
    const colorClass = (isProfit ? isPositive : !isPositive) ? 'text-green-500' : 'text-red-500';

    return (
      <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 space-y-3">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{label}</p>
        <div className="flex items-end justify-between">
           <h3 className="text-2xl font-black text-white">
             {prefix}{isMoney ? value.toFixed(2) : value}
           </h3>
           <div className={`flex items-center gap-1 text-xs font-bold ${colorClass} bg-slate-950 px-2 py-1 rounded-lg`}>
              {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
              {Math.abs(diff)}%
           </div>
        </div>
        <p className="text-[10px] text-slate-600">vs. período anterior ({prefix}{isMoney ? prevValue.toFixed(2) : prevValue})</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Relatórios</h1>
          </div>
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['week', 'month'] as const).map(p => (
              <button 
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-tighter transition-all ${period === p ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
              >
                {p === 'week' ? 'Semana' : 'Mês'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-6">
        {/* Performance Overview */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
           {renderMetricCard('Faturamento', currentMetrics.revenue, previousMetrics.revenue)}
           {renderMetricCard('Gastos', currentMetrics.expenses, previousMetrics.expenses)}
           <div className="bg-amber-500 p-5 rounded-3xl border border-amber-400 space-y-3 shadow-xl shadow-amber-500/10">
              <p className="text-[10px] text-slate-950 font-black uppercase tracking-widest">Lucro Líquido</p>
              <h3 className="text-3xl font-black text-slate-950">R$ {currentMetrics.profit.toFixed(2)}</h3>
              <div className="flex items-center gap-2">
                 <span className="text-[10px] font-bold text-slate-800 bg-slate-950/20 px-2 py-0.5 rounded-full">
                   Rentabilidade: {currentMetrics.revenue > 0 ? ((currentMetrics.profit / currentMetrics.revenue) * 100).toFixed(1) : 0}%
                 </span>
              </div>
           </div>
        </section>

        {/* Operational Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
           {renderMetricCard('Atendimentos', currentMetrics.count, previousMetrics.count, '', false)}
           {renderMetricCard('Ticket Médio', currentMetrics.ticket, previousMetrics.ticket)}
        </section>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Top Services */}
           <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
              <div className="p-5 border-b border-slate-800 bg-slate-800/20 flex items-center justify-between">
                 <h3 className="font-bold text-white flex items-center gap-2">
                   <Scissors className="w-5 h-5 text-amber-500" /> Mais Vendidos
                 </h3>
                 <Award className="w-5 h-5 text-amber-500 opacity-30" />
              </div>
              <div className="p-5 space-y-4">
                 {currentMetrics.topServices.length === 0 ? (
                   <div className="py-8 text-center text-slate-600 text-sm italic">Sem dados de atendimentos.</div>
                 ) : (
                   currentMetrics.topServices.map((s, idx) => (
                     <div key={s.name} className="space-y-1.5">
                        <div className="flex justify-between items-end">
                           <span className="text-sm font-bold text-slate-300">
                             {idx + 1}. {s.name}
                           </span>
                           <span className="text-xs font-black text-white">{s.count} un.</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                           <div 
                            className="bg-amber-500 h-full rounded-full transition-all" 
                            style={{ width: `${(s.count / currentMetrics.count) * 100}%` }}
                           ></div>
                        </div>
                     </div>
                   ))
                 )}
              </div>
           </div>

           {/* Closing Actions */}
           <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                 <Lock className="w-10 h-10 text-slate-700 mx-auto" />
                 <h4 className="text-lg font-bold text-white">Conferência de Caixa</h4>
                 <p className="text-xs text-slate-500">Revise seus números antes de iniciar um novo ciclo operacional.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                 <button 
                  onClick={() => setShowCloseModal('week')}
                  className="bg-slate-800 hover:bg-slate-700 text-white py-4 rounded-2xl font-bold text-sm transition-all border border-slate-700"
                 >
                    Fechar Semana
                 </button>
                 <button 
                  onClick={() => setShowCloseModal('month')}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-amber-500/10"
                 >
                    Fechar Mês
                 </button>
              </div>
           </div>
        </div>
      </main>

      {/* Closing Period Modal */}
      {showCloseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-md rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="p-6 bg-amber-500 flex items-center justify-between">
                 <div>
                    <h2 className="text-xl font-black text-slate-950 uppercase tracking-tighter">Resumo de Fechamento</h2>
                    <p className="text-[10px] text-slate-950 font-bold opacity-70 uppercase">Período: {showCloseModal === 'week' ? 'Semanal' : 'Mensal'}</p>
                 </div>
                 <button onClick={() => setShowCloseModal(null)} className="p-2 bg-slate-950/10 rounded-full text-slate-950">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <div className="p-8 space-y-6">
                 <div className="grid grid-cols-1 gap-4">
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                       <span className="text-slate-500 font-bold text-sm">Faturamento Bruto</span>
                       <span className="font-black text-white">R$ {currentMetrics.revenue.toFixed(2)}</span>
                    </div>
                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                       <span className="text-slate-500 font-bold text-sm">Total de Custos</span>
                       <span className="font-black text-red-500">- R$ {currentMetrics.expenses.toFixed(2)}</span>
                    </div>
                    <div className="bg-amber-500/10 p-5 rounded-2xl border border-amber-500/20 flex flex-col items-center gap-1">
                       <span className="text-[10px] text-amber-500 font-black uppercase tracking-widest">Lucro Final Líquido</span>
                       <span className="text-3xl font-black text-white">R$ {currentMetrics.profit.toFixed(2)}</span>
                    </div>
                 </div>

                 <div className="flex items-center gap-3 bg-blue-500/10 p-4 rounded-2xl border border-blue-500/20">
                    <CheckCircle2 className="w-6 h-6 text-blue-500" />
                    <p className="text-xs text-slate-300 font-medium leading-tight">
                       Ao fechar, o ciclo atual é registrado como histórico para futuras comparações. Bom trabalho!
                    </p>
                 </div>

                 <button 
                  onClick={() => setShowCloseModal(null)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
                 >
                    Confirmar e Fechar
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ReportsView;
