
import React, { useState, useEffect, useMemo } from 'react';
import { AppState, User } from './types';
import { DEV_SECRET_CODE, TERMS_CONTENT, DISCORD_INVITE_CODE } from './constants';
import { generateEssay } from './services/geminiService';
import { 
  Shield, Lock, CheckCircle, AlertTriangle, 
  Cpu, LogOut, Send, BookOpen, PenTool, 
  User as UserIcon, Key, Fingerprint,
  RefreshCw, Clock, Copy, ExternalLink,
  Terminal, UserPlus, ArrowLeft, ShieldCheck
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.LOGIN);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  
  // Signup specific states
  const [signupName, setSignupName] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupKey, setSignupKey] = useState('');
  
  const [devCode, setDevCode] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  
  // Essay State
  const [topic, setTopic] = useState('');
  const [essayType, setEssayType] = useState<'essay' | 'summary' | 'creative' | 'technical'>('essay');
  const [tone, setTone] = useState<'formal' | 'academic' | 'casual'>('formal');
  const [wordCount, setWordCount] = useState(500);
  const [result, setResult] = useState('');

  // Lógica para gerar chaves baseadas na hora atual
  const hourlyKeys = useMemo(() => {
    const now = new Date();
    const seed = now.getFullYear() + "-" + now.getMonth() + "-" + now.getDate() + "-" + now.getHours();
    const generateKey = (offset: number) => {
      let str = seed + offset;
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
      }
      return "KEY-" + Math.abs(hash).toString(36).toUpperCase().substring(0, 6);
    };
    return [generateKey(101), generateKey(202), generateKey(303)];
  }, [new Date().getHours()]);

  useEffect(() => {
    const handleHash = () => {
      const h = window.location.hash;
      if (h === '#/keys') {
        setState(AppState.KEY_CENTER);
      } else if (h === '#/' || h === '') {
        if (!user && state !== AppState.SIGNUP && state !== AppState.DEV_LOGIN) setState(AppState.LOGIN);
      }
    };
    window.addEventListener('hashchange', handleHash);
    handleHash();

    const timer = setInterval(() => {
      const now = new Date();
      const nextHour = new Date();
      nextHour.setHours(now.getHours() + 1, 0, 0, 0);
      const diff = nextHour.getTime() - now.getTime();
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${mins}m ${secs}s`);
    }, 1000);

    return () => {
      window.removeEventListener('hashchange', handleHash);
      clearInterval(timer);
    };
  }, [user, state]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('essaygen_users') || '{}');
    
    if (users[name] && users[name].password === password) {
      setUser({ name, isDev: false, agreedToTerms: false });
      setState(AppState.TERMS);
      setError(null);
    } else {
      setError("DADOS INCORRETOS OU CONTA NÃO ATIVADA.");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const isValidKey = signupKey === DISCORD_INVITE_CODE || hourlyKeys.includes(signupKey.toUpperCase());
    if (!isValidKey) {
      setError("CHAVE INVÁLIDA OU EXPIRADA. PEGUE UMA NOVA NO DISCORD.");
      return;
    }

    const users = JSON.parse(localStorage.getItem('essaygen_users') || '{}');
    if (users[signupName]) {
      setError("ESTE NOME DE USUÁRIO JÁ ESTÁ SENDO USADO.");
      return;
    }

    users[signupName] = { password: signupPassword };
    localStorage.setItem('essaygen_users', JSON.stringify(users));
    
    // Auto login after signup
    setUser({ name: signupName, isDev: false, agreedToTerms: false });
    setState(AppState.TERMS);
  };

  const handleDevAccess = (e: React.FormEvent) => {
    e.preventDefault();
    if (devCode === DEV_SECRET_CODE) {
      setUser({ name: 'Diretor Master', isDev: true, agreedToTerms: true });
      setState(AppState.MAIN);
      setError(null);
    } else {
      setError("CÓDIGO DE ACESSO INVÁLIDO.");
    }
  };

  const handleAcceptTerms = () => {
    if (user) {
      setUser({ ...user, agreedToTerms: true });
      setState(AppState.MAIN);
    }
  };

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    setError(null);
    try {
      const text = await generateEssay({ topic, type: essayType, tone, wordCount });
      setResult(text);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setName('');
    setPassword('');
    setSignupName('');
    setSignupPassword('');
    setSignupKey('');
    setResult('');
    setDevCode('');
    setTopic('');
    window.location.hash = '#/';
    setState(AppState.LOGIN);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 p-4 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 shadow-lg">
              <PenTool className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 uppercase italic">
              EssayGen Pro
            </h1>
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800">
                <Fingerprint className="w-3 h-3 text-indigo-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{user.name}</span>
              </div>
              <button onClick={logout} className="text-[10px] font-black text-red-400 border border-red-500/20 px-4 py-2 rounded-xl hover:bg-red-500/10 transition-colors uppercase tracking-widest">SAIR</button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {/* State: KEY_CENTER (Admin) */}
        {state === AppState.KEY_CENTER && (
          <div className="max-w-md w-full bg-slate-900 border-2 border-indigo-500/30 p-10 rounded-[3rem] shadow-2xl space-y-8 animate-in zoom-in duration-500">
            <div className="text-center space-y-3">
              <RefreshCw className="w-12 h-12 text-indigo-400 mx-auto animate-spin-slow" />
              <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter text-center">Painel de Keys</h2>
              <p className="text-[10px] font-black text-indigo-500 uppercase">Resete em: {timeLeft}</p>
            </div>
            <div className="space-y-4">
              {hourlyKeys.map((k, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 p-5 rounded-2xl flex items-center justify-between group hover:border-indigo-500/50 transition-all">
                  <span className="text-xl font-mono font-black text-white tracking-widest">{k}</span>
                  <button onClick={() => { navigator.clipboard.writeText(k); alert("Copiado!"); }} className="p-2 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition-all"><Copy className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
            <div className="text-center pt-4">
               <button onClick={() => setState(AppState.LOGIN)} className="text-[10px] font-black text-slate-600 hover:text-white transition-colors uppercase">Voltar ao Login</button>
            </div>
          </div>
        )}

        {/* State: LOGIN */}
        {state === AppState.LOGIN && (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl space-y-8 backdrop-blur-3xl animate-in zoom-in duration-500 relative">
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic leading-none">Acesso</h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] italic">Membros do Sistema</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {error && <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-2xl text-red-200 text-[10px] font-black text-center uppercase tracking-tighter">{error}</div>}
              <div className="space-y-2">
                <input 
                  type="text" required value={name} onChange={(e) => setName(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-5 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-200" 
                  placeholder="Usuário..."
                />
              </div>
              <div className="space-y-2">
                <input 
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-5 px-6 focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-200" 
                  placeholder="Senha..."
                />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2">
                AUTENTICAR <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 flex flex-col gap-4 items-center">
              {/* Opção de Criar Conta (Agora abre dentro do app) */}
              <button 
                onClick={() => { setState(AppState.SIGNUP); setError(null); }}
                className="w-full group flex items-center gap-2 px-6 py-4 rounded-xl border border-cyan-500/20 hover:border-cyan-500 bg-cyan-500/5 transition-all text-center"
              >
                <UserPlus className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-black text-cyan-400 uppercase tracking-widest flex-1">Criar Nova Conta</span>
              </button>

              <button 
                onClick={() => setState(AppState.DEV_LOGIN)} 
                className="group flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-800 hover:border-indigo-500 bg-slate-900/30 transition-all w-full"
              >
                <Terminal className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                <span className="text-[10px] font-black text-slate-600 group-hover:text-indigo-400 uppercase tracking-widest flex-1 text-center">System Root Access</span>
              </button>
            </div>
          </div>
        )}

        {/* State: SIGNUP (Cadastro Interno) */}
        {state === AppState.SIGNUP && (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl space-y-8 backdrop-blur-3xl animate-in zoom-in duration-500 relative">
            <button 
              onClick={() => setState(AppState.LOGIN)} 
              className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-500 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
              <h2 className="text-3xl font-black tracking-tighter text-white uppercase italic leading-none">Novo Registro</h2>
              <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] italic">Criação de Credenciais</p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              {error && <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-2xl text-red-200 text-[10px] font-black text-center uppercase tracking-tighter">{error}</div>}
              
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest ml-1">Usuário</label>
                <input 
                  type="text" required value={signupName} onChange={(e) => setSignupName(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-bold text-slate-200 text-sm" 
                  placeholder="Seu nome..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest ml-1">Senha</label>
                <input 
                  type="password" required value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-bold text-slate-200 text-sm" 
                  placeholder="Crie uma senha..."
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-black text-cyan-500 uppercase tracking-widest ml-1">Chave de Ativação (Key)</label>
                <input 
                  type="text" required value={signupKey} onChange={(e) => setSignupKey(e.target.value)} 
                  className="w-full bg-cyan-950/20 border border-cyan-500/30 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-cyan-500 outline-none transition-all font-mono font-bold text-cyan-400 text-sm" 
                  placeholder="KEY-XXXXXX"
                />
              </div>

              <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-cyan-600/20 uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-2 mt-4">
                FINALIZAR CADASTRO <CheckCircle className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* State: MAIN */}
        {state === AppState.MAIN && (
          <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-1000">
            <div className="lg:col-span-4 space-y-6 bg-slate-900/80 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl backdrop-blur-xl">
              <h3 className="text-xs font-black tracking-widest uppercase border-b border-slate-800 pb-5 mb-6">Editor de Texto</h3>
              <div className="space-y-6">
                <textarea value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 h-40 outline-none text-slate-200 text-sm font-medium resize-none" placeholder="Tema do texto..."/>
                <div className="grid grid-cols-2 gap-4">
                  <select value={essayType} onChange={(e: any) => setEssayType(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[10px] font-black uppercase outline-none">
                    <option value="essay">Redação</option>
                    <option value="summary">Resumo</option>
                    <option value="creative">Criativo</option>
                    <option value="technical">Técnico</option>
                  </select>
                  <select value={tone} onChange={(e: any) => setTone(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[10px] font-black uppercase outline-none">
                    <option value="formal">Formal</option>
                    <option value="academic">Acadêmico</option>
                    <option value="casual">Casual</option>
                  </select>
                </div>
                <button onClick={handleGenerate} disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-5 rounded-2xl shadow-xl uppercase tracking-widest text-xs transition-all">
                  {loading ? "GERANDO..." : "CRIAR TEXTO"}
                </button>
              </div>
            </div>
            <div className="lg:col-span-8">
              <div className="bg-slate-900/50 rounded-[2.5rem] border border-slate-800 p-10 min-h-[700px] flex flex-col shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3 mb-10 border-b border-slate-800 pb-8">
                  <BookOpen className="w-6 h-6 text-indigo-400" />
                  <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Manuscrito Pro</h3>
                </div>
                {loading ? (
                  <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                    <div className="w-20 h-20 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                    <p className="text-xl font-black text-indigo-400 italic uppercase">A IA está escrevendo...</p>
                  </div>
                ) : result ? (
                  <div className="flex-1 text-slate-300 leading-relaxed text-lg whitespace-pre-wrap font-medium animate-in fade-in slide-in-from-bottom-6">{result}</div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center opacity-20"><PenTool className="w-20 h-20" /></div>
                )}
                {result && !loading && (
                  <div className="mt-12 pt-10 border-t border-slate-800 flex justify-end">
                    <button onClick={() => { navigator.clipboard.writeText(result); alert("Texto copiado!"); }} className="bg-indigo-600 text-white font-black py-4 px-10 rounded-2xl uppercase text-xs">COPIAR TEXTO</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* State: TERMS */}
        {state === AppState.TERMS && (
           <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl animate-in zoom-in duration-500">
             <div className="flex items-center gap-4 border-b border-slate-800 pb-6 mb-6">
               <Shield className="w-8 h-8 text-indigo-400" />
               <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Contrato de Uso</h2>
             </div>
             <div className="bg-slate-950 p-8 rounded-2xl h-80 overflow-y-auto font-mono text-[11px] text-slate-500 mb-8 leading-relaxed scrollbar-thin scrollbar-thumb-indigo-900">{TERMS_CONTENT}</div>
             <div className="flex gap-4">
               <button onClick={logout} className="flex-1 border border-slate-800 text-slate-600 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500/5 transition-all">RECUSAR</button>
               <button onClick={handleAcceptTerms} className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-xl uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-500 transition-all">ACEITAR E ENTRAR</button>
             </div>
           </div>
        )}

        {/* State: DEV_LOGIN */}
        {state === AppState.DEV_LOGIN && (
          <div className="max-w-md w-full bg-slate-900 border-2 border-indigo-500/30 p-12 rounded-[3.5rem] shadow-2xl animate-in slide-in-from-bottom-12 relative">
            <button 
              onClick={() => setState(AppState.LOGIN)} 
              className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-500 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col items-center gap-4 mb-8">
              <div className="p-4 bg-indigo-600/10 border border-indigo-500/30 rounded-2xl">
                <Cpu className="w-10 h-10 text-indigo-400" />
              </div>
              <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter text-center">Root System Access</h2>
            </div>
            <form onSubmit={handleDevAccess} className="space-y-6">
              <input 
                type="password" required value={devCode} onChange={(e) => setDevCode(e.target.value)} 
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-5 px-6 outline-none font-black text-indigo-500 text-center tracking-[0.5em] focus:border-indigo-500 transition-colors" 
                placeholder="••••••••"
              />
              <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-indigo-800 text-white font-black py-5 rounded-2xl uppercase tracking-[0.2em] transition-all hover:scale-[1.02] shadow-2xl">BYPASS</button>
            </form>
          </div>
        )}

      </main>

      <footer className="p-8 text-center border-t border-slate-900 bg-slate-950 text-[9px] font-black text-slate-800 uppercase tracking-[0.5em]">
        Infraestrutura EssayGen Pro • v2.2.0 • 2025
      </footer>
    </div>
  );
};

export default App;
