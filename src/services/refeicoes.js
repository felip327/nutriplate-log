// CRUD da tabela refeicoes_diario + arquivos do bucket pratos-nutricao
import { supabase } from '../lib/supabase';

const TABELA = 'refeicoes_diario';
const BUCKET = 'pratos-nutricao';

async function enviarFoto(userId, foto) {
  const caminho = `${userId}/${Date.now()}.${foto.format}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(caminho, foto.blob, { contentType: `image/${foto.format}` });
  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(caminho);
  return { caminho, url: data.publicUrl };
}

async function apagarFoto(caminho) {
  if (!caminho) return;
  const { error } = await supabase.storage.from(BUCKET).remove([caminho]);
  if (error) console.warn('Não foi possível apagar a foto:', error);
}

const caminhoDaUrl = (url) => url?.split(`/${BUCKET}/`)[1];

// READ
export async function listarRefeicoes(userId) {
  const { data, error } = await supabase
    .from(TABELA)
    .select('*')
    .eq('user_id', userId)
    .order('criado_em', { ascending: false });
  if (error) throw error;
  return data;
}

// CREATE
export async function criarRefeicao(userId, campos, foto, coords) {
  const { caminho, url } = await enviarFoto(userId, foto);
  const { error } = await supabase.from(TABELA).insert({
    user_id: userId,
    ...campos,
    foto_url: url,
    latitude: coords.latitude,
    longitude: coords.longitude,
  });
  if (error) {
    await apagarFoto(caminho); // não deixa arquivo órfão no bucket
    throw error;
  }
}

// UPDATE (foto e GPS só mudam se forem capturados de novo)
export async function atualizarRefeicao(original, campos, foto, coords) {
  const alteracoes = { ...campos };
  let nova = null;

  if (foto) {
    nova = await enviarFoto(original.user_id, foto);
    alteracoes.foto_url = nova.url;
  }
  if (coords) {
    alteracoes.latitude = coords.latitude;
    alteracoes.longitude = coords.longitude;
  }

  const { error } = await supabase
    .from(TABELA)
    .update(alteracoes)
    .eq('id', original.id)
    .select()
    .single();

  if (error) {
    await apagarFoto(nova?.caminho);
    throw error;
  }
  if (nova) await apagarFoto(caminhoDaUrl(original.foto_url));
}

// DELETE
export async function excluirRefeicao(refeicao) {
  const { error } = await supabase.from(TABELA).delete().eq('id', refeicao.id);
  if (error) throw error;
  await apagarFoto(caminhoDaUrl(refeicao.foto_url));
}
