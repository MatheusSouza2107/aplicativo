
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronLeft, 
  ChevronRight,
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  User as UserIcon, 
  Scissors, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  MoreVertical,
  X,
  Search,
  BarChart3,
  Users,
  Settings,
  Wallet,
  Menu,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Bell,
  Building2,
  Hash,
  AlertTriangle
} from 'lucide-react';
import { User, Appointment, Client, Service, AppointmentStatus, PaymentMethod } from '../types';

interface AgendaViewProps {
  user: User;
  onBack: () => void;
  onAddClient: (client: Client) => void;
  onAddAppointment: (appointment: Appointment) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus, method?: PaymentMethod) => void;
  onNavigate: (tab: 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more') => void;
}

const AgendaView: React.FC<AgendaViewProps> = ({ user, onBack, onAddClient, onAddAppointment, onUpdateStatus, onNavigate }) => {
  const [view, setView] = useState<'day' | 'week' | 'month'>('day');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [showPixDetails, setShowPixDetails] = useState<{key: string, phone: string, name: string, bank?: string} | null>(null);
  const [showConfirmationPrompt, setShowConfirmationPrompt] = useState<{phone: string, msg: string} | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Keep current time updated for the 10min alerts
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Modal Form State
  const [clientId, setClientId] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [aptDate, setAptDate] = useState(selectedDate);
  const [aptTime, setAptTime] = useState('09:00');
  const [aptPrice, setAptPrice] = useState(0);
  const [aptDuration, setAptDuration] = useState(30);
  const [notes, setNotes] = useState('');

  const filteredAppointments = useMemo(() => {
    return user.appointments
      .filter(a => a.dateTime.startsWith(selectedDate))
      .sort((a, b) => a.dateTime.localeCompare(b.dateTime));
  }, [user.appointments, selectedDate]);

  const handleServiceChange = (id: string) => {
    setServiceId(id);
    const service = user.profile?.services.find(s => s.id === id);
    if (service) {
      setAptPrice(service.price);
      setAptDuration(service.duration);
    }
  };

  const handleSaveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalClientId = clientId;
    let finalClientPhone = '';
    let finalClientName = '';

    if (clientId === 'new') {
      const newClient: Client = {
        id: Math.random().toString(36).substr(2, 9),
        name: newClientName,
        phone: newClientPhone
      };
      onAddClient(newClient);
      finalClientId = newClient.id;
      finalClientPhone = newClientPhone;
      finalClientName = newClientName;
    } else {
      const existingClient = user.clients.find(c => c.id === clientId);
      finalClientPhone = existingClient?.phone || '';
      finalClientName = existingClient?.name || '';
    }

    if (!finalClientId || !serviceId) return;

    const newApt: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      clientId: finalClientId,
      serviceId,
      dateTime: `${aptDate}T${aptTime}:00`,
      duration: aptDuration,
      price: aptPrice,
      status: 'confirmed',
      notes
    };

    onAddAppointment(newApt);
    setShowModal(false);

    if (finalClientPhone) {
      const serviceName = user.profile?.services.find(s => s.id === serviceId)?.name || 'serviço';
      const formattedDate = new Date(newApt.dateTime).toLocaleDateString();
      const formattedTime = aptTime;
      const msg = `Olá ${finalClientName.split(' ')[0]}! Seu agendamento para ${serviceName} no dia ${formattedDate} às ${formattedTime} está confirmado na ${user.profile?.shopName || 'barbearia'}. Aguardamos você!`;
      setShowConfirmationPrompt({ phone: finalClientPhone, msg });
    }

    resetForm();
  };

  const resetForm = () => {
    setClientId('');
    setNewClientName('');
    setNewClientPhone('');
    setServiceId('');
    setAptPrice(0);
    setAptDuration(30);
    setNotes('');
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-500/10';
      case 'missed': return 'text-red-500 bg-red-500/10';
      case 'canceled': return 'text-slate-500 bg-slate-800';
      default: return 'text-amber-500 bg-amber-500/10';
    }
  };

  const getStatusLabel = (status: AppointmentStatus) => {
    switch (status) {
      case 'completed': return 'Concluído';
      case 'missed': return 'Faltou';
      case 'canceled': return 'Cancelado';
      default: return 'Confirmado';
    }
  };

  const handleCopyPix = (pixKey: string) => {
    navigator.clipboard.writeText(pixKey);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const handleSendPixMessage = (phone: string, pixKey: string, bank?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const bankInfo = bank ? `\n🏦 Banco: ${bank}` : '';
    const message = `Olá! Para facilitar o pagamento, segue minha chave Pix:\n\n🔑 Chave: ${pixKey}${bankInfo}\n\nObrigado pela preferência!`;
    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const sendReminder = (phone: string, clientName: string, apt: Appointment) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const time = new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const message = `Olá ${clientName.split(' ')[0]}! Passando para lembrar do seu horário hoje às ${time}. Até logo! ✂️`;
    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Agenda</h1>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" /> <span className="hidden sm:inline">Agendar</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-6 pb-24">
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['day', 'week', 'month'] as const).map(v => (
              <button 
                key={v}
                onClick={() => setView(v)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${view === v ? 'bg-amber-500 text-slate-950 shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {v === 'day' ? 'Dia' : v === 'week' ? 'Semana' : 'Mês'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredAppointments.length === 0 ? (
            <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-3xl p-16 text-center">
              <CalendarIcon className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500 font-medium">Nenhum agendamento para este dia.</p>
              <button onClick={() => setShowModal(true)} className="text-amber-500 font-bold mt-2 hover:underline">Agendar primeiro cliente</button>
            </div>
          ) : (
            filteredAppointments.map(apt => {
              const client = user.clients.find(c => c.id === apt.clientId);
              const service = user.profile?.services.find(s => s.id === apt.serviceId);
              const pixKey = user.profile?.pixConfig?.key;
              const pixBank = user.profile?.pixConfig?.bank;
              
              const aptDate = new Date(apt.dateTime);
              const diffInMinutes = (aptDate.getTime() - currentTime.getTime()) / 60000;
              const isUrgent = apt.status === 'confirmed' && diffInMinutes > 0 && diffInMinutes <= 10;

              return (
                <div 
                  key={apt.id} 
                  className={`bg-slate-900 border rounded-[32px] p-6 flex flex-col gap-6 group transition-all duration-300 ${
                    isUrgent ? 'border-amber-500 ring-4 ring-amber-500/10 animate-pulse' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-[24px] flex flex-col items-center justify-center border shrink-0 ${isUrgent ? 'bg-amber-500 border-amber-400 text-slate-950' : 'bg-slate-850 border-slate-800 text-amber-500'}`}>
                        <span className="text-lg font-black tracking-tighter">
                          {aptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-slate-900' : 'text-slate-500'}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-white text-xl tracking-tight">{client?.name || 'Cliente'}</h4>
                          <span className={`text-[10px] px-2.5 py-1 rounded-lg font-black uppercase tracking-widest ${getStatusColor(apt.status)}`}>
                            {getStatusLabel(apt.status)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-400 font-bold flex items-center gap-2 mt-1">
                          <Scissors className="w-4 h-4 text-amber-500" /> {service?.name || 'Serviço'} • R$ {apt.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {isUrgent && (
                      <div className="flex items-center gap-2 bg-amber-500/10 text-amber-500 px-4 py-2 rounded-2xl border border-amber-500/20">
                        <AlertTriangle className="w-4 h-4" />
                        <span className="text-xs font-black uppercase tracking-widest">Inicia em {Math.ceil(diffInMinutes)} min!</span>
                      </div>
                    )}
                  </div>

                  {/* AÇÕES RÁPIDAS - MAIS VISÍVEIS */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/50">
                    <button 
                      onClick={() => client?.phone && sendReminder(client.phone, client.name, apt)}
                      className="flex flex-col items-center justify-center gap-2 bg-slate-850 hover:bg-blue-600/10 p-4 rounded-2xl transition-all border border-slate-800 hover:border-blue-500/30 group/btn"
                    >
                      <Bell className="w-5 h-5 text-blue-500 group-hover/btn:scale-110 transition-transform" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover/btn:text-blue-500">Notificar</span>
                    </button>

                    <button 
                      onClick={() => pixKey && setShowPixDetails({ key: pixKey, bank: pixBank, phone: client?.phone || '', name: client?.name || 'Cliente' })}
                      className="flex flex-col items-center justify-center gap-2 bg-slate-850 hover:bg-green-600/10 p-4 rounded-2xl transition-all border border-slate-800 hover:border-green-500/30 group/btn"
                    >
                      <Wallet className="w-5 h-5 text-green-500 group-hover/btn:scale-110 transition-transform" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover/btn:text-green-500">Cobrar Pix</span>
                    </button>

                    {apt.status === 'confirmed' ? (
                      <>
                        <button 
                          onClick={() => setShowPaymentModal(apt.id)}
                          className="flex flex-col items-center justify-center gap-2 bg-green-500/20 hover:bg-green-500 p-4 rounded-2xl transition-all border border-green-500/30 group/btn"
                        >
                          <CheckCircle2 className="w-5 h-5 text-green-500 group-hover/btn:text-slate-950" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-green-500 group-hover/btn:text-slate-950">Concluir</span>
                        </button>
                        <button 
                          onClick={() => onUpdateStatus(apt.id, 'missed')}
                          className="flex flex-col items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500 p-4 rounded-2xl transition-all border border-red-500/20 group/btn"
                        >
                          <XCircle className="w-5 h-5 text-red-500 group-hover/btn:text-white" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-red-500 group-hover/btn:text-white">Faltou</span>
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => onUpdateStatus(apt.id, 'confirmed')}
                        className="col-span-2 flex items-center justify-center gap-2 bg-slate-850 p-4 rounded-2xl border border-slate-800 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-white"
                      >
                        Reabrir Agendamento
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      {/* Pix Billing Details Modal */}
      {showPixDetails && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-sm rounded-[40px] border border-slate-800 overflow-hidden shadow-2xl">
              <div className="p-8 bg-green-500 flex items-center justify-between">
                 <h2 className="text-2xl font-black text-slate-950 uppercase tracking-tighter flex items-center gap-3">
                    <Wallet className="w-8 h-8" /> Cobrança Pix
                 </h2>
                 <button onClick={() => setShowPixDetails(null)} className="p-2 bg-slate-950/10 rounded-full text-slate-950">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <div className="p-8 space-y-8">
                 <div className="space-y-4">
                    <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 space-y-3">
                       <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Chave de Recebimento</p>
                       <div className="flex items-center justify-between">
                          <span className="font-mono text-xl font-bold text-white break-all pr-4">{showPixDetails.key}</span>
                          <button 
                            onClick={() => handleCopyPix(showPixDetails.key)}
                            className={`p-3 rounded-2xl transition-all ${copyFeedback ? 'bg-green-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                          >
                             {copyFeedback ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                          </button>
                       </div>
                       {showPixDetails.bank && (
                         <div className="flex items-center gap-2 pt-3 border-t border-slate-900">
                            <Building2 className="w-4 h-4 text-slate-600" />
                            <span className="text-xs text-slate-500 font-black uppercase tracking-wider">{showPixDetails.bank}</span>
                         </div>
                       )}
                    </div>
                 </div>

                 <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => handleSendPixMessage(showPixDetails.phone, showPixDetails.key, showPixDetails.bank)}
                      className="w-full bg-green-500 hover:bg-green-600 text-slate-950 font-black py-5 rounded-3xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-green-500/10 active:scale-95"
                    >
                       <MessageSquare className="w-6 h-6" /> Enviar para WhatsApp
                    </button>
                    <button 
                      onClick={() => setShowPixDetails(null)}
                      className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors"
                    >
                       Fechar Janela
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* WhatsApp Confirmation Prompt */}
      {showConfirmationPrompt && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-sm rounded-[40px] border border-slate-800 p-10 space-y-8 text-center shadow-2xl">
              <div className="w-20 h-20 bg-blue-500/10 rounded-[30px] flex items-center justify-center mx-auto ring-8 ring-blue-500/5">
                 <MessageSquare className="w-10 h-10 text-blue-500" />
              </div>
              <div className="space-y-2">
                 <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Agendado com Sucesso!</h2>
                 <p className="text-sm text-slate-400 font-medium leading-relaxed">Deseja enviar a confirmação de horário para o cliente agora pelo WhatsApp?</p>
              </div>
              <div className="flex flex-col gap-3">
                 <button 
                  onClick={() => {
                    const cleanPhone = showConfirmationPrompt.phone.replace(/\D/g, '');
                    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(showConfirmationPrompt.msg)}`, '_blank');
                    setShowConfirmationPrompt(null);
                  }}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-black py-5 rounded-3xl transition-all shadow-xl shadow-blue-500/20 active:scale-95"
                 >
                    Confirmar via WhatsApp
                 </button>
                 <button 
                  onClick={() => setShowConfirmationPrompt(null)}
                  className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors"
                 >
                    Não, apenas salvar
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Payment Selection Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-sm rounded-[40px] border border-slate-800 p-8 space-y-8 shadow-2xl">
              <div className="text-center">
                 <div className="w-20 h-20 bg-green-500/10 rounded-[30px] flex items-center justify-center mx-auto mb-6 ring-8 ring-green-500/5">
                    <Wallet className="w-10 h-10 text-green-500" />
                 </div>
                 <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Finalizar Atendimento</h2>
                 <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-2">Escolha a forma de pagamento</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                 {[
                   { id: 'pix', label: 'Pix Instantâneo', color: 'bg-blue-500' },
                   { id: 'money', label: 'Dinheiro Vivo', color: 'bg-green-500' },
                   { id: 'card', label: 'Cartão de Débito/Crédito', color: 'bg-purple-500' }
                 ].map((method) => (
                   <button
                    key={method.id}
                    onClick={() => {
                      onUpdateStatus(showPaymentModal, 'completed', method.id as PaymentMethod);
                      setShowPaymentModal(null);
                    }}
                    className="flex items-center gap-5 p-5 bg-slate-850 hover:bg-slate-800 rounded-3xl border border-slate-800 transition-all group active:scale-95"
                   >
                     <div className={`w-4 h-4 rounded-full ${method.color} ring-4 ring-slate-900`}></div>
                     <span className="font-black text-white flex-1 text-left uppercase text-xs tracking-widest">{method.label}</span>
                     <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-white transition-colors" />
                   </button>
                 ))}
              </div>

              <button 
                onClick={() => setShowPaymentModal(null)}
                className="w-full py-2 text-slate-500 font-bold hover:text-white transition-colors"
              >
                Cancelar
              </button>
           </div>
        </div>
      )}

      {/* Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-xl rounded-[40px] border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-850/50">
              <h2 className="text-2xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
                <CalendarIcon className="w-6 h-6 text-amber-500" /> Reservar Horário
              </h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <X className="w-7 h-7" />
              </button>
            </div>

            <form onSubmit={handleSaveAppointment} className="p-8 space-y-8 overflow-y-auto">
              <div className="space-y-5">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Perfil do Cliente</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Selecionar</label>
                    <select 
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:ring-2 focus:ring-amber-500/30"
                      required
                    >
                      <option value="">Buscar na lista...</option>
                      <option value="new">+ Cadastrar Novo</option>
                      {user.clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {clientId === 'new' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-500">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome</label>
                        <input 
                          type="text" 
                          value={newClientName}
                          onChange={(e) => setNewClientName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white"
                          placeholder="Ex: Pedro Silva"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">WhatsApp</label>
                        <input 
                          type="text" 
                          value={newClientPhone}
                          onChange={(e) => setNewClientPhone(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white"
                          placeholder="(21) 9...."
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Serviço e Agenda</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Procedimento</label>
                    <select 
                      value={serviceId}
                      onChange={(e) => handleServiceChange(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white"
                      required
                    >
                      <option value="">Escolha o serviço...</option>
                      {user.profile?.services.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Data</label>
                    <input 
                      type="date" 
                      value={aptDate}
                      onChange={(e) => setAptDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hora</label>
                    <input 
                      type="time" 
                      value={aptTime}
                      onChange={(e) => setAptTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white font-black"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Valor (R$)</label>
                    <input 
                      type="number" 
                      value={aptPrice}
                      onChange={(e) => setAptPrice(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-slate-850 hover:bg-slate-800 text-white font-black py-5 rounded-[24px] transition-all uppercase tracking-widest text-xs"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-5 rounded-[24px] shadow-xl shadow-amber-500/20 transition-all uppercase tracking-widest text-xs active:scale-95"
                >
                  Confirmar Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 md:hidden flex justify-around items-center py-4 z-20 px-4 rounded-t-[40px] shadow-[0_-15px_50px_rgba(0,0,0,0.8)]">
        <button onClick={() => onNavigate('dashboard')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><BarChart3 className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Painel</span></button>
        <button onClick={() => onNavigate('agenda')} className="flex flex-col items-center gap-1 text-amber-500 transition-colors"><CalendarIcon className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Agenda</span></button>
        <button onClick={() => onNavigate('finance')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Wallet className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Caixa</span></button>
        <button onClick={() => onNavigate('clients')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Users className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Clientes</span></button>
        <button onClick={() => onNavigate('more')} className="flex flex-col items-center gap-1 text-slate-500 transition-colors"><Menu className="w-6 h-6" /><span className="text-[10px] font-bold uppercase">Menu</span></button>
      </nav>
    </div>
  );
};

export default AgendaView;
