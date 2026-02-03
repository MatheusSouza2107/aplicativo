
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Search, 
  Phone, 
  MessageSquare, 
  Scissors, 
  TrendingUp, 
  Calendar, 
  X, 
  User as UserIcon,
  BarChart3,
  Users as UsersIcon,
  Settings,
  MoreVertical,
  ChevronRight,
  Info,
  Clock,
  Wallet,
  Menu,
  Send,
  Edit2,
  Check,
  Copy,
  Building2
} from 'lucide-react';
import { User, Client, Appointment, MessageTemplate } from '../types';

interface ClientsViewProps {
  user: User;
  onAddClient: (client: Client) => void;
  onNavigate: (tab: 'dashboard' | 'agenda' | 'finance' | 'clients' | 'more') => void;
  onNewAppointment: (clientId: string) => void;
}

const DEFAULT_TEMPLATES: MessageTemplate[] = [
  { id: '1', title: 'Boas-vindas', content: 'Olá [Cliente]! Aqui é o [Barbeiro] da [Barbearia]. Passando para desejar um ótimo dia e dizer que estamos à disposição para seu próximo corte!' },
  { id: '2', title: 'Lembrete de Sumiço', content: 'Fala [Cliente]! Tudo certo? Notei que faz um tempo que não aparece na [Barbearia]. Que tal agendarmos um horário para dar um tapa no visual esta semana?' },
  { id: '3', title: 'Promoção do Dia', content: 'E aí [Cliente]! O [Barbeiro] aqui está com horários promocionais hoje na [Barbearia]. Bora aproveitar?' }
];

