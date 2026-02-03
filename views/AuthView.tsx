
import React, { useState, useEffect } from 'react';
import { User as UserIcon, Lock, Mail, Scissors, ScanFace, CheckCircle2, ShieldCheck, Check } from 'lucide-react';

interface AuthViewProps {
  onAuthSuccess: (email: string) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [hasRememberedAccount, setHasRememberedAccount] = useState(false);

  useEffect(() => {
    const rememberedEmail = localStorage.getItem('barber_remembered_email');
    const rememberPref = localStorage.getItem('barber_remember_me') === 'true';
    
    if (rememberedEmail) {
      setEmail(rememberedEmail);
      setHasRememberedAccount(true);
      if (rememberPref) setRememberMe(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    if (rememberMe) {
      localStorage.setItem('barber_remembered_email', email);
      localStorage.setItem('barber_remember_me', 'true');
    } else {
      localStorage.removeItem('barber_remember_me');
    }

    onAuthSuccess(email);
  };

  const handleFaceID = () => {
    setIsScanning(true);
    // Simulating face ID scanning process
    setTimeout(() => {
      setIsScanning(false);
      const rememberedEmail = localStorage.getItem('barber_remembered_email');
      if (rememberedEmail) {
        onAuthSuccess(rememberedEmail);
      }
    }, 2500);
  };

  if (isScanning) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 px-4 animate-in fade-in duration-500">
        <div className="relative w-48 h-48 mb-8">
           {/* Face ID Scanner UI */}
           <div className="absolute inset-0 border-4 border-amber-500/20 rounded-[40px]"></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <ScanFace className="w-24 h-24 text-amber-500 animate-pulse" />
           </div>
           <div className="absolute top-0 left-0 w-full h-1 bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-[scan_2s_infinite] rounded-full"></div>
        </div>
        <h2 className="text-xl font-bold text-white mb-2 uppercase tracking-widest text-center">Reconhecimento Facial</h2>
        <p className="text-slate-500 text-sm text-center">Acessando sua barbearia de forma segura...</p>
        
        <style>{`
          @keyframes scan {
            0% { top: 10%; }
            50% { top: 90%; }
            100% { top: 10%; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12">
      <div className="max-w-md w-full bg-slate-900 rounded-[32px] shadow-2xl p-8 border border-slate-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl"></div>

        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="bg-amber-500 p-4 rounded-[20px] mb-4 shadow-xl shadow-amber-500/20 transform -rotate-6">
            <Scissors className="w-8 h-8 text-slate-950" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase text-center">BARBER CONTROLL</h1>
          <p className="text-slate-500 mt-2 font-medium">
            {isLogin ? 'Painel do Profissional' : 'Crie sua conta mestre'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-2xl text-xs font-bold text-center uppercase tracking-widest animate-in shake duration-300">
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail de Acesso</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha de Mestre</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                placeholder="••••••••"
              />
            </div>
          </div>

          {isLogin && (
            <div className="flex items-center justify-between px-1">
              <button 
                type="button"
                onClick={() => setRememberMe(!rememberMe)}
                className="flex items-center gap-2 group cursor-pointer"
              >
                <div className={`w-5 h-5 rounded-md border transition-all flex items-center justify-center ${rememberMe ? 'bg-amber-500 border-amber-500' : 'bg-slate-950 border-slate-700 group-hover:border-slate-600'}`}>
                   {rememberMe && <Check className="w-3.5 h-3.5 text-slate-950 stroke-[4px]" />}
                </div>
                <span className="text-xs font-bold text-slate-400 group-hover:text-slate-300 transition-colors">Lembrar meu acesso</span>
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-2">
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-black py-4 rounded-2xl shadow-xl shadow-amber-500/10 transition-all transform active:scale-95 flex items-center justify-center gap-2"
            >
              {isLogin ? 'ACESSAR AGORA' : 'CADASTRAR CONTA'}
            </button>
            
            {isLogin && hasRememberedAccount && (
              <button
                type="button"
                onClick={handleFaceID}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 border border-slate-700 group"
              >
                <ScanFace className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                Acesso Rápido Face ID
              </button>
            )}
          </div>
        </form>

        <div className="mt-8 text-center relative z-10 border-t border-slate-800 pt-6">
          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
            {isLogin ? 'Novo por aqui?' : 'Já possui acesso?'}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-amber-500 hover:underline"
            >
              {isLogin ? 'Cadastre-se' : 'Entrar'}
            </button>
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 opacity-30">
           <ShieldCheck className="w-4 h-4" />
           <span className="text-[10px] font-black uppercase tracking-[0.3em]">Segurança BARBER CONTROLL</span>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
