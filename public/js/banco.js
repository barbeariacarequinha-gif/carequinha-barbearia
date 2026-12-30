/* Conversa com o banco: carrega, junta e atualiza em tempo real */
'use strict';

const SB = supabase.createClient(BANCO.url, BANCO.chave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'carequinha-login' } });
const BRUTO = {};                                       // o que veio do banco, tabela por tabela
const tudo = async (t, f = q => q) => {                 // o banco entrega de mil em mil
  let r = []; for (let i = 0; ; i += 1000) { const { data, error } = await f(SB.from(t).select('*')).range(i, i + 999); if (error) throw error; r = r.concat(data); if (data.length < 1000) return r; }
};
const desde = () => { const d = agoraD(); return iso(new Date(d.getFullYear(), d.getMonth() - 2, 1)); };
const TABS = {
  equipe: q => q.order('ordem').order('id'), comissao_regra: q => q.order('barbeiro_id'), config: q => q.order('id'), servicos: q => q.order('ordem').order('id'), planos: q => q.order('ordem').order('id'), mensagens: q => q.order('ordem').order('id'), ofertas: q => q.order('criado_em').order('id'), chamados: q => q.gte('dia', soma(hoje(), -31)).order('dia').order('id'), feitos: null, metas: q => q.order('id'), fotos_corte: q => q.order('criado_em', { ascending: false }).order('id'),
  produtos: q => q.order('nome').order('id'), clientes_resumo: q => q.order('nome').order('id'), assinaturas: q => q.order('criado_em', { ascending: false }).order('id'),
  agenda: q => q.gte('dia', desde()).order('dia').order('ini').order('id'), almoco_livre: q => q.gte('dia', desde()).order('dia').order('barbeiro_id'),
  movimentos: q => q.gte('dia', desde()).order('criado_em', { ascending: false }).order('id'), comissoes_pagas: q => q.order('pago_em').order('id')
};
const feitosJa = async () => { const { data, error } = await SB.rpc('servicos_feitos'); if (error) throw error; return data || {}; };
async function atual(...ts) { const l = ts.length ? ts : Object.keys(TABS), r = await Promise.all(l.map(t => t === 'feitos' ? feitosJa() : tudo(t, TABS[t]))); l.forEach((t, i) => { BRUTO[t] = r[i]; }); monta(); }

function monta() {                                      // tabelas do banco -> o jeito que as telas usam
  const B = BRUTO, regra = {}, nome = {}; B.comissao_regra.forEach(r => { regra[r.barbeiro_id] = r; }); Object.assign(HORA, B.config[0]?.horario); aplicaCor(B.config[0]?.cor);
  S.metas = {}; B.metas.forEach(m => { S.metas[m.barbeiro_id || 'casa'] = +m.valor; }); S.fot = {}; B.fotos_corte.forEach(f => { (S.fot[f.cliente_id] ||= []).push({ id: f.id, cid: f.cliente_id, p: f.barbeiro_id, arq: f.arquivo, dia: f.dia }); }); S.feitos = B.feitos; S.ofe = B.ofertas.map(o => ({ id: o.id, svc: o.servico_id, quem: o.quem, dias: o.dias, txt: o.texto })); S.cham = {}; B.chamados.forEach(c => { S.cham[c.cliente_id + '|' + c.motivo] = c.dia; });
  S.eq = B.equipe.map(e => ({ id: e.id, nome: e.nome, papel: e.funcao, papelA: e.papel, login: !!e.user_id, foto: e.foto || '', cCorte: +(regra[e.id]?.corte || 0), cPlano: +(regra[e.id]?.plano || 0), comissao: +(regra[e.id]?.corte || 0) + +(regra[e.id]?.plano || 0) > 0, almoco: e.almoco_ini == null ? null : [e.almoco_ini, e.almoco_fim], on: e.ativo }));
  S.svc = B.servicos.map(s => ({ id: s.id, nome: s.nome, cat: s.cat, preco: +s.preco, dur: s.dur, img: (s.img || 'img/icone.png').replace(/^(img\/s-\w+\.jpg)$/, '$1?v=3'), on: s.ativo }));
  S.planos = B.planos.map(p => ({ id: p.id, nome: p.nome, preco: +p.preco, usos: p.usos, inc: p.inc, dias: p.dias, on: p.ativo }));
  S.cl = B.clientes_resumo.map(c => { nome[c.id] = c; S.obs[c.id] = c.nota; return { cid: c.id, cli: c.nome, zap: c.zap || '', vis: c.visitas, gasto: +c.gasto, ult: c.ultima || '' }; });
  S.plAss = {}; B.assinaturas.forEach(a => { S.plAss['as:' + a.id] = { id: 'as:' + a.id, nome: a.nome, preco: +a.preco, usos: a.usos, inc: a.inc, dias: a.dias }; });
  S.ass = B.assinaturas.filter(a => a.status === 'ativa').map(a => ({ id: a.id, cid: a.cliente_id, cli: nome[a.cliente_id]?.nome || 'Cliente', zap: nome[a.cliente_id]?.zap || '', plano: 'as:' + a.id, pid: a.plano_id, us: a.usados, desde: a.desde, vence: a.vence, st: 'ativo' }));
  S.ag = []; S.marc = []; S.cad = {}; S.eq.forEach(e => { S.cad[e.id] = null; });
  B.agenda.forEach(a => {
    const x = { id: a.id, p: a.barbeiro_id, dia: a.dia, ini: a.ini, dur: a.dur, cid: a.cliente_id, cli: nome[a.cliente_id]?.nome || 'Cliente', zap: nome[a.cliente_id]?.zap || '', svc: a.servicos, plano: a.assinatura_id ? 'as:' + a.assinatura_id : null };
    if (a.status === 'ok' || a.status === 'falta') S.ag.push(Object.assign(x, { st: a.status, valor: +a.valor, forma: a.forma, cs: +a.com_corte, cp: +a.com_plano }));
    else if (a.status === 'cadeira') { const d = new Date(a.iniciado_em); S.cad[a.barbeiro_id] = Object.assign(x, { real: d.getHours() * 60 + d.getMinutes() }); }
    else S.marc.push(Object.assign(x, a.status === 'bloqueio' ? { st: 'bloq', cli: a.motivo || 'Bloqueado' } : { st: 'marc' }));
  });
  S.livres = {}; B.almoco_livre.forEach(l => { S.livres[l.dia + l.barbeiro_id] = 1; });
  S.prod = B.produtos.filter(p => p.tipo === 'venda').map(p => ({ id: p.id, nome: p.nome, det: p.det, preco: +p.valor, est: p.estoque, foto: p.foto || '', on: p.ativo }));
  S.uso = B.produtos.filter(p => p.tipo !== 'venda').map(p => ({ id: p.id, nome: p.nome, tipo: p.tipo, valor: +p.valor, est: p.estoque, foto: p.foto || '' }));
  S.mov = B.movimentos.map(m => ({ id: m.id, t: m.tipo, dia: m.dia, d: m.descricao, v: +m.valor, forma: m.forma, cat: m.cat, o: m.origem }));
  S.fech = {}; B.comissoes_pagas.forEach(c => { const k = c.mes + c.barbeiro_id; S.fech[k] = (S.fech[k] || 0) + +c.valor; });
  S.msg = B.mensagens.map(m => ({ id: m.id, nome: m.nome, quando: m.quando, txt: m.texto }));
}

