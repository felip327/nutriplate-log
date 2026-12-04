import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [cadastro, setCadastro] = useState(false);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setAviso({ tipo: '', texto: '' });
    try {
      if (cadastro) {
        const { session } = await signUp(email, senha);
        if (!session) {
          setAviso({ tipo: 'ok', texto: 'Conta criada! Confirme pelo e-mail e depois faça login.' });
          setCadastro(false);
        }
      } else {
        await signIn(email, senha);
      }
    } catch (err) {
      setAviso({ tipo: 'erro', texto: err.message || 'Falha na autenticação.' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border-2 border-zinc-900 rounded-2xl p-6 shadow-xl">
        <div className="border-b-2 border-zinc-900 pb-4 mb-6">
          <span className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">
            Aluno #06 // Mobile II
          </span>
          <h1 className="text-2xl font-black mt-1">NUTRIPLATE LOG</h1>
          <p className="text-xs text-zinc-500 mt-1">Diário fotográfico de refeições e calorias</p>
        </div>

        {aviso.texto && (
          <div role="alert" className={`mb-4 p-3 rounded-lg text-xs font-semibold border ${
            aviso.tipo === 'erro' ? 'bg-red-50 border-red-600 text-red-700' : 'bg-zinc-100 border-zinc-900'
          }`}>
            {aviso.texto}
          </div>
        )}

        <form onSubmit={enviar} className="space-y-4">
          <div>
            <label htmlFor="email" className="rotulo">E-mail</label>
            <input id="email" type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="paciente@email.com" className="campo" />
          </div>
          <div>
            <label htmlFor="senha" className="rotulo">Senha (mínimo 6 caracteres)</label>
            <input id="senha" type="password" required minLength={6} value={senha}
              autoComplete={cadastro ? 'new-password' : 'current-password'}
              onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" className="campo" />
          </div>
          <button type="submit" disabled={enviando}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm disabled:opacity-50">
            {enviando ? 'Processando...' : cadastro ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-zinc-200 text-center">
          <button type="button" onClick={() => { setCadastro(!cadastro); setAviso({ tipo: '', texto: '' }); }}
            className="text-xs font-bold text-zinc-700 hover:text-red-600 underline">
            {cadastro ? 'Já possui conta? Fazer login' : 'Primeiro acesso? Cadastre-se aqui'}
          </button>
        </div>
      </div>
    </div>
  );
}
