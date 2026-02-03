
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Scissors, 
  Package as PackageIcon, 
  Check, 
  X, 
  Copy, 
  Share2,
  ListPlus,
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { User, Service, Package } from '../types';

interface ServicesPackagesViewProps {
  user: User;
  onBack: () => void;
  onUpdate: (services: Service[], packages: Package[]) => void;
}

const ServicesPackagesView: React.FC<ServicesPackagesViewProps> = ({ user, onBack, onUpdate }) => {
  const [tab, setTab] = useState<'services' | 'packages' | 'table'>('services');
  const [services, setServices] = useState<Service[]>(user.profile?.services || []);
  const [packages, setPackages] = useState<Package[]>(user.profile?.packages || []);
  
  // New Service Form
  const [sName, setSName] = useState('');
  const [sPrice, setSPrice] = useState(0);
  const [sDuration, setSDuration] = useState(30);

  // New Package Form
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState(0);
  const [pServiceIds, setPServiceIds] = useState<string[]>([]);

  const addService = () => {
    if (!sName || sPrice <= 0) return;
    const newService: Service = {
      id: Math.random().toString(36).substr(2, 9),
      name: sName,
      price: sPrice,
      duration: sDuration
    };
    const updated = [...services, newService];
    setServices(updated);
    onUpdate(updated, packages);
    setSName('');
    setSPrice(0);
  };

  const removeService = (id: string) => {
    const updated = services.filter(s => s.id !== id);
    setServices(updated);
    onUpdate(updated, packages);
  };

  const addPackage = () => {
    if (!pName || pPrice <= 0 || pServiceIds.length === 0) return;
    const newPackage: Package = {
      id: Math.random().toString(36).substr(2, 9),
      name: pName,
      price: pPrice,
      serviceIds: pServiceIds
    };
    const updated = [...packages, newPackage];
    setPackages(updated);
    onUpdate(services, updated);
    setPName('');
    setPPrice(0);
    setPServiceIds([]);
  };

  const removePackage = (id: string) => {
    const updated = packages.filter(p => p.id !== id);
    setPackages(updated);
    onUpdate(services, updated);
  };

  const toggleServiceInPackage = (id: string) => {
    if (pServiceIds.includes(id)) {
      setPServiceIds(pServiceIds.filter(sid => sid !== id));
    } else {
      setPServiceIds([...pServiceIds, id]);
    }
  };

  const copyPriceTable = () => {
    const shopName = user.profile?.shopName || 'BARBERPRO';
    let text = `✂️ ${shopName.toUpperCase()} - TABELA DE PREÇOS\n`;
    text += `----------------------------------------\n\n`;
    
    if (services.length > 0) {
      text += `SERVIÇOS:\n`;
      services.forEach(s => {
        text += `• ${s.name}: R$ ${s.price.toFixed(2)}\n`;
      });
      text += `\n`;
    }

    if (packages.length > 0) {
      text += `PACOTES / COMBOS:\n`;
      packages.forEach(p => {
        text += `📦 ${p.name}: R$ ${p.price.toFixed(2)}\n`;
      });
    }

    text += `\n📍 ${user.profile?.city || ''}\n`;
    text += `📱 Agende pelo WhatsApp: ${user.profile?.whatsapp || ''}`;

    navigator.clipboard.writeText(text);
    alert('Tabela de preços copiada para o clipboard!');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-24">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Serviços e Pacotes</h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Nav Tabs */}
        <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800">
          <button 
            onClick={() => setTab('services')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${tab === 'services' ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
          >
            <Scissors className="w-4 h-4" /> Serviços
          </button>
          <button 
            onClick={() => setTab('packages')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${tab === 'packages' ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
          >
            <PackageIcon className="w-4 h-4" /> Pacotes
          </button>
          <button 
            onClick={() => setTab('table')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${tab === 'table' ? 'bg-amber-500 text-slate-950' : 'text-slate-500'}`}
          >
            <ClipboardList className="w-4 h-4" /> Tabela
          </button>
        </div>

        {tab === 'services' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Add Service Form */}
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-amber-500" /> Adicionar Novo Serviço
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input 
                  type="text" 
                  placeholder="Nome (Ex: Degradê)"
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                />
                <input 
                  type="number" 
                  placeholder="Preço (R$)"
                  value={sPrice || ''}
                  onChange={(e) => setSPrice(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                />
                <select 
                  value={sDuration}
                  onChange={(e) => setSDuration(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
              <button 
                onClick={addService}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 rounded-xl transition-all"
              >
                Salvar Serviço
              </button>
            </div>

            {/* Services List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map(s => (
                <div key={s.id} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-amber-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-amber-500">
                      <Scissors className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">{s.name}</h4>
                      <p className="text-xs text-slate-500">R$ {s.price.toFixed(2)} • {s.duration} min</p>
                    </div>
                  </div>
                  <button onClick={() => removeService(s.id)} className="p-2 text-slate-600 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Add Package Form */}
            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <ListPlus className="w-5 h-5 text-amber-500" /> Criar Novo Pacote
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Nome do Pacote (Ex: Combo Premium)"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                />
                <input 
                  type="number" 
                  placeholder="Preço Final do Combo (R$)"
                  value={pPrice || ''}
                  onChange={(e) => setPPrice(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Serviços Inclusos:</label>
                <div className="flex flex-wrap gap-2">
                  {services.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => toggleServiceInPackage(s.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${pServiceIds.includes(s.id) ? 'bg-amber-500 border-amber-500 text-slate-950' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'}`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={addPackage}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 rounded-xl transition-all"
              >
                Salvar Pacote
              </button>
            </div>

            {/* Packages List */}
            <div className="grid grid-cols-1 gap-4">
              {packages.map(p => (
                <div key={p.id} className="bg-slate-900 p-6 rounded-3xl border border-slate-800 flex items-center justify-between group hover:border-amber-500/30 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-amber-500">
                      <PackageIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{p.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xl font-bold text-amber-500">R$ {p.price.toFixed(2)}</span>
                        <div className="w-px h-3 bg-slate-700 mx-1"></div>
                        <p className="text-xs text-slate-500">
                          {p.serviceIds.map(id => services.find(s => s.id === id)?.name).join(' + ')}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => removePackage(p.id)} className="p-2 text-slate-600 hover:text-red-500 transition-colors">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'table' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Table Preview */}
            <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
               <div className="p-8 text-center space-y-4 border-b border-slate-800 bg-amber-500/5">
                 <Scissors className="w-12 h-12 text-amber-500 mx-auto" />
                 <div>
                    <h2 className="text-3xl font-black text-white tracking-tighter uppercase">{user.profile?.shopName || 'BARBERPRO'}</h2>
                    <p className="text-amber-500 font-bold tracking-[0.2em] text-xs mt-1">TABELA DE PREÇOS</p>
                 </div>
               </div>
               
               <div className="p-8 space-y-8">
                  {services.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                        <div className="h-px bg-slate-800 flex-1"></div>
                        Serviços
                        <div className="h-px bg-slate-800 flex-1"></div>
                      </h4>
                      <div className="space-y-3">
                        {services.map(s => (
                          <div key={s.id} className="flex justify-between items-end gap-4">
                            <span className="font-bold text-slate-200">{s.name}</span>
                            <div className="flex-1 border-b border-slate-800 border-dotted mb-1"></div>
                            <span className="font-black text-amber-500">R$ {s.price.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {packages.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                        <div className="h-px bg-slate-800 flex-1"></div>
                        Pacotes & Combos
                        <div className="h-px bg-slate-800 flex-1"></div>
                      </h4>
                      <div className="space-y-3">
                        {packages.map(p => (
                          <div key={p.id} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
                            <div>
                               <p className="font-bold text-white">{p.name}</p>
                               <p className="text-[10px] text-slate-500 uppercase font-medium">Economia Garantida</p>
                            </div>
                            <span className="font-black text-2xl text-amber-500">R$ {p.price.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-8 text-center border-t border-slate-800 space-y-1">
                     <p className="text-sm font-bold text-slate-300">{user.profile?.city}</p>
                     <p className="text-xs text-slate-500">Agendamentos: {user.profile?.whatsapp}</p>
                  </div>
               </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={copyPriceTable}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
              >
                <Copy className="w-5 h-5" /> Copiar Texto para WhatsApp
              </button>
              <button className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all">
                <Share2 className="w-5 h-5" /> Compartilhar Arte
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ServicesPackagesView;