/* grava, confere se gravou e recarrega só o que mudou */
async function grava(pedido, ...ts) { const { data, error } = await pedido; if (error) throw error; if (Array.isArray(data) && !data.length) throw { code: '42501' }; await atual(...ts); return data; }
function motivo(e) {
  if (e?.code === '23P01') return 'Esse horário acabou de ser ocupado'; if (e?.code === '23505') return /cadeira/.test(e.message) ? 'Já tem alguém na cadeira' : 'Esse número já está cadastrado';
  if (e?.code === 'P0001') return e.message; if (e?.code === '42501') return /^(Só|Sem)/.test(e.message || '') ? e.message : 'Você não tem permissão para isso';
  if (e?.code === '23514') return 'Confira os dados e tente de novo'; if (e?.code === '23503') return 'Esse cadastro está em uso'; if (/fetch|network|load failed/i.test(e?.message || '')) return 'Sem internet. Nada foi salvo'; return 'Não deu para salvar. Tente de novo';
}

/* tempo real: o que um celular faz aparece nos outros e na TV */
let canal, tEspera; const mudou = new Set();
const QUEM = { clientes: ['clientes_resumo'], agenda: ['agenda', 'clientes_resumo', 'feitos'] };
function aoVivo() {
  if (canal) SB.removeChannel(canal); canal = SB.channel('painel');
  ['agenda', 'clientes', 'assinaturas', 'equipe', 'config', 'almoco_livre', 'produtos', 'movimentos', 'servicos', 'planos', 'comissoes_pagas', 'comissao_regra', 'ofertas', 'chamados', 'metas', 'fotos_corte'].forEach(t => canal.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => { (QUEM[t] || [t]).forEach(x => mudou.add(x)); clearTimeout(tEspera); tEspera = setTimeout(busca, 500); }));
  canal.subscribe();
}
async function busca() {
  if (document.activeElement?.matches('input,textarea,select')) { tEspera = setTimeout(busca, 2000); return; }
  const l = [...mudou]; mudou.clear(); if (!l.length || !S.eu) return; try { await atual(...l); pinta(''); } catch { l.forEach(x => mudou.add(x)); }
}

/* fotos do corte: o balde é fechado, então cada foto precisa de um endereço que vence */
const URLF = {}, pedindo = new Set();
const urlF = arq => URLF[arq]?.ate > Date.now() ? URLF[arq].u : '';
async function buscaFotos(cid) {
  const l = (S.fot[cid] || []).map(f => f.arq).filter(a => !urlF(a)); if (!l.length || pedindo.has(cid)) return; pedindo.add(cid);
  const { data } = await SB.storage.from('cortes').createSignedUrls(l, 21600).catch(() => ({})); data?.forEach(d => { if (d.signedUrl) URLF[d.path] = { u: d.signedUrl, ate: Date.now() + 18000000 }; });
  setTimeout(() => pedindo.delete(cid), data ? 0 : 15000); if (data && S.t.sh && !document.activeElement?.matches('input,textarea,select')) pinta('');
}
async function guardaCorte(cid, blob) {
  const arquivo = crypto.randomUUID() + '.jpg', up = await SB.storage.from('cortes').upload(arquivo, blob, { contentType: 'image/jpeg' }); if (up.error) throw up.error;
  const { error } = await SB.from('fotos_corte').insert({ cliente_id: cid, arquivo }); if (error) { SB.storage.from('cortes').remove([arquivo]); throw error; } await atual('fotos_corte');
}
