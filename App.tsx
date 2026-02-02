
import React, { useState, useMemo, useEffect } from 'react';
import { AppState, User, BanInfo } from './types';
import { DEV_SECRET_CODE, TERMS_CONTENT, DISCORD_INVITE_CODE } from './constants';
import { generateEssay } from './services/geminiService';
import { 
  Shield, Lock, Cpu, LogOut, Send, BookOpen, PenTool, 
  User as UserIcon, Key, Fingerprint, RefreshCcw, 
  Copy, UserPlus, ArrowLeft, ShieldCheck, Zap,
  Eye, EyeOff, ToggleLeft, ToggleRight, AlertTriangle, XCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.LOGIN);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  
  // States
  const [signupName, setSignupName] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupKey, setSignupKey] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [isHumanized, setIsHumanized] = useState(false);
  
  const [user, setUser] = useState<User | null>(null);
  const [banInfo, setBanInfo] = useState<BanInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [topic, setTopic] = useState('');
  const [essayType, setEssayType] = useState<'essay' | 'summary' | 'creative' | 'technical'>('essay');
  const [tone, setTone] = useState<'formal' | 'academic' | 'casual'>('formal');
  const [result, setResult] = useState('');

  // Verificação de Banimento Persistente
  const checkBanStatus = (username: string) => {
    const bans = JSON.parse(localStorage.getItem('essaygen_bans') || '{}');
    if (bans[username]) {
      const info = bans[username] as BanInfo;
      if (info.type === 'permanent') return info;
      
      const oneMonth = 30 * 24 * 60 * 60 * 1000;
      if (Date.now() - info.bannedAt < oneMonth) return info;
      
      // Remove banimento expirado
      delete bans[username];
      localStorage.setItem('essaygen_bans', JSON.stringify(bans));
    }
    return null;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem('essaygen_users') || '{}');
    if (users[name] && users[name].password === password) {
      const ban = checkBanStatus(name);
      if (ban) {
        setBanInfo(ban);
        setState(AppState.BANNED);
        return;
      }
      setUser({ name, isDev: false, agreedToTerms: false });
      setState(AppState.TERMS);
      setError(null);
    } else {
      setError("ACESSO NEGADO. VERIFIQUE AS CREDENCIAIS.");
    }
  };

  const executeBan = (type: 'warning' | 'permanent', reason: string) => {
    if (!user) return;
    const bans = JSON.parse(localStorage.getItem('essaygen_bans') || '{}');
    const info: BanInfo = { type, reason, bannedAt: Date.now() };
    bans[user.name] = info;
    localStorage.setItem('essaygen_bans', JSON.stringify(bans));
    setBanInfo(info);
    setState(AppState.BANNED);
    setUser(null);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("DIGITE O TEMA.");
      return;
    }

    // Filtro de Segurança (Somente Usuários Comuns)
    if (!user?.isDev) {
      const forbiddenTerms = ["escola", "escolar", "enem", "concurso", "governo", "oficial", "prova", "atividade", "lição", "casa"];
      const topicLower = topic.toLowerCase();
      
      if (forbiddenTerms.some(word => topicLower.includes(word))) {
        if (topicLower.includes("governo") || topicLower.includes("oficial")) {
          executeBan('permanent', 'TENTATIVA DE FRAUDE EM SISTEMA OFICIAL DETECTADA.');
        } else {
          executeBan('warning', 'USO PARA FINS ESCOLARES/ACADÊMICOS PROIBIDO. BLOQUEIO DE 1 MÊS.');
        }
        return;
      }
    }

    setLoading(true);
    setResult('');
    setError(null);
    try {
      const essay = await generateEssay({ 
        topic, 
        type: essayType, 
        tone, 
        wordCount: 500,
        humanize: user?.isDev ? isHumanized : false
      });
      setResult(essay);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const hourlyKeys = useMemo(() => {
    const now = new Date();
    const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${now.getHours()}`;
    const generateKey = (offset: number) => {
      let str = seed + offset;
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
      }
      return "KEY-" + Math.abs(hash).toString(36).toUpperCase().substring(0, 6);
    };
    return [generateKey(777), generateKey(888), generateKey(999)];
  }, [new Date().getHours()]);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const keyUpper = signupKey.toUpperCase();
    if (keyUpper !== DISCORD_INVITE_CODE && !hourlyKeys.includes(keyUpper)) {
      setError("CHAVE DE ATIVAÇÃO INVÁLIDA.");
      return;
    }
    const users = JSON.parse(localStorage.getItem('essaygen_users') || '{}');
    if (users[signupName]) {
      setError("ESTE USUÁRIO JÁ POSSUI REGISTRO.");
      return;
    }
    users[signupName] = { password: signupPassword };
    localStorage.setItem('essaygen_users', JSON.stringify(users));
    setUser({ name: signupName, isDev: false, agreedToTerms: false });
    setState(AppState.TERMS);
  };

  const logout = () => {
    setUser(null); setName(''); setPassword(''); setResult(''); setState(AppState.LOGIN); setIsHumanized(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
      
      <header className="border-b border-slate-800 p-4 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <PenTool className="w-5 h-5 text-indigo-500" />
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 uppercase italic">EssayGen Pro</h1>
          </div>
          {user && (
            <div className="flex items-center gap-4">
              <div className="bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-400">
                {user.isDev ? 'DESENVOLVEDOR' : user.name}
              </div>
              <button onClick={logout} className="text-[10px] font-black text-red-500 uppercase tracking-widest">SAIR</button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        
        {state === AppState.BANNED && banInfo && (
          <div className="max-w-md w-full bg-slate-900 border-2 border-red-500/30 p-12 rounded-[3.5rem] shadow-2xl text-center space-y-8 animate-in zoom-in">
            <div className="w-20 h-20 bg-red-500/20 border-2 border-red-500 rounded-full flex items-center justify-center mx-auto">
              {banInfo.type === 'permanent' ? <XCircle className="w-10 h-10 text-red-500" /> : <AlertTriangle className="w-10 h-10 text-red-500" />}
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white uppercase italic">SISTEMA BLOQUEADO</h2>
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest">{banInfo.reason}</p>
            </div>
            <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800">
              <p className="text-xs text-slate-500 leading-relaxed italic">
                {banInfo.type === 'permanent' 
                  ? "Banimento Permanente. Violação grave detectada pelo motor de segurança. Este dispositivo não poderá mais operar o software."
                  : `Suspensão Temporária (30 dias). Seu acesso será reabilitado automaticamente em ${new Date(banInfo.bannedAt + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}.`
                }
              </p>
            </div>
          </div>
        )}

        {state === AppState.LOGIN && (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl space-y-8 backdrop-blur-3xl animate-in zoom-in">
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-black text-white uppercase italic tracking-tighter">Entrar</h2>
              <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Acesso ao Motor v3.5</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[9px] font-black text-center uppercase">{error}</div>}
              <div className="space-y-4">
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-5 px-6 outline-none font-bold text-slate-200" placeholder="Nome de Usuário" />
                <div className="relative">
                  <input type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-5 px-6 outline-none font-bold text-slate-200" placeholder="Senha" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                    {showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                  </button>
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl uppercase transition-all tracking-widest">CONECTAR</button>
              <button type="button" onClick={() => setState(AppState.SIGNUP)} className="w-full text-slate-600 text-[10px] font-black uppercase py-2 hover:text-indigo-400 transition-colors">CRIAR NOVA CONTA</button>
              
              {/* Linha Divisória */}
              <div className="border-t border-slate-800/60 my-6"></div>

              <div className="text-center opacity-20 hover:opacity-100 transition-all duration-500 cursor-default">
                <button type="button" onClick={() => setState(AppState.DEV_LOGIN)} className="text-[8px] font-black text-slate-800 hover:text-slate-600 uppercase tracking-widest italic">EssayGen Pro</button>
              </div>
            </form>
          </div>
        )}

        {state === AppState.SIGNUP && (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl space-y-8 animate-in zoom-in relative">
            <button onClick={() => setState(AppState.LOGIN)} className="absolute top-8 left-8 text-slate-500 hover:text-white"><ArrowLeft size={20}/></button>
            <h2 className="text-3xl font-black text-white uppercase italic text-center">Registro</h2>
            <form onSubmit={handleSignup} className="space-y-4">
              <input type="text" required value={signupName} onChange={(e) => setSignupName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 outline-none font-bold" placeholder="Defina um Usuário" />
              <div className="relative">
                <input type={showSignupPassword ? "text" : "password"} required value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 outline-none font-bold" placeholder="Defina uma Senha" />
                <button type="button" onClick={() => setShowSignupPassword(!showSignupPassword)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors">
                  {showSignupPassword ? <EyeOff size={20}/> : <Eye size={20}/>}
                </button>
              </div>
              <div className="pt-2">
                <label className="text-[9px] font-black text-cyan-500 uppercase block mb-1 italic">Chave de Ativação 2025</label>
                <input type="text" required value={signupKey} onChange={(e) => setSignupKey(e.target.value)} className="w-full bg-cyan-950/10 border border-cyan-500/30 rounded-2xl py-4 px-6 font-mono font-black text-cyan-400 uppercase text-center" placeholder="KEY-XXXXXX" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl uppercase mt-4 tracking-widest">CONCLUIR CADASTRO</button>
            </form>
          </div>
        )}

        {state === AppState.KEY_CENTER && (
          <div className="max-w-md w-full bg-slate-900 border-2 border-cyan-500/30 p-12 rounded-[3.5rem] shadow-2xl space-y-8 animate-in slide-in-from-bottom-12">
            <button onClick={() => setState(AppState.LOGIN)} className="text-slate-500 hover:text-white"><ArrowLeft size={20}/></button>
            <div className="text-center space-y-4">
              <Zap className="w-12 h-12 text-cyan-400 mx-auto animate-pulse" />
              <h2 className="text-3xl font-black text-white uppercase italic">Portal de Chaves</h2>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-10 flex flex-col items-center justify-center min-h-[160px]">
              {isGenerating ? <RefreshCcw className="w-8 h-8 text-cyan-500 animate-spin" /> : 
               generatedKey ? <span className="text-4xl font-mono font-black text-white tracking-widest border-b-2 border-cyan-500 pb-2">{generatedKey}</span> :
               <p className="text-slate-800 text-[10px] font-black uppercase">Gerador Inativo</p>}
            </div>
            <button onClick={() => {
              setIsGenerating(true); setGeneratedKey('');
              setTimeout(() => { setGeneratedKey(hourlyKeys[0]); setIsGenerating(false); }, 1000);
            }} className="w-full bg-cyan-600 text-white font-black py-6 rounded-3xl shadow-xl uppercase tracking-widest">SOLICITAR NOVA KEY</button>
          </div>
        )}

        {state === AppState.MAIN && (
          <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in fade-in duration-1000">
            <div className="lg:col-span-4 space-y-6 bg-slate-900/80 p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl backdrop-blur-xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-5">
                <h3 className="text-xs font-black tracking-widest uppercase italic text-slate-400">Painel de Escrita</h3>
                {user?.isDev && (
                  <button onClick={() => setIsHumanized(!isHumanized)} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all ${isHumanized ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-slate-950 border-slate-800 text-slate-600'}`}>
                    <span className="text-[9px] font-black uppercase">{isHumanized ? 'HUMANO' : 'MOTOR IA'}</span>
                    {isHumanized ? <ToggleRight size={16}/> : <ToggleLeft size={16}/>}
                  </button>
                )}
              </div>
              <textarea value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-5 h-44 outline-none text-slate-200 text-sm font-medium resize-none focus:border-indigo-500" placeholder="Qual o tema do manuscrito?"/>
              <div className="grid grid-cols-2 gap-4">
                <select value={essayType} onChange={(e: any) => setEssayType(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[10px] font-black uppercase outline-none focus:border-indigo-500">
                  <option value="essay">Redação</option><option value="summary">Resumo</option><option value="creative">Criativo</option><option value="technical">Técnico</option>
                </select>
                <select value={tone} onChange={(e: any) => setTone(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-[10px] font-black uppercase outline-none focus:border-indigo-500">
                  <option value="formal">Formal</option><option value="academic">Acadêmico</option><option value="casual">Casual</option>
                </select>
              </div>
              <button onClick={handleGenerate} disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-5 rounded-2xl shadow-xl uppercase text-xs transition-all flex items-center justify-center gap-3 active:scale-95 tracking-widest">
                {loading ? "PROCESSANDO..." : "ESCREVER TEXTO"} <Send size={18}/>
              </button>
              {!user?.isDev && <p className="text-[8px] font-bold text-red-900 uppercase italic text-center">USO ESCOLAR OU FRAUDE EM CONCURSOS LEVA AO BANIMENTO.</p>}
            </div>

            <div className="lg:col-span-8">
              <div className="bg-slate-900/50 rounded-[2.5rem] border border-slate-800 p-10 min-h-[700px] flex flex-col shadow-2xl backdrop-blur-xl relative">
                <div className="flex items-center justify-between mb-10 border-b border-slate-800 pb-8">
                  <div className="flex items-center gap-3"><BookOpen className="w-6 h-6 text-indigo-400" /><h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Manuscrito de Saída</h3></div>
                  {isHumanized && <span className="text-[9px] font-black text-amber-500 uppercase animate-pulse">MODO HUMANO ATIVO</span>}
                </div>
                {loading ? <div className="flex-1 flex flex-col items-center justify-center animate-pulse"><div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6"></div><p className="text-lg font-black text-indigo-400 italic uppercase">Redigindo...</p></div> : 
                 result ? <div className="flex-1 text-slate-300 leading-relaxed text-lg whitespace-pre-wrap font-medium prose prose-invert max-w-none">{result}</div> : 
                 <div className="flex-1 flex flex-col items-center justify-center opacity-10 select-none"><PenTool size={80} className="mb-6"/><p className="text-[10px] font-black uppercase tracking-[1em]">Aguardando Comando</p></div>}
                {result && !loading && <div className="mt-12 pt-10 border-t border-slate-800 flex justify-end"><button onClick={() => { navigator.clipboard.writeText(result); alert("Texto copiado!"); }} className="bg-indigo-600 text-white font-black py-4 px-10 rounded-2xl uppercase text-xs hover:bg-indigo-500 shadow-lg flex items-center gap-2 active:scale-95"><Copy size={16}/> COPIAR TUDO</button></div>}
              </div>
            </div>
          </div>
        )}

        {state === AppState.TERMS && (
           <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl animate-in zoom-in">
             <div className="flex items-center gap-4 border-b border-slate-800 pb-6 mb-6"><Shield className="w-8 h-8 text-indigo-400" /><h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">Protocolo Ético</h2></div>
             <div className="bg-slate-950 p-8 rounded-2xl h-80 overflow-y-auto font-mono text-[11px] text-slate-500 mb-8 leading-relaxed whitespace-pre-line italic">{TERMS_CONTENT}</div>
             <div className="flex gap-4"><button onClick={logout} className="flex-1 border border-slate-800 text-slate-600 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500/10">RECUSAR</button><button onClick={() => setState(AppState.MAIN)} className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-xl uppercase text-xs shadow-xl tracking-widest hover:bg-indigo-500">ACEITAR</button></div>
           </div>
        )}

        {state === AppState.DEV_LOGIN && (
          <div className="max-w-md w-full bg-slate-900 border-2 border-indigo-500/30 p-12 rounded-[3.5rem] shadow-2xl animate-in slide-in-from-bottom-12 relative">
            <button onClick={() => setState(AppState.LOGIN)} className="absolute top-8 left-8 text-slate-500 hover:text-white"><ArrowLeft size={20}/></button>
            <div className="flex flex-col items-center gap-4 mb-8"><Cpu className="w-12 h-12 text-indigo-400" /><h2 className="text-2xl font-black text-white uppercase italic text-center">Root Command</h2></div>
            <form onSubmit={(e) => {
              e.preventDefault();
              if (devCode === DEV_SECRET_CODE) { setUser({ name: 'Diretor Master', isDev: true, agreedToTerms: true }); setState(AppState.MAIN); }
              else { setError("CÓDIGO ROOT INCORRETO."); }
            }} className="space-y-6">
              <input type="password" required value={devCode} onChange={(e) => setDevCode(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-5 px-6 outline-none font-black text-indigo-500 text-center tracking-[0.5em]" placeholder="PASSWORD" />
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl uppercase tracking-[0.2em] shadow-lg shadow-indigo-600/20 active:scale-95">BYPASS SYSTEM</button>
            </form>
          </div>
        )}

      </main>

      <footer className="p-8 text-center border-t border-slate-900 bg-slate-950 text-[9px] font-black text-slate-800 uppercase tracking-[0.5em] select-none">
        EssayGen Pro Protocol • v3.5.0 • <span onClick={() => setState(AppState.KEY_CENTER)} className="select-none cursor-default opacity-50 hover:opacity-100 transition-opacity">2025</span>
      </footer>
    </div>
  );
};

export default App;
