
import React, { useState, useEffect, useRef } from 'react';
import { User, BarberProfile, Appointment, Client, Transaction, AppointmentStatus, Service, Package, PaymentMethod, BarberGoals, PixConfig, BarberSettings } from './types';
import { Bell, X, Calendar as CalendarIcon } from 'lucide-react';
import AuthView from './views/AuthView';
import OnboardingView from './views/OnboardingView';
import DashboardView from './views/DashboardView';
import AgendaView from './views/AgendaView';
import ClientsView from './views/ClientsView';
import MoreView from './views/MoreView';
import FinanceView from './views/FinanceView';

type Tab = 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more';

const SESSION_TIMEOUT = 10 * 60 * 1000; // 10 minutes
// URL para um som de notificação profissional/limpo
const NOTIFICATION_SOUND_URL = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<Tab>('dashboard');
  const [activeNotification, setActiveNotification] = useState<{title: string, msg: string} | null>(null);
  const [notifiedApts, setNotifiedApts] = useState<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(NOTIFICATION_SOUND_URL);
  }, []);

  const playNotificationSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio play failed, user interaction needed."));
    }
  };

  useEffect(() => {
    const checkSession = () => {
      const savedUser = localStorage.getItem('barber_user');
      const lastActive = localStorage.getItem('barber_last_active');
      const rememberMe = localStorage.getItem('barber_remember_me') === 'true';
      
      if (savedUser && lastActive) {
        const now = Date.now();
        const inactiveTime = now - parseInt(lastActive);
        
        if (inactiveTime > SESSION_TIMEOUT && !rememberMe) {
          setUser(null);
          const parsed = JSON.parse(savedUser);
          localStorage.setItem('barber_remembered_email', parsed.email);
        } else if (inactiveTime > SESSION_TIMEOUT && rememberMe) {
          setUser(null);
          const parsed = JSON.parse(savedUser);
          localStorage.setItem('barber_remembered_email', parsed.email);
        } else {
          setUser(JSON.parse(savedUser));
          localStorage.setItem('barber_last_active', now.toString());
        }
      }
      setLoading(false);
    };

    checkSession();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkSession();
      } else {
        localStorage.setItem('barber_last_active', Date.now().toString());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (!user) return;
    const updateActivity = () => {
      localStorage.setItem('barber_last_active', Date.now().toString());
    };
    window.addEventListener('mousedown', updateActivity);
    window.addEventListener('keydown', updateActivity);
    return () => {
      window.removeEventListener('mousedown', updateActivity);
      window.removeEventListener('keydown', updateActivity);
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const now = new Date();
      user.appointments.forEach(apt => {
        if (apt.status === 'confirmed') {
          const aptDate = new Date(apt.dateTime);
          const diffInMinutes = (aptDate.getTime() - now.getTime()) / 60000;
          
          if (diffInMinutes > 9 && diffInMinutes <= 10 && !notifiedApts.has(apt.id)) {
            const client = user.clients.find(c => c.id === apt.clientId);
            const service = user.profile?.services.find(s => s.id === apt.serviceId);
            
            setActiveNotification({
              title: 'Próximo Cliente em 10 min!',
              msg: `${client?.name || 'Cliente'} agendado para ${service?.name || 'Serviço'} às ${aptDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`
            });
            
            playNotificationSound();
            setNotifiedApts(prev => new Set(prev).add(apt.id));
            setTimeout(() => setActiveNotification(null), 15000); // 15s notification
          }
        }
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [user, notifiedApts]);

  const saveUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('barber_user', JSON.stringify(updatedUser));
    localStorage.setItem('barber_last_active', Date.now().toString());
  };

  const handleAuthSuccess = (email: string) => {
    const savedUserStr = localStorage.getItem('barber_user');
    if (savedUserStr) {
      const parsed = JSON.parse(savedUserStr);
      if (parsed.email === email) {
        saveUser(parsed);
        return;
      }
    }
    const newUser: User = { 
      email, 
      clients: [], 
      appointments: [], 
      transactions: [] 
    };
    saveUser(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('barber_user');
    localStorage.removeItem('barber_last_active');
    localStorage.removeItem('barber_remember_me');
  };

  const handleOnboardingComplete = (profile: BarberProfile) => {
    if (user) {
      const updatedUser = { ...user, profile: { ...profile, onboardingCompleted: true } };
      saveUser(updatedUser);
    }
  };

  const addClient = (client: Client) => {
    if (user) {
      const updatedUser = { ...user, clients: [...user.clients, client] };
      saveUser(updatedUser);
    }
  };

  const addAppointment = (appointment: Appointment) => {
    if (user) {
      const updatedUser = { ...user, appointments: [...user.appointments, appointment] };
      saveUser(updatedUser);
    }
  };

  const addTransaction = (transaction: Transaction) => {
    if (user) {
      const updatedUser = { ...user, transactions: [...user.transactions, transaction] };
      saveUser(updatedUser);
    }
  };

  const updateServices = (services: Service[], packages: Package[]) => {
    if (user && user.profile) {
      const updatedUser = { 
        ...user, 
        profile: { ...user.profile, services, packages } 
      };
      saveUser(updatedUser);
    }
  };

  const updateGoals = (goals: BarberGoals) => {
    if (user && user.profile) {
      const updatedUser = {
        ...user,
        profile: { ...user.profile, goals }
      };
      saveUser(updatedUser);
    }
  };

  const updatePixConfig = (pixConfig: PixConfig) => {
    if (user && user.profile) {
      const updatedUser = {
        ...user,
        profile: { ...user.profile, pixConfig }
      };
      saveUser(updatedUser);
    }
  };

  const updateProfileData = (data: Partial<BarberProfile>) => {
    if (user && user.profile) {
      const updatedUser = {
        ...user,
        profile: { ...user.profile, ...data }
      };
      saveUser(updatedUser);
    }
  };

  const updateSettings = (settings: BarberSettings) => {
    if (user && user.profile) {
      const updatedUser = {
        ...user,
        profile: { ...user.profile, settings }
      };
      saveUser(updatedUser);
    }
  };

  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus, method: PaymentMethod = 'pix') => {
    if (!user) return;
    const appointments = user.appointments.map(apt => 
      apt.id === appointmentId ? { ...apt, status, paymentMethod: method } : apt
    );
    let transactions = [...user.transactions];
    if (status === 'completed') {
      const apt = user.appointments.find(a => a.id === appointmentId);
      if (apt && !transactions.find(t => t.appointmentId === appointmentId)) {
        const client = user.clients.find(c => c.id === apt.clientId);
        const service = user.profile?.services.find(s => s.id === apt.serviceId);
        const newTransaction: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          description: `Atendimento: ${client?.name || 'Cliente'} - ${service?.name || 'Serviço'}`,
          amount: apt.price,
          type: 'income',
          method: method,
          category: 'service',
          date: new Date().toISOString(),
          appointmentId: apt.id
        };
        transactions.push(newTransaction);
      }
    } else if (status === 'canceled' || status === 'missed' || status === 'confirmed') {
      transactions = transactions.filter(t => t.appointmentId !== appointmentId);
    }
    saveUser({ ...user, appointments, transactions });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  if (!user.profile?.onboardingCompleted) {
    return <OnboardingView onComplete={handleOnboardingComplete} />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardView user={user} onLogout={handleLogout} onNavigate={(tab) => setCurrentTab(tab as Tab)} />;
      case 'agenda':
        return <AgendaView user={user} onBack={() => setCurrentTab('dashboard')} onAddClient={addClient} onAddAppointment={addAppointment} onUpdateStatus={updateAppointmentStatus} onNavigate={(tab) => setCurrentTab(tab as Tab)} />;
      case 'finance':
        return <FinanceView user={user} onAddTransaction={addTransaction} onNavigate={(tab) => setCurrentTab(tab as Tab)} />;
      case 'clients':
        return <ClientsView user={user} onAddClient={addClient} onNavigate={(tab) => setCurrentTab(tab as Tab)} onNewAppointment={(clientId) => setCurrentTab('agenda')} />;
      case 'more':
        return <MoreView user={user} onNavigate={(tab) => setCurrentTab(tab as Tab)} onUpdateServices={updateServices} onUpdateGoals={updateGoals} onUpdatePixConfig={updatePixConfig} onUpdateProfile={updateProfileData} onUpdateSettings={updateSettings} onAddTransaction={addTransaction} onLogout={handleLogout} />;
      default:
        return <DashboardView user={user} onLogout={handleLogout} onNavigate={(tab) => setCurrentTab(tab as Tab)} />;
    }
  };

  return (
    <>
      {activeNotification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-4 animate-in slide-in-from-top-full duration-700">
          <div className="bg-amber-500 rounded-[32px] p-6 shadow-2xl flex flex-col gap-4 border-4 border-amber-300 ring-8 ring-amber-500/20">
            <div className="flex items-center gap-4">
              <div className="bg-slate-950 p-3 rounded-2xl animate-bounce">
                <Bell className="w-6 h-6 text-amber-500" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-black text-slate-950 uppercase tracking-tighter">ALERTA BARBER</h4>
                <p className="text-xs text-slate-900 font-bold leading-tight">{activeNotification.msg}</p>
              </div>
              <button onClick={() => setActiveNotification(null)} className="p-1 hover:bg-slate-950/10 rounded-lg text-slate-950">
                <X className="w-5 h-5" />
              </button>
            </div>
            <button 
              onClick={() => {
                setCurrentTab('agenda');
                setActiveNotification(null);
              }}
              className="w-full bg-slate-950 text-white py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <CalendarIcon className="w-4 h-4" /> Abrir Agenda Agora
            </button>
          </div>
        </div>
      )}
      {renderContent()}
    </>
  );
};

export default App;
