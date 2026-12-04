import { useState } from 'react';
import { Camera, MapPin } from 'lucide-react';
import { capturarFotoNativa, obterCoordenadasGPS } from '../services/nativeHardware';

const TIPOS = ['Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Ceia'];
const LOCAIS = ['Casa', 'Restaurante', 'Outro'];

/** Formulário usado tanto para criar quanto para editar (prop `editando`) */
export default function RefeicaoForm({ editando, onSalvar, onCancelar }) {
  const [tipo, setTipo] = useState(editando?.tipo_refeicao ?? 'Almoço');
  const [calorias, setCalorias] = useState(editando?.calorias_est ?? '');
  const [local, setLocal] = useState(editando?.local_refeicao ?? 'Casa');
  const [foto, setFoto] = useState(null);
  const [coords, setCoords] = useState(null);
  const [status, setStatus] = useState('');
  const [salvando, setSalvando] = useState(false);

  const preview = foto?.dataUrl ?? editando?.foto_url;
  const posicao = coords ?? editando;

  const tirarFoto = async () => {
    try {
      setStatus('');
      setFoto(await capturarFotoNativa());
    } catch (err) {
      if (!/cancel/i.test(err.message)) setStatus('Erro na câmera: ' + err.message);
    }
  };

  const pegarGPS = async () => {
    try {
      setStatus('Obtendo localização...');
      const pos = await obterCoordenadasGPS();
      setCoords(pos);
      setStatus(`GPS capturado (precisão de ${pos.accuracy} m).`);
    } catch (err) {
      setStatus('Erro no GPS: ' + (err.message || 'verifique se a localização está ativada.'));
    }
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!editando && (!foto || !coords)) {
      setStatus('Capture a foto e a localização antes de salvar.');
      return;
    }
    setSalvando(true);
    setStatus('Sincronizando...');
    try {
      await onSalvar(
        { tipo_refeicao: tipo, calorias_est: String(calorias), local_refeicao: local },
        foto,
        coords,
      );
    } catch (err) {
      setStatus('Falha ao salvar: ' + err.message);
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="bg-white border-2 border-zinc-900 rounded-2xl p-5 shadow-md space-y-4">
      <h2 className="font-black uppercase border-b border-zinc-200 pb-2">
        {editando ? 'Editar refeição' : 'Nova refeição'}
      </h2>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="tipo" className="rotulo">Refeição</label>
          <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className="campo">
            {TIPOS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="calorias" className="rotulo">Calorias (kcal)</label>
          <input id="calorias" type="number" inputMode="numeric" min="0" max="10000" required
            value={calorias} onChange={(e) => setCalorias(e.target.value)} placeholder="Ex: 550" className="campo" />
        </div>
      </div>

      <fieldset>
        <legend className="rotulo">Onde você comeu?</legend>
        <div className="grid grid-cols-3 gap-2">
          {LOCAIS.map((l) => (
            <button key={l} type="button" aria-pressed={local === l} onClick={() => setLocal(l)}
              className={`py-2 rounded-xl border text-xs font-bold ${
                local === l ? 'bg-zinc-900 border-zinc-900 text-white' : 'bg-[#F3F5F8] border-zinc-300'
              }`}>
              {l}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={tirarFoto}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-900 text-white font-bold text-xs uppercase">
          <Camera size={16} /> {preview ? 'Trocar foto' : 'Tirar foto'}
        </button>
        <button type="button" onClick={pegarGPS}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-700 text-white font-bold text-xs uppercase">
          <MapPin size={16} /> {posicao ? 'Atualizar GPS' : 'Capturar GPS'}
        </button>
      </div>

      {preview && (
        <img src={preview} alt="Foto do prato" className="w-full max-h-64 object-cover rounded-xl border-2 border-zinc-900" />
      )}

      {posicao && (
        <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-zinc-100 rounded-xl p-3">
          <span>LAT: <strong>{posicao.latitude.toFixed(6)}</strong></span>
          <span>LON: <strong>{posicao.longitude.toFixed(6)}</strong></span>
        </div>
      )}

      {status && (
        <p role="status" className="p-3 rounded-xl bg-zinc-900 text-white text-xs font-mono">{status}</p>
      )}

      <button type="submit" disabled={salvando}
        className="w-full py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-sm uppercase disabled:opacity-50">
        {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Registrar refeição'}
      </button>
      {editando && (
        <button type="button" onClick={onCancelar} disabled={salvando} className="w-full text-xs font-bold underline">
          Cancelar edição
        </button>
      )}
    </form>
  );
}