const ClientsView: React.FC<ClientsViewProps> = ({ user, onAddClient, onNavigate, onNewAppointment }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [showPixChargeModal, setShowPixChargeModal] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [tempMsgContent, setTempMsgContent] = useState('');
  const [copyFeedback, setCopyFeedback] = useState(false);

  const profile = user.profile!;
  const templates = profile.settings?.messageTemplates?.length ? profile.settings.messageTemplates : DEFAULT_TEMPLATES;

  // Add Client Form
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [observations, setObservations] = useState('');

  const filteredClients = useMemo(() => {
    return user.clients.filter(client => 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm)
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [user.clients, searchTerm]);

  const selectedClient = useMemo(() => {
    return user.clients.find(c => c.id === selectedClientId) || null;
  }, [user.clients, selectedClientId]);

  const clientStats = useMemo(() => {
    if (!selectedClientId) return null;
    const appointments = user.appointments
      .filter(a => a.clientId === selectedClientId && a.status === 'completed')
      .sort((a, b) => b.dateTime.localeCompare(a.dateTime));

    const totalSpent = appointments.reduce((sum, a) => sum + a.price, 0);
    const lastVisit = appointments.length > 0 ? appointments[0].dateTime : null;
    const count = appointments.length;

    return { totalSpent, lastVisit, count, history: appointments };
  }, [selectedClientId, user.appointments]);

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      phone: whatsapp,
      observations
    };
    onAddClient(newClient);
    setShowAddModal(false);
    setName('');
    setWhatsapp('');
    setObservations('');
  };

  const processTemplate = (content: string, clientName: string) => {
    return content
      .replace(/\[Cliente\]/g, clientName.split(' ')[0])
      .replace(/\[Barbeiro\]/g, profile.name.split(' ')[0])
      .replace(/\[Barbearia\]/g, profile.shopName || 'nossa barbearia');
  };

  const sendWhatsApp = (msg: string) => {
    if (!selectedClient) return;
    const cleanPhone = selectedClient.phone.replace(/\D/g, '');
    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    setShowMsgModal(false);
  };

  const handleCopyPix = () => {
    if (!profile.pixConfig?.key) return;
    navigator.clipboard.writeText(profile.pixConfig.key);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Clientes</h1>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl font-bold flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" /> <span className="hidden sm:inline">Novo Cliente</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou celular..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
          />
        </div>

        {/* Clients List / Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List Column */}
          <div className={`space-y-3 ${selectedClientId ? 'hidden lg:block' : 'block'}`}>
            {filteredClients.length === 0 ? (
              <div className="text-center py-12 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
                <UsersIcon className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-500">Nenhum cliente encontrado.</p>
              </div>
            ) : (
              filteredClients.map(client => (
                <div 
                  key={client.id}
                  onClick={() => setSelectedClientId(client.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group ${
                    selectedClientId === client.id 
                      ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-lg shadow-amber-500/10' 
                      : 'bg-slate-900 border-slate-800 hover:border-amber-500/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      selectedClientId === client.id ? 'bg-slate-950 text-amber-500' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {client.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold">{client.name}</h4>
                      <p className={`text-xs ${selectedClientId === client.id ? 'text-slate-900' : 'text-slate-500'}`}>
                        {client.phone}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 ${selectedClientId === client.id ? 'text-slate-950' : 'text-slate-700'}`} />
                </div>
              ))
            )}
          </div>

          {/* Profile Detail Column */}
          <div className={`lg:col-span-2 space-y-6 ${selectedClientId ? 'block' : 'hidden lg:flex items-center justify-center bg-slate-900/20 rounded-3xl border border-dashed border-slate-800 h-[400px]'}`}>
            {!selectedClientId ? (
              <div className="text-center">
                <Info className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                <p className="text-slate-600 font-medium">Selecione um cliente para ver detalhes</p>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                {/* Profile Card */}
                <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
                  <div className="p-8 flex flex-col md:flex-row gap-8 items-start md:items-center">
                    <div className="w-24 h-24 rounded-3xl bg-amber-500 flex items-center justify-center text-4xl font-bold text-slate-950 shadow-xl shadow-amber-500/20">
                      {selectedClient?.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <div className="flex items-center justify-between">
                          <h2 className="text-3xl font-bold text-white">{selectedClient?.name}</h2>
                          <button onClick={() => setSelectedClientId(null)} className="lg:hidden p-2 text-slate-500">
                            <X className="w-6 h-6" />
                          </button>
                        </div>
                        <p className="text-slate-400 flex items-center gap-2 mt-1">
                          <Phone className="w-4 h-4" /> {selectedClient?.phone}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        <button 
                          onClick={() => setShowMsgModal(true)}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all"
                        >
                          <MessageSquare className="w-4 h-4" /> WhatsApp
                        </button>
                        <button 
                          onClick={() => onNewAppointment(selectedClient!.id)}
                          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl font-bold text-sm transition-all"
                        >
                          <Calendar className="w-4 h-4" /> Agendar
                        </button>
                        <button 
                          onClick={() => setShowPixChargeModal(true)}
                          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition-all border border-slate-700"
                        >
                          <Wallet className="w-4 h-4 text-amber-500" /> Cobrar Pix
                        </button>
                      </div>
                    </div>
                  </div>

                  {selectedClient?.observations && (
                    <div className="px-8 pb-8">
                      <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Observações</p>
                        <p className="text-sm text-slate-300 italic">"{selectedClient.observations}"</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Cortes</p>
                    <p className="text-xl font-bold text-white">{clientStats?.count}</p>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Total Gasto</p>
                    <p className="text-xl font-bold text-green-500">R$ {clientStats?.totalSpent.toFixed(2)}</p>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Média/Atend.</p>
                    <p className="text-xl font-bold text-blue-500">
                      R$ {clientStats?.count ? (clientStats.totalSpent / clientStats.count).toFixed(2) : '0.00'}
                    </p>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Última Visita</p>
                    <p className="text-sm font-bold text-slate-300">
                      {clientStats?.lastVisit ? new Date(clientStats.lastVisit).toLocaleDateString() : '--/--/--'}
                    </p>
                  </div>
                </div>

                {/* History */}
                <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">
                  <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                    <h3 className="font-bold text-white flex items-center gap-2">
                      <Clock className="w-5 h-5 text-amber-500" /> Histórico de Atendimentos
                    </h3>
                  </div>
                  <div className="divide-y divide-slate-800 max-h-[400px] overflow-y-auto">
                    {clientStats?.history.length === 0 ? (
                      <div className="p-12 text-center">
                        <p className="text-slate-600 text-sm">Nenhum atendimento concluído.</p>
                      </div>
                    ) : (
                      clientStats?.history.map(apt => {
                        const service = user.profile?.services.find(s => s.id === apt.serviceId);
                        return (
                          <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-slate-800/30 transition-all">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400">
                                <Scissors className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-200">{service?.name || 'Serviço'}</h4>
                                <p className="text-xs text-slate-500">
                                  {new Date(apt.dateTime).toLocaleDateString()} às {new Date(apt.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-white">R$ {apt.price.toFixed(2)}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Message Templates Modal */}
      {showMsgModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-md rounded-3xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
              <div className="p-6 bg-green-600 flex items-center justify-between">
                 <h2 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                    <MessageSquare className="w-6 h-6" /> Mensagem para Cliente
                 </h2>
                 <button onClick={() => setShowMsgModal(false)} className="p-2 bg-slate-950/10 rounded-full text-white">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-6">
                 {editingTemplateId ? (
                   <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Edite sua mensagem personalizada</label>
                         <textarea 
                           value={tempMsgContent}
                           onChange={(e) => setTempMsgContent(e.target.value)}
                           className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-slate-200 h-48 focus:ring-2 focus:ring-green-500/50 focus:outline-none"
                         />
                         <div className="flex gap-2">
                           {['[Cliente]', '[Barbeiro]', '[Barbearia]'].map(tag => (
                             <button 
                               key={tag}
                               onClick={() => setTempMsgContent(prev => prev + ' ' + tag)}
                               className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded-md font-bold hover:text-white"
                             >
                               + {tag}
                             </button>
                           ))}
                         </div>
                      </div>
                      <div className="flex gap-3">
                         <button 
                           onClick={() => setEditingTemplateId(null)}
                           className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold text-sm"
                         >
                            Voltar
                         </button>
                         <button 
                           onClick={() => sendWhatsApp(processTemplate(tempMsgContent, selectedClient?.name || ''))}
                           className="flex-1 py-3 bg-green-500 text-slate-950 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                         >
                            <Send className="w-4 h-4" /> Enviar Agora
                         </button>
                      </div>
                   </div>
                 ) : (
                   <div className="space-y-4">
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Escolha um modelo ou edite:</p>
                      {templates.map(t => (
                        <div key={t.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 group hover:border-green-500/30 transition-all">
                           <div className="flex items-center justify-between">
                              <h4 className="font-bold text-white text-sm">{t.title}</h4>
                              <button 
                                onClick={() => {
                                  setEditingTemplateId(t.id);
                                  setTempMsgContent(t.content);
                                }}
                                className="p-1.5 text-slate-600 hover:text-amber-500 transition-colors"
                              >
                                 <Edit2 className="w-4 h-4" />
                              </button>
                           </div>
                           <p className="text-xs text-slate-400 italic line-clamp-3">"{processTemplate(t.content, selectedClient?.name || '')}"</p>
                           <button 
                             onClick={() => sendWhatsApp(processTemplate(t.content, selectedClient?.name || ''))}
                             className="w-full py-3 bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-slate-950 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                           >
                              <Send className="w-4 h-4" /> Usar este Modelo
                           </button>
                        </div>
                      ))}
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Pix Charge Modal */}
      {showPixChargeModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
              <div className="p-6 bg-amber-500 flex items-center justify-between">
                 <h2 className="text-xl font-black text-slate-950 uppercase tracking-tighter flex items-center gap-2">
                    <Wallet className="w-6 h-6" /> Cobrança Pix
                 </h2>
                 <button onClick={() => setShowPixChargeModal(false)} className="p-2 bg-slate-950/10 rounded-full text-slate-950">
                    <X className="w-6 h-6" />
                 </button>
              </div>

              <div className="p-8 space-y-6">
                 {!profile.pixConfig?.key ? (
                   <div className="text-center space-y-4 py-4">
                      <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                         <X className="w-6 h-6" />
                      </div>
                      <p className="text-sm text-slate-400">Você ainda não configurou sua chave Pix nas configurações de pagamento.</p>
                      <button 
                        onClick={() => onNavigate('more')}
                        className="text-amber-500 font-bold text-sm hover:underline"
                      >
                         Ir para Configurações
                      </button>
                   </div>
                 ) : (
                   <>
                    <div className="space-y-4">
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Sua Chave Pix</p>
                          <div className="flex items-center justify-between">
                              <span className="font-mono text-white break-all pr-2">{profile.pixConfig.key}</span>
                              <button 
                                onClick={handleCopyPix}
                                className={`p-2 rounded-xl transition-all ${copyFeedback ? 'bg-green-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                              >
                                {copyFeedback ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              </button>
                          </div>
                          {profile.pixConfig.bank && (
                            <div className="flex items-center gap-2 pt-1 border-t border-slate-800">
                               <Building2 className="w-3 h-3 text-slate-600" />
                               <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{profile.pixConfig.bank}</span>
                            </div>
                          )}
                        </div>
                        <div className="text-center">
                           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Cliente</p>
                           <p className="text-sm font-bold text-white">{selectedClient?.name}</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <button 
                          onClick={() => {
                            const bankInfo = profile.pixConfig?.bank ? `\n🏦 Banco: ${profile.pixConfig.bank}` : '';
                            const msg = `Olá ${selectedClient?.name.split(' ')[0]}! Aqui é o ${profile.name.split(' ')[0]} da ${profile.shopName}. Segue minha chave Pix para o pagamento:\n\n🔑 Chave: ${profile.pixConfig?.key}${bankInfo}\n\nObrigado pela preferência! ✂️`;
                            const cleanPhone = selectedClient!.phone.replace(/\D/g, '');
                            window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
                            setShowPixChargeModal(false);
                          }}
                          className="w-full bg-green-500 hover:bg-green-600 text-slate-950 font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3"
                        >
                          <MessageSquare className="w-5 h-5" /> Enviar Cobrança WhatsApp
                        </button>
                        <button 
                          onClick={() => setShowPixChargeModal(false)}
                          className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors"
                        >
                          Fechar
                        </button>
                    </div>
                   </>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <UsersIcon className="w-5 h-5 text-amber-500" /> Cadastrar Cliente
              </h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddClient} className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Nome Completo *</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-amber-500/50"
                  placeholder="Ex: Carlos Oliveira"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">WhatsApp / Celular *</label>
                <input 
                  type="text" 
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-amber-500/50"
                  placeholder="(00) 00000-0000"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Observações (Opcional)</label>
                <textarea 
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white h-32 resize-none"
                  placeholder="Ex: Prefere corte baixo nas laterais, tem pele sensível..."
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-4 rounded-2xl shadow-lg shadow-amber-500/20 transition-all"
                >
                  Salvar Cliente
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
          <Calendar className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Agenda</span>
        </button>
        <button onClick={() => onNavigate('finance')} className="flex flex-col items-center gap-1 text-slate-500">
          <Wallet className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase">Caixa</span>
        </button>
        <button onClick={() => onNavigate('clients')} className="flex flex-col items-center gap-1 text-amber-500">
          <UsersIcon className="w-6 h-6" />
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

export default ClientsView;
