
import React, { useState, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { DISCORD_INVITE_CODE } from './constants';
import { Server, ShieldCheck, AlertCircle, ArrowRight, User as UserIcon, Lock, Key as KeyIcon } from 'lucide-react';

const RegisterPortal: React.FC = () => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const currentHourlyKeys = useMemo(() => {
    const now = new Date();
    const seed = now.getFullYear() + "-" + now.getMonth() + "-" + now.getDate() + "-" + now.getHours();
    const gen = (offset: number) => {
      let str = seed + offset;
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
      }
      return "KEY-" + Math.abs(hash).toString(36).toUpperCase().substring(0, 6);
    };
    return [gen(101), gen(202), gen(303)];
  }, [new Date().getHours()]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const isValidKey = key === DISCORD_INVITE_CODE || currentHourlyKeys.includes(key.toUpperCase());
    if (!isValidKey) {
      setError("CHAVE INVÁLIDA OU EXPIRADA. PEGUE UMA NOVA NO DISCORD.");
      return;
    }

    const users = JSON.parse(localStorage.getItem('essaygen_users') || '{}');
    if (users[name]) {
      setError("ESTE NOME DE USUÁRIO JÁ ESTÁ SENDO USADO.");
      return;
    }

    users[name] = { password };
    localStorage.setItem('essaygen_users', JSON.stringify(users));
    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
        <div className="max-w-md w-full bg-slate-900 border border-cyan-500/50 p-12 rounded-[3rem] text-center space-y-6 shadow-2xl animate-in zoom-in duration-500">
          <div className="w-20 h-20 bg-cyan-600 rounded-full flex items-center justify-center mx-auto shadow-xl">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-black font-cyber text-white uppercase italic">ATIVADA!</h2>
          <p className="text-slate-400 font-bold uppercase text-xs tracking-widest leading-relaxed">
            Sua conta foi criada com sucesso. Você já pode fechar esta aba e fazer login no App Principal.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl p-10 space-y-8 animate-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <Server className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
          <h1 className="text-3xl font-black font-cyber text-white uppercase italic">Criar Conta</h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Ativação de Novo Membro</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-2xl text-red-400 text-[10px] font-black flex items-center gap-3">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Seu Nome / Usuário</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
              <input 
                type="text" required value={name} onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-6 focus:border-cyan-500 outline-none transition-all font-bold text-sm"
                placeholder="Ex: joao123"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Sua Senha</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
              <input 
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 pl-12 pr-6 focus:border-cyan-500 outline-none transition-all font-bold text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-cyan-500 uppercase tracking-widest ml-1 italic">Chave de Ativação (Key)</label>
            <div className="relative">
              <KeyIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-700" />
              <input 
                type="text" required value={key} onChange={(e) => setKey(e.target.value)}
                className="w-full bg-cyan-950/20 border border-cyan-500/30 rounded-2xl py-4 pl-12 pr-6 focus:border-cyan-500 outline-none transition-all font-mono font-black text-cyan-400 text-sm"
                placeholder="KEY-XXXXXX"
              />
            </div>
          </div>

          <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-cyan-600/20 uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 group">
            CRIAR MINHA CONTA AGORA <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <p className="text-center text-[9px] text-slate-700 font-bold uppercase leading-relaxed italic">
          Ao clicar em criar, sua conta será sincronizada instantaneamente com o banco de dados do app principal.
        </p>
      </div>
    </div>
  );
};

const rootElement = document.getElementById('register-root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<RegisterPortal />);
}
