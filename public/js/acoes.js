/* Ações que gravam no banco */
'use strict';

const feito = m => { S.t.sh = null; aviso(m); };
const pid = pl => pl ? pl.slice(3) : null;             // 'as:<id>' -> id da assinatura
async function clienteDe(f) {                           // acha o cliente do formulário ou cadastra
  const z = dig(f.zap), n = f.nome.trim(), j = (f.pick && cliId(f.cid)) || cliZap(z) || (!z && S.cl.find(c => !c.zap && simples(c.cli) === simples(n))); if (j) return j.cid;
  const { data, error } = await SB.from('clientes').insert({ nome: n, zap: z || null }).select('id').single(); if (error) throw error; return data.id;
}
const confereCli = (f, precisa) => { const z = dig(f.zap); if (f.nome.trim().length < 2) return erro('Escreva o nome', 'f-nome'); if ((precisa || z) && z.length < 10) return erro('Confira o WhatsApp com DDD', 'f-zap'); return true; };
const muda = (t, id, d) => SB.from(t).update(d).eq('id', id).select('id');

async function bloqueia(p, dia, ini, fim, mot) {
  const o = ocup(p, dia).find(x => x.t !== 'bloq' && bate(ini, fim, x.ini, x.fim)); if (o) return erro(pri(o.x.cli) + ' está nesse horário, às ' + hm(o.ini));
  const velhos = S.marc.filter(m => m.st === 'bloq' && m.p === p && m.dia === dia && bate(ini, fim, m.ini, m.ini + m.dur)).map(m => m.id); if (velhos.length) { const { error } = await SB.from('agenda').delete().in('id', velhos); if (error) throw error; }
  await grava(SB.from('agenda').insert({ barbeiro_id: p, dia, ini, dur: fim - ini, status: 'bloqueio', motivo: mot || 'Bloqueado' }), 'agenda'); return true;
}
async function mudaServ(a, f) {                         // troca serviços de quem está marcado, conferindo se cabe
  const g = { ...a, svc: a.svc.slice() }; f(g); const n = durS(g), cad = Object.values(S.cad).includes(a), dur = n > a.dur && !cabe(a.p, a.dia, a.ini, n, a.id) ? (cad ? a.dur : 0) : n; if (!dur) return erro('Falta tempo antes do próximo cliente');
  await grava(muda('agenda', a.id, { servicos: g.svc, assinatura_id: pid(g.plano), dur }), 'agenda');
}

