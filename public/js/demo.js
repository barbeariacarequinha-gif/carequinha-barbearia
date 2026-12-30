/* App de exemplo usado em "Como usar": as telas são as de verdade, o banco é inventado e vive só na memória.
   Nada aqui fala com o Supabase. */
'use strict';
{
  const D = Date, d0 = new D(); while (d0.getDay() !== 3 || d0.getDate() < 10) d0.setDate(d0.getDate() - 1); d0.setHours(10, 12, 0, 0);   // sempre uma quarta, às 10:12
  let off = d0 - D.now(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } };
  const p2 = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), dia = n => { const d = new Date(d0); d.setDate(d.getDate() + n); return iso(d); };
  let T = {}, papel = 'dono', n = 0; const novo = () => 'x' + (++n), agora = () => new Date().toISOString(), arqs = {};
  const erro = (code, message) => Object.assign(new Error(message), { code });

  function semeia() {
    n = 0; const cor = (() => { try { return localStorage.getItem('carequinha-cor') || 'vermelho'; } catch { return 'vermelho'; } })();
    const NM = ['Rafael Alves', 'Diego Souza', 'Lucas Prado', 'Bruno Lima', 'Caio Melo', 'Mateus Reis', 'André Nunes', 'Felipe Rocha', 'Igor Santos', 'João Vitor', 'Paulo Henrique', 'Thiago Moura'];
    const PN = ['Alan', 'Breno', 'César', 'Danilo', 'Eduardo', 'Fábio', 'Gustavo', 'Heitor', 'Ivan', 'Jorge', 'Kauã', 'Leandro', 'Murilo'], SN = ['Costa', 'Barros', 'Teixeira', 'Borges']; SN.forEach((s, j) => PN.forEach((p, i) => NM.push(p + ' ' + SN[(i + j) % 4])));
    T = {
      equipe: [{ id: 'd', user_id: 'ud', papel: 'dono', nome: 'Carequinha', funcao: 'Dono e barbeiro', foto: 'img/care.jpg', almoco_ini: 720, almoco_fim: 780, ativo: true, ordem: 1 }, { id: 'g', user_id: 'ug', papel: 'func', nome: 'Gabriel', funcao: 'Barbeiro', foto: null, almoco_ini: 780, almoco_fim: 840, ativo: true, ordem: 2 }],
      comissao_regra: [{ barbeiro_id: 'd', corte: 0, plano: 0 }, { barbeiro_id: 'g', corte: 50, plano: 40 }],
      config: [{ id: 1, cor, horario: { 0: null, 1: [540, 1200], 2: [540, 1200], 3: [540, 1200], 4: [540, 1200], 5: [540, 1200], 6: [480, 1200] } }],
      servicos: [['corte', 'Corte', 'cb', 40, 30], ['barba', 'Barba', 'cb', 35, 30], ['bigode', 'Bigode', 'cb', 20, 10], ['sobr', 'Sobrancelha', 'cu', 13, 10], ['nasal', 'Depilação nasal', 'cu', 13, 10], ['hidra', 'Hidratação', 'cu', 25, 15], ['selagem', 'Selagem', 'tr', 90, 60], ['luzes', 'Luzes', 'tr', 110, 90], ['platinado', 'Platinado', 'tr', 140, 120]].map(([id, nome, cat, preco, dur], ordem) => ({ id, nome, cat, preco, dur, img: `img/s-${id}.jpg`, ativo: true, ordem })),
      planos: [['p1', 'Corte', 120, ['corte']], ['p2', 'Barba', 90, ['barba']], ['p3', 'Corte e barba', 150, ['corte', 'barba']], ['p4', 'Corte, barba e sobrancelha', 180, ['corte', 'barba', 'sobr']]].map(([id, nome, preco, inc], ordem) => ({ id, nome, preco, usos: 4, inc, dias: [1, 2, 3, 4], ativo: true, ordem })),
      mensagens: [['marcou', 'Horário marcado', 'Depois de marcar na agenda', '{nome}, seu horário na Carequinha está marcado: {dia}, às {hora}, com {barbeiro}. Se não puder vir, avise por aqui.'], ['antes', 'Lembrete do horário', 'No dia do atendimento', '{nome}, passando para lembrar do seu horário na Carequinha: {dia}, às {hora}. Te espero!'], ['plano', 'Renovar o plano', 'Quando os usos estão acabando', '{nome}, seu plano na Carequinha está acabando. Quer renovar para o próximo mês?'], ['clube', 'Oferecer um plano', 'Para quem vem sempre', '{nome}, você vem sempre na Carequinha! Com um plano mensal sai mais em conta. Quer que eu te explique?'], ['volta', 'Cliente sumido', 'Mais de 30 dias sem vir', '{nome}, já faz um tempo desde o seu último corte. Quer que eu separe um horário para você esta semana?']].map(([id, nome, quando, texto], ordem) => ({ id, nome, quando, texto, ordem })),
      clientes: NM.map((nome, i) => ({ id: 'c' + i, nome, zap: '6499999' + String(1001 + i * 7), nota: i ? '' : 'Máquina 1 na lateral, tesoura em cima' })),
      assinaturas: [], agenda: [], almoco_livre: [], movimentos: [], comissoes_pagas: [], chamados: [], fotos_corte: [{ id: 'f1', cliente_id: 'c0', barbeiro_id: 'd', arquivo: 'a.jpg', dia: dia(-14), criado_em: dia(-14) }, { id: 'f2', cliente_id: 'c8', barbeiro_id: 'g', arquivo: 'a.jpg', dia: dia(-16), criado_em: dia(-16) }],
      produtos: [['Pomada modeladora', 'venda', 35, 8], ['Óleo para barba', 'venda', 30, 5], ['Tesoura', 'fer', 0, 3], ['Lâmina', 'mat', 45, 20]].map(([nome, tipo, valor, estoque]) => ({ id: novo(), nome, tipo, det: '', valor, estoque, foto: null, ativo: true })),
      ofertas: [{ id: 'o1', servico_id: 'sobr', quem: 'nunca', dias: 30, texto: '{nome}, na próxima vez que vier na Carequinha, que tal fazer {servico} também? Fica {preco}. Quer que eu já deixe marcado?', criado_em: dia(-20) }],
      metas: [{ id: 'm1', barbeiro_id: null, valor: 15000 }, { id: 'm2', barbeiro_id: 'g', valor: 4500 }]
    };
    arqs['a.jpg'] = 'img/s-corte.jpg';
    const as = (c, p, us, ini) => { const q = T.planos.find(x => x.id === p); T.assinaturas.push({ id: 'as' + c, cliente_id: c, plano_id: p, nome: q.nome, preco: q.preco, usos: 4, inc: q.inc, dias: q.dias, usados: us, desde: dia(ini), vence: dia(ini + 30), forma: 'pix', status: 'ativa', criado_em: dia(ini) }); T.movimentos.push({ id: novo(), tipo: 'e', dia: dia(ini), descricao: 'Plano ' + q.nome.toLowerCase() + ', ' + NM[+c.slice(1)], valor: q.preco, forma: 'pix', cat: 'Plano', origem: 'plano', criado_em: dia(ini) }); };
    as('c2', 'p3', 3, -9); as('c3', 'p1', 1, -6);
    const S1 = ['corte'], CB = ['corte', 'barba'], ok = (b, d, ini, c, s, forma) => { const v = s.reduce((t, i) => t + T.servicos.find(x => x.id === i).preco, 0); T.agenda.push({ id: novo(), barbeiro_id: b, dia: dia(d), ini, dur: s.length * 30, status: 'ok', cliente_id: 'c' + c, servicos: s, assinatura_id: null, motivo: null, valor: v, forma, com_corte: b === 'g' ? v / 2 : 0, com_plano: 0 }); };
    for (let k = 1, i = 0; k < 62; k++) { const w = new Date(dia(-k) + 'T12:00').getDay(); if (!w) continue; ['d', 'g'].forEach((b, j) => [540, 600, 660, 870, 930, 990].slice(0, w > 4 ? 6 : 4).forEach((h, q) => { const VEM = [0, 1, 4, 6, 7, 8, 9, 11]; i++; const c = i % 7 ? 12 + i * 5 % (NM.length - 12) : VEM[(i / 7 | 0) % 8]; ok(b, -k, h, c, (i + q) % 3 ? S1 : CB, ['pix', 'cartao', 'pix', 'dinheiro'][(i + q) % 4]); })); }
    ok('d', -41, 1080, 5, CB, 'pix'); ok('g', -58, 1080, 5, S1, 'pix'); ok('d', -33, 1110, 10, ['corte', 'sobr'], 'pix');
    ok('d', 0, 540, 4, S1, 'pix'); ok('g', 0, 540, 7, CB, 'cartao');
    const mc = (b, ini, dur, c, s, a) => T.agenda.push({ id: 'h' + b + ini, barbeiro_id: b, dia: dia(0), ini, dur, status: 'marcado', cliente_id: 'c' + c, servicos: s, assinatura_id: a || null, motivo: null, valor: 0, forma: null, com_corte: 0, com_plano: 0 });
    mc('d', 600, 30, 0, S1); mc('d', 870, 60, 2, [], 'asc2'); mc('g', 600, 30, 8, S1); mc('g', 900, 30, 9, S1);
    [['s', -8, 'Aluguel', 900, 'Despesa'], ['s', -5, 'Energia', 210, 'Despesa'], ['e', -3, '2 Pomada modeladora', 70, 'Produto']].forEach(([tipo, d, descricao, valor, cat]) => T.movimentos.push({ id: novo(), tipo, dia: dia(d), descricao, valor, forma: 'pix', cat, origem: tipo === 's' ? 'manual' : 'produto', criado_em: dia(d) }));
  }
  const VISTA = { clientes_resumo: () => T.clientes.map(c => { const v = T.agenda.filter(a => a.cliente_id === c.id && a.status === 'ok'); return { ...c, visitas: v.length, gasto: v.reduce((t, a) => t + a.valor, 0), ultima: v.map(a => a.dia).sort().pop() || null }; }), metas: () => T.metas.filter(m => papel === 'dono' || m.barbeiro_id === 'g'), movimentos: () => papel === 'dono' ? T.movimentos : [] };
  const PADRAO = { agenda: () => ({ servicos: [], assinatura_id: null, motivo: null, valor: 0, forma: null, com_corte: 0, com_plano: 0, status: 'marcado' }), clientes: () => ({ zap: null, nota: '' }), movimentos: () => ({ origem: 'manual', criado_em: agora() }), produtos: () => ({ det: '', foto: null, ativo: true }), servicos: () => ({ ativo: true, ordem: 99, img: null }), planos: () => ({ ativo: true, ordem: 99 }), ofertas: () => ({ criado_em: agora() }), chamados: () => ({ dia: dia(0) }), fotos_corte: () => ({ dia: dia(0), criado_em: agora(), barbeiro_id: papel === 'dono' ? 'd' : 'g' }), equipe: () => ({ papel: 'func', ativo: true, user_id: null, foto: null }) };
  class Pedido {
    constructor(t) { this.t = t; this.f = []; this.op = 'ler'; this.o = []; }
    select() { this.volta = true; return this; } insert(d) { this.op = 'poe'; this.d = d; return this; } update(d) { this.op = 'muda'; this.d = d; return this; } delete() { this.op = 'tira'; return this; } upsert(d) { this.op = 'troca'; this.d = d; return this; }
    eq(k, v) { this.f.push(x => x[k] === v); return this; } gte(k, v) { this.f.push(x => x[k] >= v); return this; } in(k, l) { this.f.push(x => l.includes(x[k])); return this; }
    order(k, o) { this.o.push([k, o?.ascending === false ? -1 : 1]); return this; } range() { return this; } single() { this.um = true; return this; }
    faz() {
      const L = T[this.t], bate = x => this.f.every(f => f(x)); let r;
      if (this.op === 'ler') r = (VISTA[this.t]?.() || L).filter(bate).map(x => ({ ...x })).sort((a, b) => { for (const [k, s] of this.o) { if (a[k] < b[k]) return -s; if (a[k] > b[k]) return s; } return 0; });
      if (this.op === 'poe') r = [this.d].flat().map(d => { const x = { id: novo(), ...PADRAO[this.t]?.(), ...d }; L.push(x); return x; });
      if (this.op === 'muda') r = L.filter(bate).map(x => Object.assign(x, this.d));
      if (this.op === 'tira') { r = L.filter(bate); T[this.t] = L.filter(x => !r.includes(x)); }
      if (this.op === 'troca') { const k = Object.keys(this.d)[0], x = L.find(y => y[k] === this.d[k]); r = [x ? Object.assign(x, this.d) : (L.push(this.d), this.d)]; }
      return { data: this.op !== 'ler' && !this.volta ? null : this.um ? r[0] : r, error: null };
    }
    then(a, b) { return new Promise(s => setTimeout(() => s(this.faz()), 40)).then(a, b); }
  }
  const RPC = {
    servicos_feitos() { const m = {}; T.agenda.filter(a => a.status === 'ok').forEach(a => { const s = [...a.servicos, ...(T.assinaturas.find(x => x.id === a.assinatura_id)?.inc || [])]; s.forEach(i => { const c = m[a.cliente_id] ||= {}; if (!c[i] || c[i] < a.dia) c[i] = a.dia; }); }); return m; },
    iniciar_atendimento({ p_id }) { Object.assign(T.agenda.find(a => a.id === p_id), { status: 'cadeira', iniciado_em: agora() }); },
    finalizar_atendimento({ p_id, p_forma }) { const a = T.agenda.find(x => x.id === p_id), c = T.comissao_regra.find(x => x.barbeiro_id === a.barbeiro_id), v = a.servicos.reduce((t, i) => t + T.servicos.find(s => s.id === i).preco, 0), p = T.assinaturas.find(x => x.id === a.assinatura_id); if (p) p.usados++; Object.assign(a, { status: 'ok', valor: v, forma: v ? p_forma : 'plano', com_corte: v * c.corte / 100, com_plano: p ? p.preco * c.plano / 100 / p.usos : 0 }); },
    anotar_falta({ p_id }) { T.agenda.find(a => a.id === p_id).status = 'falta'; },
    desfazer_atendimento({ p_id }) { Object.assign(T.agenda.find(a => a.id === p_id), { status: 'marcado', valor: 0, forma: null, com_corte: 0, com_plano: 0 }); },
    assinar_plano({ p_cliente, p_plano, p_forma }) { const p = T.planos.find(x => x.id === p_plano), c = T.clientes.find(x => x.id === p_cliente); T.assinaturas.forEach(a => { if (a.cliente_id === p_cliente) a.status = 'encerrada'; }); T.assinaturas.unshift({ id: novo(), cliente_id: p_cliente, plano_id: p.id, nome: p.nome, preco: p.preco, usos: p.usos, inc: p.inc, dias: p.dias, usados: 0, desde: dia(0), vence: dia(30), forma: p_forma, status: 'ativa', criado_em: agora() }); T.movimentos.push({ id: novo(), tipo: 'e', dia: dia(0), descricao: 'Plano ' + p.nome.toLowerCase() + ', ' + c.nome, valor: p.preco, forma: p_forma, cat: 'Plano', origem: 'plano', criado_em: agora() }); },
    vender_produto({ p_produto, p_qtd, p_forma }) { const p = T.produtos.find(x => x.id === p_produto); p.estoque -= p_qtd; T.movimentos.push({ id: novo(), tipo: 'e', dia: dia(0), descricao: (p_qtd > 1 ? p_qtd + ' ' : '') + p.nome, valor: p.valor * p_qtd, forma: p_forma, cat: 'Produto', origem: 'produto', criado_em: agora() }); },
    pagar_comissao({ p_barbeiro, p_mes }) { const v = T.agenda.filter(a => a.barbeiro_id === p_barbeiro && a.status === 'ok' && a.dia.startsWith(p_mes)).reduce((t, a) => t + a.com_corte + a.com_plano, 0) - T.comissoes_pagas.reduce((t, c) => t + c.valor, 0); T.comissoes_pagas.push({ id: novo(), barbeiro_id: p_barbeiro, mes: p_mes, valor: v, pago_em: agora() }); T.movimentos.push({ id: novo(), tipo: 's', dia: dia(0), descricao: 'Comissão, Gabriel', valor: v, forma: 'pix', cat: 'Comissão', origem: 'comissao', criado_em: agora() }); return v; }
  };
  const canal = { on: () => canal, subscribe: () => canal }, balde = { upload: async (k, b) => { arqs[k] = URL.createObjectURL(b); return { data: {}, error: null }; }, remove: async () => ({}), createSignedUrls: async l => ({ data: l.map(path => ({ path, signedUrl: arqs[path] })), error: null }), getPublicUrl: k => ({ data: { publicUrl: arqs[k] } }) };
  semeia();
  window.supabase = { createClient: () => ({ from: t => new Pedido(t), rpc: async (f, a) => { try { return { data: RPC[f](a) ?? null, error: null }; } catch (e) { return { data: null, error: erro('P0001', e.message) }; } }, channel: () => canal, removeChannel() {}, storage: { from: () => balde }, functions: { invoke: async () => ({ data: { ok: true } }) }, auth: { getSession: async () => ({ data: { session: { user: { id: papel === 'dono' ? 'ud' : 'ug' } } } }), onAuthStateChange() {}, signOut: async () => ({}), updateUser: async () => ({}), signInWithPassword: async () => ({}) } }) };

  /* o WhatsApp não abre de verdade: aparece um desenho da conversa */
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="https://wa.me"]'); if (!a) return; e.preventDefault(); const u = new URL(a.href), z = document.getElementById('zapf'); z.querySelector('b').textContent = T.clientes.find(c => u.pathname.endsWith(c.zap))?.nome || 'Cliente'; z.querySelector('p').textContent = u.searchParams.get('text'); z.classList.add('on'); }, true);
  window.DEMO = {
    async zera(quem) { papel = quem; semeia(); document.getElementById('zapf').classList.remove('on'); off = d0 - D.now(); S.view = 'app'; S.t.sh = null; await atual(); S.eu = quem === 'dono' ? 'd' : 'g'; S.papel = quem; vaiPara('pes', 'fila'); S.t.per = 'mes'; S.t.b = {}; pinta(''); await new Promise(r => setTimeout(r, 60)); },
    fechaZap: () => document.getElementById('zapf').classList.remove('on'),
    async foto(cid) { const b = await (await fetch('img/s-barba.jpg')).blob(); await guardaCorte(cid, b); aviso('Foto guardada'); pinta(''); }, pronto() { try { return !!S.eu; } catch { return false; } }
  };
}
