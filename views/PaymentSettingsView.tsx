
import React, { useState } from 'react';
import { ChevronLeft, Wallet, Save, Smartphone, Hash, User, Building2, CheckCircle2 } from 'lucide-react';
import { User as UserType, PixConfig, PixKeyType } from '../types';

interface PaymentSettingsViewProps {
  user: UserType;
  onBack: () => void;
  onUpdatePix: (config: PixConfig) => void;
}

const PaymentSettingsView: React.FC<PaymentSettingsViewProps> = ({ user, onBack, onUpdatePix }) => {
  const [keyType, setKeyType] = useState<PixKeyType>(user.profile?.pixConfig?.keyType || 'phone');
  const [key, setKey] = useState(user.profile?.pixConfig?.key || '');
  const [holderName, setHolderName] = useState(user.profile?.pixConfig?.holderName || '');
  const [bank, setBank] = useState(user.profile?.pixConfig?.bank || '');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePix({ keyType, key, holderName, bank });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-bold text-white">Pagamentos</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 py-8 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-block p-4 bg-green-500/10 rounded-full border border-green-500/20 mb-2">
            <Wallet className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-black text-white">Sua Chave Pix</h2>
          <p className="text-slate-500 text-sm max-w-xs mx-auto">Configure como você deseja receber seus pagamentos profissionais.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Tipo de Chave</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'phone', label: 'Celular' },
                  { id: 'email', label: 'E-mail' },
                  { id: 'cpf', label: 'CPF' },
                  { id: 'random', label: 'Aleatória' }
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setKeyType(type.id as PixKeyType)}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter border transition-all ${
                      keyType === type.id 
                        ? 'bg-green-500 border-green-500 text-slate-950 shadow-lg shadow-green-500/10' 
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Chave Pix</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Digite sua chave..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-green-500/20"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Titular da Conta</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="Nome completo do titular"
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-green-500/20"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Instituição Financeira</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input
                  type="text"
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  placeholder="Ex: Nubank, Inter, Itaú..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-green-500/20"
                  required
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-green-500 hover:bg-green-600 text-slate-950 font-black py-4 rounded-3xl shadow-xl shadow-green-500/10 transition-all transform active:scale-95 flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" /> Salvar Configurações
          </button>
        </form>

        {showSuccess && (
          <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 p-4 rounded-2xl animate-in fade-in slide-in-from-bottom-2">
            <CheckCircle2 className="w-6 h-6 text-green-500" />
            <p className="text-sm font-bold text-green-500">Configurações de Pix atualizadas com sucesso!</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default PaymentSettingsView;