Object.assign(AT, {
  /* agenda */
  tmarcaok: async v => {
    const { p, dia, ini } = horaSh(v), f = S.t.f; if (!confereCli(f)) return false; const pd = pedido1(f); if (!pd.svc.length && !pd.plano) return erro('Escolha o serviço'); const dur = durS(pd); if (!cabe(p, dia, ini, dur)) return erro('Falta tempo nesse horário');
    const cid = await clienteDe(f), [r] = await grava(SB.from('agenda').insert({ barbeiro_id: p, dia, ini, dur, cliente_id: cid, servicos: pd.svc, assinatura_id: pid(pd.plano) }).select('id'), 'agenda', 'clientes_resumo'); S.t.novo = r.id; const a = acha(r.id);
    if (a.zap && !(dia === hoje() && ini <= agora() + 30)) abre('avisa', r.id); else feito(`${pri(a.cli)} marcado às ${hm(ini)}`);
  },
  tbaqui: async v => { const { p, dia, ini } = horaSh(v); if (!await bloqueia(p, dia, ini, Math.min(ini + 30, horaDe(dia)[1]), '')) return false; feito('Horário bloqueado'); },
  tbok: async () => { const { p, b } = blocoB(), de = +b.de, ate = +b.ate, dia = b.dia; if (!await bloqueia(p, dia, de, ate, (b.mot || '').trim())) return false; S.t.b = { dia }; feito('Bloqueado das ' + hm(de) + ' às ' + hm(ate)); },
  tbdiatodo: async () => { const { p, b, h } = blocoB(), dia = b.dia; if (!await bloqueia(p, dia, h[0], h[1], (b.mot || '').trim() || 'Dia inteiro')) return false; feito(cap(diaTxt(dia)) + ' bloqueado'); },
  tlibera: async v => { if (v.startsWith('al|')) { const [, dia, barbeiro_id] = v.split('|'); await grava(SB.from('almoco_livre').insert({ dia, barbeiro_id }), 'almoco_livre'); } else await grava(SB.from('agenda').delete().eq('id', v).select('id'), 'agenda'); feito('Horário liberado'); },
  talm: async v => { const p = prof(v); await grava(muda('equipe', v, p.almoco ? { almoco_ini: null, almoco_fim: null } : { almoco_ini: 720, almoco_fim: 780 }), 'equipe'); },
  tcomeca: async v => { const n = pri(acha(v).cli); const c = acha(v).cid; await grava(SB.rpc('iniciar_atendimento', { p_id: v }), 'agenda'); if (ofertasDe(c).length) abre('oferece', v); else feito(n + ' está na cadeira'); },
  tofpoe: async v => { const n = svc(v).nome; if (await mudaServ(acha(S.t.sh.v), g => { g.svc.push(v); }) === false) return false; if (!ofertasDe(acha(S.t.sh.v).cid).length) S.t.sh = null; aviso(n + ' entrou no atendimento'); },
  tpaga: async forma => { const a = S.cad[S.t.sh.v], v = totP(a.svc); await grava(SB.rpc('finalizar_atendimento', { p_id: a.id, p_forma: v ? forma : null }), 'agenda', 'assinaturas', 'clientes_resumo', 'feitos'); feito(v ? din(v) + ' no caixa' : 'Descontado do plano'); },
  tfaltou: async v => { await grava(SB.rpc('anotar_falta', { p_id: v }), 'agenda'); feito('Falta anotada'); },
  tdesfaz: async v => { await grava(SB.rpc('desfazer_atendimento', { p_id: v }), 'agenda', 'assinaturas', 'clientes_resumo', 'feitos'); feito('Desfeito, voltou para marcado'); },
  tdesm: async v => { const n = pri(acha(v).cli); await grava(SB.from('agenda').delete().eq('id', v).select('id'), 'agenda'); feito('Horário de ' + n + ' desmarcado'); },
  tmudaok: async v => { const a = acha(S.t.sh.v), f = S.t.f, dia = f.dia, p = f.p; await grava(muda('agenda', a.id, { dia, barbeiro_id: p, ini: +v }), 'agenda'); S.t.novo = a.id; S.t.dia = dia === hoje() ? null : dia; S.t.ver = p; feito(`${pri(a.cli)} passou para ${hm(+v)}`); },
  ttira: v => { const a = acha(S.t.sh.v); return mudaServ(a, g => { g.svc = g.svc.filter(i => i !== v); }); }, tpoe: v => mudaServ(acha(S.t.sh.v), g => { g.svc.push(v); }),
  tplp: () => { const a = acha(S.t.sh.v), u = usoPl(assDe(a), a.dia, a.id); return mudaServ(a, g => { g.plano = u; const n = plano(u).inc; g.svc = g.svc.filter(i => !n.includes(i)); }); },
  tplx: () => mudaServ(acha(S.t.sh.v), g => { const n = plano(g.plano).inc; g.plano = null; if (!g.svc.length) g.svc = n.slice(); }),

  /* clientes e planos */
  tcliok: async v => {
    const f = S.t.f, z = dig(f.zap), nome = f.nome.trim(); if (!confereCli(f, true)) return false; const j = cliZap(z); if (j) { abre('hist', j.cid); aviso('Esse número já é de ' + j.cli); return; }
    const [c] = await grava(SB.from('clientes').insert({ nome, zap: z, nota: f.nota.trim() }).select('id'), 'clientes_resumo'); S.t.q = ''; if (v === 'marca') return AT.tmarcacli(c.id); abre('hist', c.id); aviso(pri(nome) + ' cadastrado');
  },
  tassok: async () => { const f = S.t.f; if (!confereCli(f, true)) return false; if (!f.plano) return erro('Cadastre um plano antes'); const cid = await clienteDe(f); await grava(SB.rpc('assinar_plano', { p_cliente: cid, p_plano: f.plano, p_forma: f.forma }), 'assinaturas', 'movimentos', 'clientes_resumo'); abre('hist', cid); aviso('Plano ativo'); },
  tplok: async v => {
    const f = S.t.f, preco = numero(f.preco), usos = Math.round(numero(f.usos)); if (f.nome.trim().length < 3) return erro('Dê um nome ao plano', 'f-nome'); if (preco <= 0) return erro('Coloque o preço', 'f-preco'); if (usos < 1 || usos > 31) return erro('Usos de 1 a 31', 'f-usos'); if (!f.svc.length) return erro('Escolha o que está incluso'); if (!f.dias.length) return erro('Escolha os dias que vale');
    const d = { nome: f.nome.trim(), preco, usos, inc: f.svc, dias: f.dias }; await grava(v ? muda('planos', v, d) : SB.from('planos').insert(d), 'planos'); feito('Plano salvo');
  },
  tplon: async v => { await grava(muda('planos', v, { ativo: !plano(v).on }), 'planos'); S.t.sh = null; },

  /* catálogo, estoque e caixa */
  tsvok: async v => { const f = S.t.f, preco = numero(f.preco), dur = Math.round(numero(f.dur)); if (f.nome.trim().length < 2) return erro('Escreva o nome', 'f-nome'); if (preco <= 0) return erro('Coloque o preço', 'f-preco'); if (dur < 5 || dur > 300) return erro('Minutos de 5 a 300', 'f-dur'); const d = { nome: f.nome.trim(), preco, dur, cat: f.cat }; await grava(v ? muda('servicos', v, d) : SB.from('servicos').insert(d), 'servicos'); feito('Serviço salvo'); },
  tsvon: async v => { await grava(muda('servicos', v, { ativo: !svc(v).on }), 'servicos'); S.t.sh = null; },
  tpook: async v => { const f = S.t.f, valor = numero(f.preco), estoque = Math.round(numero(f.est)); if (f.nome.trim().length < 2) return erro('Escreva o nome', 'f-nome'); if (valor <= 0) return erro('Coloque o preço', 'f-preco'); if (estoque < 0) return erro('Confira o estoque', 'f-est'); const d = { nome: f.nome.trim(), det: f.det.trim(), foto: f.foto || null, valor, estoque, tipo: 'venda' }; await grava(v ? muda('produtos', v, d) : SB.from('produtos').insert(d), 'produtos'); feito('Produto salvo'); },
  tpoon: async v => { await grava(muda('produtos', v, { ativo: !S.prod.find(p => p.id === v).on }), 'produtos'); S.t.sh = null; },
  tusok: async v => { const f = S.t.f, estoque = Math.round(numero(f.est)); if (f.nome.trim().length < 2) return erro('Escreva o nome', 'f-nome'); if (estoque < 0) return erro('Confira a quantidade', 'f-est'); const d = { nome: f.nome.trim(), tipo: f.tipo, foto: f.foto || null, estoque, valor: Math.max(0, numero(f.valor)) }; await grava(v ? muda('produtos', v, d) : SB.from('produtos').insert(d), 'produtos'); feito('Item salvo'); },
  tusx: async v => { await grava(SB.from('produtos').delete().eq('id', v).select('id'), 'produtos'); feito('Item excluído'); },
  test: async v => { const [i, n] = v.split('|'), p = [...S.prod, ...S.uso].find(x => x.id === i); await grava(muda('produtos', i, { estoque: Math.max(0, p.est + +n) }), 'produtos'); },
  tvendeok: async () => { const f = S.t.f, p = S.prod.find(x => x.id === f.p), t = p.preco * f.q; await grava(SB.rpc('vender_produto', { p_produto: f.p, p_qtd: f.q, p_forma: f.forma }), 'produtos', 'movimentos'); feito(din(t) + ' no caixa'); },
  tmovok: async t => { const f = S.t.f, valor = numero(f.v); if (f.d.trim().length < 2) return erro('Escreva a descrição', 'f-d'); if (valor <= 0) return erro('Coloque o valor', 'f-v'); await grava(SB.from('movimentos').insert({ tipo: t, dia: hoje(), descricao: f.d.trim(), valor, forma: f.forma, cat: t === 'e' ? 'Avulso' : 'Despesa' }), 'movimentos'); feito('Lançado no caixa'); },
  tapmovok: async v => { await grava(SB.from('movimentos').delete().eq('id', v).select('id'), 'movimentos'); feito('Lançamento apagado'); },
  tpgcom: async v => { const t = await grava(SB.rpc('pagar_comissao', { p_barbeiro: v, p_mes: hoje().slice(0, 7) }), 'comissoes_pagas', 'movimentos'); feito('Comissão de ' + din(+t) + ' paga e lançada'); },
  tmsgok: async v => { const texto = S.t.f.txt.trim(); if (texto.length < 5) return erro('A mensagem está vazia', 'f-txt'); await grava(muda('mensagens', v, { texto }), 'mensagens'); feito('Texto salvo'); },

  tofok: async v => {
    const f = S.t.f, dias = Math.round(numero(f.dias)), texto = f.txt.trim(); if (!f.svc.length) return erro('Escolha o que oferecer'); if (f.quem === 'tempo' && (dias < 7 || dias > 365)) return erro('Dias de 7 a 365', 'f-dias'); if (texto.length < 5) return erro('A mensagem está vazia', 'f-txt');
    if (S.ofe.some(o => o.id !== v && o.svc === f.svc[0] && o.quem === f.quem)) return erro('Já existe uma oferta igual a essa'); const d = { servico_id: f.svc[0], quem: f.quem, dias: f.quem === 'tempo' ? dias : 30, texto };
    await grava(v ? muda('ofertas', v, d) : SB.from('ofertas').insert(d).select('id'), 'ofertas'); feito('Oferta salva');
  },
  tofx: async v => { await grava(SB.from('ofertas').delete().eq('id', v).select('id'), 'ofertas'); feito('Oferta excluída'); },
  tcor: async v => { const antes = corAtual(); if (v === antes) return; aplicaCor(v); try { await grava(muda('config', 1, { cor: v }), 'config'); } catch (e) { aplicaCor(antes); throw e; } aviso('Cor trocada'); },

  tmetaok: async () => {
    const f = S.t.f, l = ['casa', ...S.eq.filter(temMeta).map(p => p.id)].map(k => ({ k, v: numero(f['m_' + k]), t: (f['m_' + k] || '').trim() })), ruim = l.find(x => x.t && !(x.v > 0)); if (ruim) return erro('Confira o valor', 'f-m_' + ruim.k);
    for (const x of l) { const b = x.k === 'casa' ? null : x.k, j = BRUTO.metas.find(m => m.barbeiro_id === b); if (!x.t && !j) continue; const { error } = await (!x.t ? SB.from('metas').delete().eq('id', j.id) : j ? SB.from('metas').update({ valor: x.v }).eq('id', j.id) : SB.from('metas').insert({ barbeiro_id: b, valor: x.v })); if (error) throw error; }
    await atual('metas'); feito('Meta salva');
  },
  tfotox: async v => { if (!S.t.f.certeza) { S.t.f.certeza = true; return; } const f = fotoId(v), d = S.t.sh.de?.sh; await grava(SB.from('fotos_corte').delete().eq('id', v).select('id'), 'fotos_corte'); SB.storage.from('cortes').remove([f.arq]).then(() => {}, () => {}); if (d) { S.t.sh = d; S.t.f = {}; } else abre('hist', f.cid); aviso('Foto apagada'); },

  /* equipe, horário e acesso */
  tprok: async v => {
    const f = S.t.f, corte = pct(f.cCorte), pl = pct(f.cPlano), novo = !v || !prof(v).login, dono = v && prof(v).papelA === 'dono', email = (f.email || '').trim().toLowerCase(); if (f.nome.trim().length < 2) return erro('Escreva o nome', 'f-nome'); if (corte === null) return erro('Coloque de 0 a 100', 'f-cCorte'); if (pl === null) return erro('Coloque de 0 a 100', 'f-cPlano');
    if (!dono && novo && (email || f.senha) && !/^\S+@\S+\.\S+$/.test(email)) return erro('Confira o e-mail', 'f-email'); if (!dono && (email || f.senha) && f.senha.length < 8) return erro('A senha precisa de 8 ou mais', 'f-senha');
    const d = { nome: f.nome.trim(), funcao: f.papel.trim() || 'Barbeiro' }; let id = v; if (v) { const { error } = await muda('equipe', v, d); if (error) throw error; } else { const { data, error } = await SB.from('equipe').insert(Object.assign(d, { almoco_ini: 720, almoco_fim: 780, ordem: S.eq.length + 1 })).select('id').single(); if (error) throw error; id = data.id; }
    await grava(SB.from('comissao_regra').upsert({ barbeiro_id: id, corte, plano: pl }), 'equipe', 'comissao_regra');
    if (!dono && f.senha) { const { data, error } = await SB.functions.invoke('criar-acesso', { body: { barbeiro_id: id, email, senha: f.senha } }); if (error || data?.erro) { feito(data?.erro || 'Salvei os dados, mas o acesso não. Tente de novo'); return; } await atual('equipe'); }
    feito('Equipe atualizada');
  },
  tpron: async v => { const p = prof(v); if (p.on && ativos().length < 2) return erro('Precisa de pelo menos um barbeiro'); if (p.on && S.cad[v]) return erro('Finalize o cliente da cadeira antes'); await grava(muda('equipe', v, { ativo: !p.on }), 'equipe'); },
  thoraok: async () => { const h = Object.fromEntries(DIAS7.map(w => [w, S.t.f[w]])); if (!DIAS7.some(w => h[w])) return erro('Deixe pelo menos um dia aberto'); await grava(muda('config', 1, { horario: h }), 'config'); feito('Horário da agenda atualizado'); },
  tsenhaok: async () => { const f = S.t.f; if (f.s1.length < 8) return erro('A senha precisa de 8 ou mais', 'f-s1'); if (f.s1 !== f.s2) return erro('As senhas estão diferentes', 'f-s2'); const { error } = await SB.auth.updateUser({ password: f.s1 }); if (error) return erro(/different/.test(error.message) ? 'Escolha uma senha diferente da atual' : 'Não deu para trocar. Entre de novo e tente'); feito('Senha trocada'); },
  tsair: async () => { S.eu = null; S.view = 'fora'; S.t.sh = null; pinta(''); if (canal) SB.removeChannel(canal); await SB.auth.signOut({ scope: 'local' }); Object.keys(BRUTO).forEach(k => delete BRUTO[k]); return false; }
});
async function guardaFoto(blob) { const n = crypto.randomUUID() + '.jpg', { error } = await SB.storage.from('fotos').upload(n, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }); if (error) throw error; return SB.storage.from('fotos').getPublicUrl(n).data.publicUrl; }
