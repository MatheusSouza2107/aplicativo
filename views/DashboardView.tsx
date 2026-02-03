
import React, { useMemo, useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Clock, 
  Calendar, 
  Plus, 
  LogOut, 
  Settings, 
  BarChart3,
  Award,
  Wallet,
  UserCheck,
  UserX,
  ChevronRight,
  Menu,
  Eye,
  EyeOff
} from 'lucide-react';
import { User, GoalType, Appointment, Transaction } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface DashboardViewProps {
  user: User;
  onLogout: () => void;
  onNavigate: (tab: 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more') => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ user, onLogout, onNavigate }) => {
  const [showValues, setShowValues] = useState(() => {
    const saved = localStorage.getItem('barber_show_values');
    return saved === null ? true : saved === 'true';
  });

  const profile = user.profile!;
  const goal = profile.goals.weekly;

  useEffect(() => {
    localStorage.setItem('barber_show_values', String(showValues));
  }, [showValues]);

  const todayStr = new Date().toISOString().split('T')[0];
  
  // Calculate start of current week (Sunday)
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0,0,0,0);

  const todayRevenue = user.transactions
    .filter(t => t.type === 'income' && t.date.startsWith(todayStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthRevenue = user.transactions
    .filter(t => t.type === 'income' && t.date.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthExpenses = user.transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((sum, t) => sum + t.amount, 0);

  const profitMonth = monthRevenue - monthExpenses;

  const totalAppointmentsCompletedMonth = user.appointments.filter(a => a.status === 'completed' && a.dateTime.startsWith(new Date().toISOString().slice(0, 7))).length;
  const totalAppointmentsCompletedWeek = user.appointments.filter(a => a.status === 'completed' && new Date(a.dateTime) >= startOfWeek).length;
  
  const weekRevenue = user.transactions
    .filter(t => t.type === 'income' && new Date(t.date) >= startOfWeek)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalMissed = user.appointments.filter(a => a.status === 'missed').length;
  const ticketMedio = totalAppointmentsCompletedMonth > 0 ? monthRevenue / totalAppointmentsCompletedMonth : 0;

  const upcomingAppointments = useMemo(() => {
    return user.appointments
      .filter(a => a.status === 'confirmed' && a.dateTime.startsWith(todayStr))
      .sort((a, b) => a.dateTime.localeCompare(b.dateTime))
      .slice(0, 5);
  }, [user.appointments, todayStr]);

  const currentGoalValue = goal.type === GoalType.VALUE ? weekRevenue : totalAppointmentsCompletedWeek;
  const goalProgress = Math.min(100, Math.round((currentGoalValue / goal.target) * 100));

  const chartData = [
    { name: 'Concluído', value: currentGoalValue },
    { name: 'Restante', value: Math.max(0, goal.target - currentGoalValue) },
  ];

  const COLORS = ['#f59e0b', '#1e293b'];

  const formatValue = (val: number, isMoney = true) => {
    if (!showValues) return isMoney ? "R$ ••••" : "••••";
    return isMoney ? `R$ ${val.toFixed(2)}` : val.toString();
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24 md:pb-12 text-slate-200">
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-20 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-amber-500 overflow-hidden shadow-lg shadow-amber-500/10 cursor-pointer" onClick={() => onNavigate('dashboard')}>
              <img 
                src={profile.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} 
                alt={profile.name} 
                className="w-full h-full object-cover"
              />
            </div>
            <div onClick={() => onNavigate('dashboard')} className="cursor-pointer">
              <h1 className="text-base md:text-xl font-bold text-white leading-tight">Mestre {profile.name.split(' ')[0]}</h1>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{profile.shopName || 'Studio Barber'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 md:gap-3">
            <button 
              onClick={() => setShowValues(!showValues)}
              className="p-2 text-slate-400 hover:text-amber-500 hover:bg-slate-800 rounded-lg transition-all"
              title={showValues ? "Ocultar valores" : "Mostrar valores"}
            >
              {showValues ? <Eye className="w-5 h-5 md:w-6 md:h-6" /> : <EyeOff className="w-5 h-5 md:w-6 md:h-6" />}
            </button>
            <button 
              onClick={() => onNavigate('agenda')}
              className="hidden md:flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-lg font-bold transition-all text-sm"
            >
              <Plus className="w-4 h-4" /> Novo Agendamento
            </button>
            <button onClick={() => onNavigate('more')} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <Settings className="w-5 h-5 md:w-6 md:h-6" />
            </button>
            <button 
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5 md:w-6 md:h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-6">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div onClick={() => onNavigate('finance')} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between group hover:border-amber-500/30 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Faturamento Dia</span>
              <div className="p-2 bg-green-500/10 rounded-lg"><DollarSign className="w-4 h-4 text-green-500" /></div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white transition-all">{formatValue(todayRevenue)}</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">Faturamento hoje</p>
            </div>
          </div>

          <div onClick={() => onNavigate('finance')} className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between group hover:border-amber-500/30 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Gastos Mês</span>
              <div className="p-2 bg-red-500/10 rounded-lg"><Wallet className="w-4 h-4 text-red-500" /></div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-white transition-all">{formatValue(monthExpenses)}</h3>
              <p className="text-xs text-slate-400 mt-1">Despesas registradas</p>
            </div>
          </div>

          <div className="bg-amber-500 p-5 rounded-2xl border border-amber-400 flex flex-col justify-between shadow-lg shadow-amber-500/10 transition-all transform hover:scale-[1.01]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-950 uppercase tracking-widest">Lucro Real (Mês)</span>
              <div className="p-2 bg-slate-950/20 rounded-lg"><TrendingUp className="w-4 h-4 text-slate-950" /></div>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-950 transition-all">{formatValue(profitMonth)}</h3>
              <p className="text-xs text-slate-800 font-bold mt-1">Líquido após despesas</p>
            </div>
          </div>
        </section>

        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap gap-4 items-center justify-around">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-xl"><UserCheck className="w-5 h-5 text-blue-500" /></div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Atendimentos</p>
              <p className="text-lg font-bold text-white">{totalAppointmentsCompletedMonth}</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-800 hidden md:block"></div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/10 rounded-xl"><TrendingUp className="w-5 h-5 text-purple-500" /></div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Ticket Médio</p>
              <p className="text-lg font-bold text-white transition-all">{formatValue(ticketMedio)}</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-800 hidden md:block"></div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500/10 rounded-xl"><UserX className="w-5 h-5 text-red-500" /></div>
            <div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Faltas</p>
              <p className="text-lg font-bold text-white">{totalMissed}</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div onClick={() => onNavigate('more')} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 overflow-hidden cursor-pointer group hover:border-amber-500/30 transition-all">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" /> Meta Semanal
                </h3>
                <span className="text-xs font-bold px-2 py-1 bg-amber-500/10 text-amber-500 rounded-md">
                  Status: {goalProgress > 80 ? 'Excelente' : 'No Caminho'}
                </span>
              </div>
              
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="w-32 h-32 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={55}
                        paddingAngle={5}
                        dataKey="value"
                        startAngle={90}
                        endAngle={450}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-lg font-bold text-white">{goalProgress}%</span>
                  </div>
                </div>
                
                <div className="flex-1 w-full space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Objetivo</p>
                        <p className="text-xl font-bold text-white transition-all">
                          {goal.type === GoalType.VALUE ? formatValue(goal.target) : `${goal.target} un.`}
                        </p>
                      </div>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                        <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Faltam</p>
                        <p className="text-xl font-bold text-amber-500 transition-all">
                           {goal.type === GoalType.VALUE ? formatValue(Math.max(0, goal.target - currentGoalValue)) : `${Math.max(0, goal.target - currentGoalValue)} un.`}
                        </p>
                      </div>
                   </div>
                   <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${goalProgress}%` }}></div>
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
              <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-500" /> Próximos de Hoje
                </h3>
                <span className="text-xs text-slate-400 font-medium">Restam {upcomingAppointments.length} horários</span>
              </div>
              <div className="divide-y divide-slate-800">
                {upcomingAppointments.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-slate-500 text-sm">Nenhum agendamento confirmado para hoje.</p>
                    <button 
                      onClick={() => onNavigate('agenda')}
                      className="text-amber-500 font-bold mt-2 text-sm hover:underline"
                    >
                      Abrir agenda
                    </button>
                  </div>
                ) : (
                  upcomingAppointments.map((apt) => {
                    const client = user.clients.find(c => c.id === apt.clientId);
                    const service = user.profile?.services.find(s => s.id === apt.serviceId);
                    return (
                      <div key={apt.id} onClick={() => onNavigate('agenda')} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex flex-col items-center justify-center border border-slate-700">
                            <span className="text-sm font-bold text-amber-500">
                              {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <Clock className="w-3 h-3 text-slate-500" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white group-hover:text-amber-500 transition-colors">{client?.name || 'Cliente'}</h4>
                            <p className="text-xs text-slate-400">{service?.name || 'Serviço'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <span className="text-sm font-bold text-slate-200 transition-all">{formatValue(apt.price)}</span>
                           <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-amber-500" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <button 
                onClick={() => onNavigate('agenda')}
                className="w-full p-4 text-sm font-bold text-slate-400 hover:text-white bg-slate-800/20 hover:bg-slate-800/50 transition-all border-t border-slate-800"
              >
                Ver agenda completa
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-6">
              <h3 className="font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-500" /> Resumo do Mês
              </h3>
              
              <div className="space-y-4">
                 <div className="flex justify-between items-end border-b border-slate-800 pb-3">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Faturamento</p>
                      <p className="text-lg font-bold text-white transition-all">{formatValue(monthRevenue)}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Despesas</p>
                       <p className="text-sm font-bold text-red-400 transition-all">{formatValue(monthExpenses)}</p>
                    </div>
                 </div>

                 <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Histórico Recente</p>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                       {user.transactions.slice(-3).reverse().map(t => (
                         <div key={t.id} className="flex justify-between text-xs">
                            <span className="text-slate-400 truncate max-w-[150px]">{t.description}</span>
                            <span className={t.type === 'income' ? 'text-green-500' : 'text-red-500'}>
                              {t.type === 'income' ? '+' : '-'} {formatValue(t.amount)}
                            </span>
                         </div>
                       ))}
                       {user.transactions.length === 0 && <p className="text-[10px] text-slate-600">Nenhuma transação registrada.</p>}
                    </div>
                 </div>
              </div>
            </div>

            <div className="bg-amber-500/5 p-6 rounded-2xl border border-amber-500/20 space-y-4">
               <h4 className="text-amber-500 font-bold text-xs uppercase tracking-widest">Dica BARBER CONTROLL</h4>
               <p className="text-sm text-slate-300 leading-relaxed italic">
                 {ticketMedio > 50 
                   ? "Seu ticket médio está ótimo! Ofereça pacotes mensais para fidelizar esses clientes."
                   : "Tente oferecer serviços adicionais como sobrancelha ou barba para aumentar seu ticket médio."}
               </p>
            </div>
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 md:hidden flex justify-around items-center py-4 z-20 px-4 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <button onClick={() => onNavigate('dashboard')} className="flex flex-col items-center gap-1 text-amber-500">
          <BarChart3 className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Dashboard</span>
        </button>
        <button onClick={() => onNavigate('agenda')} className="flex flex-col items-center gap-1 text-slate-500">
          <Calendar className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Agenda</span>
        </button>
        <button onClick={() => onNavigate('finance')} className="flex flex-col items-center gap-1 text-slate-500">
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

export default DashboardView;
