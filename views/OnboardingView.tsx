
import React, { useState } from 'react';
import { Camera, Plus, Trash2, Check, ChevronRight, ChevronLeft, MapPin, Phone, Instagram, Store, User as UserIcon, DollarSign, Target } from 'lucide-react';
import { BarberProfile, Service, GoalType, BarberGoals } from '../types';

interface OnboardingViewProps {
  onComplete: (profile: BarberProfile) => void;
}

const OnboardingView: React.FC<OnboardingViewProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  
  // Step 1 Data
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [city, setCity] = useState('');
  const [instagram, setInstagram] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | undefined>(undefined);

  // Step 2 Data
  const [services, setServices] = useState<Service[]>([
    { id: '1', name: 'Corte Social', price: 40, duration: 30 },
    { id: '2', name: 'Barba', price: 30, duration: 20 },
  ]);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(0);
  const [newServiceDuration, setNewServiceDuration] = useState(30);

  // Step 3 Data
  const [goalType, setGoalType] = useState<GoalType>(GoalType.VALUE);
  const [goalTarget, setGoalTarget] = useState(1000);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addService = () => {
    if (newServiceName && newServicePrice > 0) {
      const newService: Service = {
        id: Math.random().toString(36).substr(2, 9),
        name: newServiceName,
        price: newServicePrice,
        duration: newServiceDuration,
      };
      setServices([...services, newService]);
      setNewServiceName('');
      setNewServicePrice(0);
      setNewServiceDuration(30);
    }
  };

  const removeService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
    else {
      const finalProfile: BarberProfile = {
        name,
        shopName,
        whatsapp,
        city,
        photoUrl: photoPreview,
        instagram,
        services,
        goals: {
          weekly: { type: goalType, target: goalTarget },
          monthly: { type: goalType, target: goalTarget * 4 } // Estima mensal
        },
        onboardingCompleted: true
      };
      onComplete(finalProfile);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const renderStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col items-center mb-6">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden bg-slate-800 border-4 border-slate-700 flex items-center justify-center relative">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-12 h-12 text-slate-600" />
            )}
            <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-8 h-8 text-white" />
              <input type="file" className="hidden" onChange={handlePhotoChange} accept="image/*" />
            </label>
          </div>
          <p className="text-xs text-slate-500 mt-2 text-center">Foto de Perfil</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Seu Nome *</label>
          <div className="relative">
            <UserIcon className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="Ex: João Silva"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Nome da Barbearia</label>
          <div className="relative">
            <Store className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="Ex: Barber Shop Premium"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">WhatsApp *</label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="(00) 00000-0000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">Cidade *</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="Sua Cidade"
            />
          </div>
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-medium text-slate-300">Instagram</label>
          <div className="relative">
            <Instagram className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              placeholder="@seuusuario"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Adicionar Serviço</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <input
              type="text"
              placeholder="Nome (Ex: Corte)"
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-4 text-white"
            />
          </div>
          <div className="space-y-1">
            <input
              type="number"
              placeholder="Preço (R$)"
              value={newServicePrice || ''}
              onChange={(e) => setNewServicePrice(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-4 text-white"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={newServiceDuration}
              onChange={(e) => setNewServiceDuration(Number(e.target.value))}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg py-2 px-4 text-white"
            >
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>1h</option>
            </select>
            <button
              onClick={addService}
              className="bg-amber-500 text-slate-950 p-2 rounded-lg hover:bg-amber-600 transition-colors"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider">Serviços Configurados</h3>
        {services.length === 0 ? (
          <p className="text-center py-8 text-slate-500 border border-dashed border-slate-700 rounded-xl">Nenhum serviço adicionado.</p>
        ) : (
          services.map((s) => (
            <div key={s.id} className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700 group hover:border-amber-500/30 transition-all">
              <div>
                <h4 className="font-semibold text-white">{s.name}</h4>
                <p className="text-sm text-slate-400">R$ {s.price.toFixed(2)} • {s.duration} min</p>
              </div>
              <button
                onClick={() => removeService(s.id)}
                className="text-slate-500 hover:text-red-500 p-2 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Qual seu objetivo semanal?</h3>
        <p className="text-slate-400">Defina uma meta para acompanhar seu progresso.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setGoalType(GoalType.VALUE)}
          className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
            goalType === GoalType.VALUE
              ? 'border-amber-500 bg-amber-500/10 text-amber-500'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
          }`}
        >
          <DollarSign className="w-10 h-10" />
          <span className="font-bold">Por Valor (R$)</span>
        </button>

        <button
          onClick={() => setGoalType(GoalType.QUANTITY)}
          className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
            goalType === GoalType.QUANTITY
              ? 'border-amber-500 bg-amber-500/10 text-amber-500'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
          }`}
        >
          <Target className="w-10 h-10" />
          <span className="font-bold">Por Atendimentos</span>
        </button>
      </div>

      <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700">
        <label className="text-sm font-medium text-slate-400 block mb-4 text-center uppercase tracking-widest">
          Meta Desejada
        </label>
        <div className="flex items-center justify-center gap-4">
          <input
            type="number"
            value={goalTarget}
            onChange={(e) => setGoalTarget(Number(e.target.value))}
            className="bg-transparent text-5xl font-bold text-center text-white w-48 focus:outline-none border-b-2 border-slate-700 focus:border-amber-500 transition-colors"
          />
          <span className="text-2xl text-slate-500 font-bold">
            {goalType === GoalType.VALUE ? 'R$' : 'un.'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center py-12 px-4">
      <div className="max-w-3xl w-full">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 -z-10"></div>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                s < step
                  ? 'bg-green-500 text-slate-950 scale-110'
                  : s === step
                  ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-500/20 scale-125 shadow-lg'
                  : 'bg-slate-800 text-slate-500'
              }`}
            >
              {s < step ? <Check className="w-6 h-6" /> : s}
            </div>
          ))}
        </div>

        <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-2xl">
          <header className="mb-8">
            <h2 className="text-2xl font-bold text-white">
              {step === 1 && 'Seus Dados Profissionais'}
              {step === 2 && 'Seus Serviços'}
              {step === 3 && 'Sua Meta Semanal'}
            </h2>
            <p className="text-slate-400">Etapa {step} de 3</p>
          </header>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          <div className="mt-12 flex justify-between items-center">
            <button
              onClick={prevStep}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                step === 1 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <ChevronLeft className="w-5 h-5" /> Voltar
            </button>
            <button
              onClick={nextStep}
              disabled={step === 1 && (!name || !whatsapp || !city)}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 text-slate-950 px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-amber-500/20"
            >
              {step === 3 ? 'Finalizar' : 'Próximo'} <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingView;
