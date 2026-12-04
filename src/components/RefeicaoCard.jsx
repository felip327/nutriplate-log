export default function RefeicaoCard({ refeicao, onEditar, onExcluir }) {
  const mapa = `https://www.google.com/maps?q=${refeicao.latitude},${refeicao.longitude}`;

  return (
    <article className="bg-white border border-zinc-300 rounded-xl p-3 flex gap-3 shadow-sm">
      <img src={refeicao.foto_url} alt={refeicao.tipo_refeicao}
        className="w-24 h-24 shrink-0 object-cover rounded-lg bg-zinc-200" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-black">{refeicao.tipo_refeicao}</h4>
          <span className="shrink-0 px-2 py-0.5 rounded bg-zinc-900 text-white text-[11px] font-mono font-bold">
            {refeicao.calorias_est} kcal
          </span>
        </div>
        <p className="text-xs text-zinc-600">
          {refeicao.local_refeicao} · {new Date(refeicao.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
        </p>
        <a href={mapa} target="_blank" rel="noreferrer" className="block text-[11px] font-mono text-zinc-500 underline mt-1">
          {refeicao.latitude.toFixed(5)}, {refeicao.longitude.toFixed(5)}
        </a>
        <div className="mt-2 flex justify-end gap-4 text-xs font-bold">
          <button type="button" onClick={() => onEditar(refeicao)} className="hover:underline">Editar</button>
          <button type="button" onClick={() => onExcluir(refeicao)} className="text-red-600 hover:underline">Excluir</button>
        </div>
      </div>
    </article>
  );
}
