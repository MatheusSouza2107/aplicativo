
import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Scissors, 
  Package as PackageIcon, 
  ClipboardList, 
  User as UserIcon, 
  LogOut, 
  Settings, 
  Info,
  Menu,
  BarChart3,
  Calendar,
  Users,
  Wallet,
  ShoppingBag,
  TrendingDown,
  Target,
  Award,
  PieChart,
  CreditCard,
  UserCheck,
  LifeBuoy,
  MessageSquare,
  BellRing,
  Sparkles,
  Zap
} from 'lucide-react';
import { User, Service, Package, Transaction, BarberGoals, PixConfig, BarberSettings, BarberProfile } from '../types';
import ServicesPackagesView from './ServicesPackagesView';
import ExpensesView from './ExpensesView';
import GoalsView from './GoalsView';
import ReportsView from './ReportsView';
import PaymentSettingsView from './PaymentSettingsView';
import ProfileView from './ProfileView';
import SettingsView from './SettingsView';

interface MoreViewProps {
  user: User;
  onNavigate: (tab: 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more') => void;
  onUpdateServices: (services: Service[], packages: Package[]) => void;
  onUpdateGoals: (goals: BarberGoals) => void;
  onUpdatePixConfig: (pixConfig: PixConfig) => void;
  onUpdateProfile: (data: Partial<BarberProfile>) => void;
  onUpdateSettings: (settings: BarberSettings) => void;
  onAddTransaction: (t: Transaction) => void;
  onLogout: () => void;
}

const MoreView: React.FC<MoreViewProps> = ({ user, onNavigate, onUpdateServices, onUpdateGoals, onUpdatePixConfig, onUpdateProfile, onUpdateSettings, onAddTransaction, onLogout }) => {
  const [activeSubView, setActiveSubView] = useState<'menu' | 'services' | 'expenses' | 'goals' | 'reports' | 'payments' | 'profile' | 'settings'>('menu');

  const handleSupportClick = () => {
    const message = encodeURIComponent(`Olá Suporte Barber Controll! Sou o mestre ${user.profile?.name} e preciso de ajuda com o aplicativo.`);
    window.open(`https://wa.me/5521967138221?text=${message}`, '_blank');
  };

  if (activeSubView === 'services') {
    return <ServicesPackagesView user={user} onBack={() => setActiveSubView('menu')} onUpdate={onUpdateServices} />;
  }
  if (activeSubView === 'expenses') {
    return <ExpensesView user={user} onBack={() => setActiveSubView('menu')} onAddTransaction={onAddTransaction} />;
  }
  if (activeSubView === 'goals') {
    return <GoalsView user={user} onBack={() => setActiveSubView('menu')} onUpdateGoals={onUpdateGoals} />;
  }
  if (activeSubView === 'reports') {
    return <ReportsView user={user} onBack={() => setActiveSubView('menu')} />;
  }
  if (activeSubView === 'payments') {
    return <PaymentSettingsView user={user} onBack={() => setActiveSubView('menu')} onUpdatePix={onUpdatePixConfig} />;
  }
  if (activeSubView === 'profile') {
    return <ProfileView user={user} onBack={() => setActiveSubView('menu')} onUpdate={onUpdateProfile} />;
  }
  if (activeSubView === 'settings') {
    return <SettingsView user={user} onBack={() => setActiveSubView('menu')} onUpdate={onUpdateSettings} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      <header className="bg-slate-900 border-b border-slate-800 p-6 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-black text-white uppercase tracking-tight">Menu Master</h1>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Gestão Avançada BARBER CONTROLL</p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-10 mt-4">
        
        {/* SEÇÃO FINANCEIRA - DESTAQUE MAIOR */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Zap className="w-4 h-4 text-green-500" />
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Central Financeira & Pix</h3>
          </div>
          <button 
            onClick={() => setActiveSubView('payments')}
            className="w-full bg-gradient-to-br from-green-600/20 to-emerald-900/20 border-2 border-green-500/30 rounded-[32px] p-8 flex items-center justify-between group hover:border-green-500 transition-all shadow-xl shadow-green-500/5 active:scale-95"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-3xl bg-green-500 flex items-center justify-center text-slate-950 shadow-lg shadow-green-500/20 group-hover:scale-110 transition-transform">
                <Wallet className="w-8 h-8" />
              </div>
              <div className="text-left">
                <h4 className="text-xl font-black text-white">Configurar Pix</h4>
                <p className="text-green-500/70 text-sm font-bold">Chaves de recebimento e banco</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-green-500" />
          </button>
        </section>

        {/* SEÇÃO DE ALERTAS - DESTAQUE MAIOR */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <BellRing className="w-4 h-4 text-amber-500" />
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Comunicação & Alertas</h3>
          </div>
          <button 
            onClick={() => setActiveSubView('settings')}
            className="w-full bg-slate-900 border-2 border-slate-800 rounded-[32px] p-8 flex items-center justify-between group hover:border-amber-500/30 transition-all active:scale-95"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-3xl bg-amber-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20 group-hover:rotate-12 transition-transform">
                <BellRing className="w-8 h-8" />
              </div>
              <div className="text-left">
                <h4 className="text-xl font-black text-white">Notificações</h4>
                <p className="text-slate-500 text-sm font-bold">Sons, lembretes e horários</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-slate-700" />
          </button>
        </section>

        {/* GESTÃO OPERACIONAL - GRUPO PADRÃO */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Gestão Operacional</h3>
          </div>
          <div className="bg-slate-900 rounded-[32px] border border-slate-800 overflow-hidden divide-y divide-slate-800/50">
            <button onClick={() => setActiveSubView('reports')} className="w-full flex items-center justify-between p-6 hover:bg-slate-800/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500"><PieChart className="w-6 h-6" /></div>
                <h4 className="font-bold text-white text-lg">Relatórios & Lucro</h4>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-blue-500" />
            </button>
            <button onClick={() => setActiveSubView('services')} className="w-full flex items-center justify-between p-6 hover:bg-slate-800/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500"><Scissors className="w-6 h-6" /></div>
                <h4 className="font-bold text-white text-lg">Serviços & Pacotes</h4>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-amber-500" />
            </button>
            <button onClick={() => setActiveSubView('goals')} className="w-full flex items-center justify-between p-6 hover:bg-slate-800/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500"><Target className="w-6 h-6" /></div>
                <h4 className="font-bold text-white text-lg">Minhas Metas</h4>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-purple-500" />
            </button>
            <button onClick={() => setActiveSubView('expenses')} className="w-full flex items-center justify-between p-6 hover:bg-slate-800/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500"><ShoppingBag className="w-6 h-6" /></div>
                <h4 className="font-bold text-white text-lg">Gastos & Compras</h4>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-red-500" />
            </button>
          </div>
        </section>

        {/* AJUDA & PERFIL */}
        <section className="grid grid-cols-1 gap-4">
          <button 
            onClick={() => setActiveSubView('profile')}
            className="bg-slate-900 border border-slate-800 p-6 rounded-[32px] flex items-center gap-4 hover:border-blue-500/30 transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500"><UserCheck className="w-6 h-6" /></div>
            <div className="text-left"><h4 className="font-bold text-white">Meu Perfil</h4><p className="text-xs text-slate-500">Dados da Barbearia</p></div>
          </button>
          
          <button 
            onClick={handleSupportClick}
            className="bg-blue-600/10 border-2 border-blue-600/20 p-8 rounded-[32px] flex items-center justify-between group hover:bg-blue-600/20 transition-all"
          >
            <div className="flex items-center gap-4">
              <LifeBuoy className="w-8 h-8 text-blue-500" />
              <div className="text-left">
                <h4 className="text-lg font-black text-white">Suporte Barber Controll</h4>
                <p className="text-xs text-blue-400 font-bold uppercase tracking-widest">Fale com um mestre técnico</p>
              </div>
            </div>
            <MessageSquare className="w-6 h-6 text-green-500 animate-pulse" />
          </button>
        </section>

        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-3 p-6 text-red-500 font-black uppercase tracking-widest bg-red-500/5 rounded-[32px] border border-red-500/20 hover:bg-red-500 hover:text-white transition-all"
        >
          <LogOut className="w-5 h-5" /> Sair da Conta Profissional
        </button>

        <div className="text-center space-y-2 opacity-30 pt-10">
           <div className="flex items-center justify-center gap-2">
             <Scissors className="w-4 h-4 text-amber-500" />
             <span className="font-black text-xs tracking-[0.2em] uppercase">BARBER CONTROLL v1.5.0</span>
           </div>
           <p className="text-[9px] uppercase font-bold">Oficial Support: (21) 96713-8221</p>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 md:hidden flex justify-around items-center py-4 z-20 px-4 rounded-t-[40px] shadow-[0_-15px_50px_rgba(0,0,0,0.8)]">
        <button onClick={() => onNavigate('dashboard')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><BarChart3 className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Painel</span></button>
        <button onClick={() => onNavigate('agenda')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Calendar className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Agenda</span></button>
        <button onClick={() => onNavigate('finance')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Wallet className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Caixa</span></button>
        <button onClick={() => onNavigate('clients')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Users className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Fidelizar</span></button>
        <button onClick={() => onNavigate('more')} className="flex flex-col items-center gap-1 text-amber-500 transition-colors"><Menu className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Ajustes</span></button>
      </nav>
    </div>
  );
};

export default MoreView;
