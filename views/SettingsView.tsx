
import React, { useState } from 'react';
import { ChevronLeft, Clock, Calendar, CreditCard, Save, CheckCircle2, SwitchCamera, Bell, Moon, Sun, MessageSquare, Plus, Trash2, Edit2, Volume2 } from 'lucide-react';
import { User as UserType, BarberSettings, PaymentMethod, WorkingDay, MessageTemplate } from '../types';

interface SettingsViewProps {
  user: UserType;
  onBack: () => void;
  onUpdate: (settings: BarberSettings) => void;
}

const DAYS_OF_WEEK = [
  { id: 'seg', label: 'Segunda-feira' },
  { id: 'ter', label: 'Terça-feira' },
  { id: 'qua', label: 'Quarta-feira' },
  { id: 'qui', label: 'Quinta-feira' },
  { id: 'sex', label: 'Sexta-feira' },
  { id: 'sab', label: 'Sábado' },
  { id: 'dom', label: 'Domingo' }
];

const INITIAL_HOURS: { [key: string]: WorkingDay } = {
  seg: { active: true, open: '09:00', close: '19:00' },
  ter: { active: true, open: '09:00', close: '19:00' },
  qua: { active: true, open: '09:00', close: '19:00' },
  qui: { active: true, open: '09:00', close: '19:00' },
  sex: { active: true, open: '09:00', close: '19:00' },
  sab: { active: true, open: '08:00', close: '18:00' },
  dom: { active: false, open: '09:00', close: '12:00' }
};

const DEFAULT_TEMPLATES: MessageTemplate[] = [
  { id: '1', title: 'Boas-vindas', content: 'Olá [Cliente]! Aqui é o [Barbeiro] da [Barbearia]. Passando para desejar um ótimo dia!' },
  { id: '2', title: 'Lembrete de Sumiço', content: 'Fala [Cliente]! Tudo certo? Notei que faz um tempo que não aparece na [Barbearia]. Bora agendar?' },
  { id: '3', title: 'Promoção do Dia', content: 'E aí [Cliente]! O [Barbeiro] aqui está com horários promocionais hoje na [Barbearia]!' }
];

