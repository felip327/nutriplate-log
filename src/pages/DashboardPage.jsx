import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import RefeicaoForm from '../components/RefeicaoForm';
import RefeicaoCard from '../components/RefeicaoCard';
import { atualizarRefeicao, criarRefeicao, excluirRefeicao, listarRefeicoes } from '../services/refeicoes';
import { agendarLembreteHidratacao } from '../services/nativeHardware';

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const [refeicoes, setRefeicoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(null);
  const [versaoForm, setVersaoForm] = useState(0); // muda para limpar o formulário
  const [aviso, setAviso] = useState('');

  const carregar = useCallback(async () => {
    try {
      setRefeicoes(await listarRefeicoes(user.id));
    } catch (err) {
      setAviso('Erro ao carregar o histórico: ' + err.message);
    } finally {
      setCarregando(false);
    }
  }, [user.id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const limparForm = () => {
    setEditando(null);
    setVersaoForm((v) => v + 1);
  };

  const salvar = async (campos, foto, coords) => {
    setAviso('');
    if (editando) {
      await atualizarRefeicao(editando, campos, foto, coords);
      setAviso('Refeição atualizada.');
    } else {
      await criarRefeicao(user.id, campos, foto, coords);
      const hora = await agendarLembreteHidratacao(campos.tipo_refeicao);
      setAviso(hora
        ? `Refeição salva! Lembrete de água às ${hora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
        : 'Refeição salva, mas as notificações estão bloqueadas.');
    }
    limparForm();
    await carregar();
  };

  const editar = (refeicao) => {
    setAviso('');
    setEditando(refeicao);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const excluir = async (refeicao) => {
    if (!window.confirm('Excluir este registro?')) return;
    try {
      await excluirRefeicao(refeicao);
      if (editando?.id === refeicao.id) limparForm();
      setAviso('Registro excluído.');
      await carregar();
    } catch (err) {
      setAviso('Erro ao excluir: ' + err.message);
    }
  };

  // calorias_est é TEXT no banco, por isso o Number()
  const hoje = new Date().toDateString();
  const totalHoje = refeicoes
    .filter((r) => new Date(r.criado_em).toDateString() === hoje)
    .reduce((soma, r) => soma + (Number(r.calorias_est) || 0), 0);

  return (
    <div className="min-h-screen pb-12">
      <header className="bg-zinc-900 text-white px-4 pb-3 pt-[calc(0.75rem+var(--safe-area-inset-top,env(safe-area-inset-top)))] border-b-4 border-red-600 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block truncate text-[10px] font-mono text-red-400">{user.email}</span>
          <h1 className="font-black">NUTRIPLATE LOG</h1>
        </div>
        <button type="button" onClick={signOut} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-red-600 text-xs font-bold">
          Sair
        </button>
      </header>

      <main className="max-w-xl mx-auto p-4 space-y-5">
        <div className="flex items-baseline justify-between bg-white border border-zinc-300 rounded-xl px-4 py-3">
          <span className="text-xs font-bold uppercase text-zinc-600">Calorias de hoje</span>
          <strong className="text-2xl font-black text-red-600">{totalHoje} kcal</strong>
        </div>

        {aviso && <p role="status" className="p-3 rounded-xl border border-zinc-900 bg-white text-xs font-semibold">{aviso}</p>}

        <RefeicaoForm key={editando?.id ?? versaoForm} editando={editando} onSalvar={salvar} onCancelar={limparForm} />

        <section className="space-y-3">
          <h3 className="font-black text-sm uppercase text-zinc-700">Histórico ({refeicoes.length})</h3>
          {carregando && <p className="text-xs font-mono text-zinc-500">Carregando...</p>}
          {!carregando && refeicoes.length === 0 && (
            <p className="text-xs text-zinc-500">Nenhuma refeição ainda. Registre a primeira acima.</p>
          )}
          {refeicoes.map((r) => (
            <RefeicaoCard key={r.id} refeicao={r} onEditar={editar} onExcluir={excluir} />
          ))}
        </section>
      </main>
    </div>
  );
}
