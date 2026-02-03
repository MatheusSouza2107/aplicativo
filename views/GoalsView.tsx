
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Target, 
  TrendingUp, 
  Award, 
  DollarSign, 
  CheckCircle2, 
  Settings2,
  X,
  Calendar
} from 'lucide-react';
import { User, BarberGoals, GoalType } from '../types';

interface GoalsViewProps {
  user: User;
  onBack: () => void;
  onUpdateGoals: (goals: BarberGoals) => void;
}

const GoalsView: React.FC<GoalsViewProps> = ({ user, onBack, onUpdateGoals }) => {
  const [editingPeriod, setEditingPeriod] = useState<'weekly' | 'monthly' | null>(null);
  
  // Local state for editing
  const [editTarget, setEditTarget] = useState(0);
  const [editType, setEditType] = useState<GoalType>(GoalType.VALUE);

  const profile = user.profile!;
  
  // Logic to calculate current progress
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0,0,0,0);
  
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const stats = useMemo(() => {
    // Weekly
    const weekIncomes = user.transactions
      .filter(t => t.type === 'income' && new Date(t.date) >= startOfWeek)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const weekQty = user.appointments
      .filter(a => a.status === 'completed' && new Date(a.dateTime) >= startOfWeek)
      .length;

    // Monthly
    const monthIncomes = user.transactions
      .filter(t => t.type === 'income' && new Date(t.date) >= startOfMonth)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const monthQty = user.appointments
      .filter(a => a.status === 'completed' && new Date(a.dateTime) >= startOfMonth)
      .length;

    return { weekIncomes, weekQty, monthIncomes, monthQty };
  }, [user.transactions, user.appointments, startOfWeek, startOfMonth]);

  const handleEditClick = (period: 'weekly' | 'monthly') => {
    const goal = profile.goals[period];
    setEditTarget(goal.target);
    setEditType(goal.type);
    setEditingPeriod(period);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPeriod) return;

    const updatedGoals = {
      ...profile.goals,
      [editingPeriod]: {
        type: editType,
        target: editTarget
      }
    };

    onUpdateGoals(updatedGoals);
    setEditingPeriod(null);
  };

  const renderGoalCard = (period: 'weekly' | 'monthly') => {
    const goal = profile.goals[period];
    const isWeekly = period === 'weekly';
    const currentValue = goal.type === GoalType.VALUE 
      ? (isWeekly ? stats.weekIncomes : stats.monthIncomes)
      : (isWeekly ? stats.weekQty : stats.monthQty);
    
    const progress = Math.min(100, Math.round((currentValue / goal.target) * 100));

    return (
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 space-y-6 shadow-xl relative group">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className={`p-3 rounded-2xl ${isWeekly ? 'bg-amber-500/10 text-amber-500' : 'bg-purple-500/10 text-purple-500'}`}>
                {isWeekly ? <Calendar className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
             </div>
             <div>
                <h3 className="font-black text-white uppercase tracking-wider">
                  {isWeekly ? 'Meta Semanal' : 'Meta Mensal'}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">
                  {goal.type === GoalType.VALUE ? 'Baseada em Faturamento' : 'Baseada em Atendimentos'}
                </p>
             </div>
          </div>
          <button 
            onClick={() => handleEditClick(period)}
            className="p-2 text-slate-600 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <Settings2 className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
           <div className="flex justify-between items-end">
              <div>
                 <span className="text-3xl font-black text-white">
                   {goal.type === GoalType.VALUE ? `R$ ${currentValue.toFixed(0)}` : currentValue}
                 </span>
                 <span className="text-slate-500 font-bold ml-2">
                   de {goal.type === GoalType.VALUE ? `R$ ${goal.target}` : `${goal.target} un.`}
                 </span>
              </div>
              <div className="text-right">
                 <p className="text-sm font-black text-amber-500">{progress}%</p>
              </div>
           </div>

           <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${isWeekly ? 'bg-amber-500' : 'bg-purple-500'}`} 
                style={{ width: `${progress}%` }}
              ></div>
           </div>
        </div>

        {progress >= 100 && (
          <div className="absolute -top-3 -right-3 bg-green-500 text-slate-950 p-2 rounded-full shadow-lg border-4 border-slate-950 animate-bounce">
             <CheckCircle2 className="w-5 h-5" />
          </div>
        )}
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
            <h1 className="text-xl font-bold text-white">Minhas Metas</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-8 mt-4">
         <div className="text-center space-y-2">
            <div className="inline-block p-4 bg-amber-500/10 rounded-3xl border border-amber-500/20 mb-2">
               <Target className="w-12 h-12 text-amber-500" />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Foco na Performance</h2>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">Acompanhe seu crescimento e ajuste seus objetivos conforme evolui.</p>
         </div>

         <div className="space-y-6">
            {renderGoalCard('weekly')}
            {renderGoalCard('monthly')}
         </div>

         <div className="bg-slate-900/50 p-6 rounded-3xl border border-dashed border-slate-800 text-center space-y-4">
            <Award className="w-8 h-8 text-amber-500 mx-auto opacity-50" />
            <p className="text-xs text-slate-500 font-medium">Metas ambiciosas geram resultados extraordinários. Ajuste seus alvos mensalmente.</p>
         </div>
      </main>

      {/* Edit Goal Modal */}
      {editingPeriod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
             <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/20">
                <h2 className="text-xl font-bold text-white">Ajustar Meta</h2>
                <button onClick={() => setEditingPeriod(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                  <X className="w-6 h-6" />
                </button>
             </div>

             <form onSubmit={handleSaveGoal} className="p-6 space-y-6">
                <div className="space-y-4">
                   <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
                      <button 
                        type="button"
                        onClick={() => setEditType(GoalType.VALUE)}
                        className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${editType === GoalType.VALUE ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
                      >
                        <DollarSign className="w-4 h-4 mx-auto mb-1" />
                        Valor (R$)
                      </button>
                      <button 
                        type="button"
                        onClick={() => setEditType(GoalType.QUANTITY)}
                        className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${editType === GoalType.QUANTITY ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
                      >
                        <Target className="w-4 h-4 mx-auto mb-1" />
                        Quantidade
                      </button>
                   </div>

                   <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Alvo da Meta</label>
                      <div className="relative">
                         <input 
                           type="number" 
                           value={editTarget}
                           onChange={(e) => setEditTarget(Number(e.target.value))}
                           className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-2xl font-black text-white text-center focus:ring-2 focus:ring-amber-500/20"
                           required
                         />
                         <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">
                           {editType === GoalType.VALUE ? 'BRL' : 'UN'}
                         </span>
                      </div>
                   </div>
                </div>

                <div className="flex gap-3">
                   <button 
                     type="button"
                     onClick={() => setEditingPeriod(null)}
                     className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
                   >
                     Cancelar
                   </button>
                   <button 
                     type="submit"
                     className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-4 rounded-2xl shadow-lg shadow-amber-500/20 transition-all"
                   >
                     Salvar Meta
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsView;