const SettingsView: React.FC<SettingsViewProps> = ({ user, onBack, onUpdate }) => {
  const profile = user.profile!;
  const [workingHours, setWorkingHours] = useState<{ [key: string]: WorkingDay }>(profile.settings?.workingHours || INITIAL_HOURS);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(profile.settings?.acceptedPaymentMethods || ['pix', 'money', 'card']);
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>(profile.settings?.messageTemplates || DEFAULT_TEMPLATES);
  const [showSuccess, setShowSuccess] = useState(false);

  // New Template Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);

  const toggleDay = (day: string) => {
    setWorkingHours({
      ...workingHours,
      [day]: { ...workingHours[day], active: !workingHours[day].active }
    });
  };

  const updateTime = (day: string, field: 'open' | 'close', value: string) => {
    setWorkingHours({
      ...workingHours,
      [day]: { ...workingHours[day], [field]: value }
    });
  };

  const togglePaymentMethod = (method: PaymentMethod) => {
    if (paymentMethods.includes(method)) {
      setPaymentMethods(paymentMethods.filter(m => m !== method));
    } else {
      setPaymentMethods([...paymentMethods, method]);
    }
  };

  const addTemplate = () => {
    if (!newTitle || !newContent) return;
    const nt: MessageTemplate = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle,
      content: newContent
    };
    setMessageTemplates([...messageTemplates, nt]);
    setNewTitle('');
    setNewContent('');
    setIsAddingTemplate(false);
  };

  const removeTemplate = (id: string) => {
    setMessageTemplates(messageTemplates.filter(t => t.id !== id));
  };

  const handleSave = () => {
    onUpdate({ workingHours, acceptedPaymentMethods: paymentMethods, messageTemplates });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const testSound = () => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Configurações</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 py-8 space-y-8 pb-32">
        {/* Alertas Sonoros Section */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-500" /> Sistema de Alertas
          </h3>
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-white">Sons de Notificação</h4>
                <p className="text-xs text-slate-500">Alertar 10 min antes de cada cliente.</p>
              </div>
              <button 
                onClick={testSound}
                className="flex items-center gap-2 bg-amber-500/10 text-amber-500 px-4 py-2 rounded-xl font-bold text-xs uppercase transition-all hover:bg-amber-500 hover:text-slate-950"
              >
                <Volume2 className="w-4 h-4" /> Testar Som
              </button>
            </div>
          </div>
        </section>

        {/* Message Templates Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Modelos de Mensagem WhatsApp
            </h3>
            <button 
              onClick={() => setIsAddingTemplate(!isAddingTemplate)}
              className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg hover:bg-amber-500 hover:text-slate-950 transition-all"
            >
               <Plus className="w-4 h-4" />
            </button>
          </div>

          {isAddingTemplate && (
            <div className="bg-slate-900 p-6 rounded-3xl border border-amber-500/30 space-y-4 animate-in slide-in-from-top-4 duration-300">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Título do Modelo</label>
                  <input 
                    type="text" 
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Lembrete de Corte"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-amber-500"
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Conteúdo (Use as tags dinâmicas)</label>
                  <textarea 
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Ex: Olá [Cliente], bora cortar o cabelo?"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white h-24 resize-none focus:ring-1 focus:ring-amber-500"
                  />
                  <p className="text-[10px] text-slate-600 italic">Tags disponíveis: [Cliente], [Barbeiro], [Barbearia]</p>
               </div>
               <div className="flex gap-2">
                  <button onClick={() => setIsAddingTemplate(false)} className="flex-1 py-3 bg-slate-800 rounded-xl font-bold text-xs">Cancelar</button>
                  <button onClick={addTemplate} className="flex-1 py-3 bg-amber-500 text-slate-950 rounded-xl font-bold text-xs">Adicionar Modelo</button>
               </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
             {messageTemplates.map(t => (
               <div key={t.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between group">
                  <div className="flex-1">
                     <h4 className="font-bold text-white text-sm">{t.title}</h4>
                     <p className="text-xs text-slate-500 line-clamp-1">{t.content}</p>
                  </div>
                  <button onClick={() => removeTemplate(t.id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors">
                     <Trash2 className="w-4 h-4" />
                  </button>
               </div>
             ))}
          </div>
        </section>

        {/* Working Hours Section */}
        <section className="space-y-4">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
            <Clock className="w-4 h-4" /> Horários de Funcionamento
          </h3>
          <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden divide-y divide-slate-800">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day.id} className="p-4 flex items-center justify-between group hover:bg-slate-800/20 transition-all">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleDay(day.id)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${workingHours[day.id].active ? 'bg-amber-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${workingHours[day.id].active ? 'left-7' : 'left-1'}`}></div>
                  </button>
                  <span className={`font-bold ${workingHours[day.id].active ? 'text-white' : 'text-slate-500 line-through'}`}>
                    {day.label}
                  </span>
                </div>
                
                {workingHours[day.id].active ? (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                    <input
                      type="time"
                      value={workingHours[day.id].open}
                      onChange={(e) => updateTime(day.id, 'open', e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs font-bold text-white focus:ring-1 focus:ring-amber-500/50"
                    />
                    <span className="text-slate-600 text-xs font-bold">até</span>
                    <input
                      type="time"
                      value={workingHours[day.id].close}
                      onChange={(e) => updateTime(day.id, 'close', e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs font-bold text-white focus:ring-1 focus:ring-amber-500/50"
                    />
                  </div>
                ) : (
                  <span className="text-[10px] font-black uppercase text-red-500/50 tracking-widest">Fechado / Folga</span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Action Button */}
        <button
          onClick={handleSave}
          className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-4 rounded-3xl shadow-xl shadow-amber-500/10 transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" /> Salvar Configurações
        </button>

        {showSuccess && (
          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 p-4 rounded-2xl animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <p className="text-sm font-bold text-green-500">Configurações atualizadas com sucesso!</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SettingsView;
