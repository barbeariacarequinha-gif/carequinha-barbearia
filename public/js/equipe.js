/* Painel da equipe. Dois perfis:
   pessoal (a fila de cada barbeiro) e negócio (menu lateral com a gestão). */
'use strict';
const MENU = [['ind', 'indic', 'Indicadores'], ['perfil', 'user', 'Perfil'], ['fila', 'agenda', 'Agenda'], ['cli', 'gente', 'Clientes'], ['svcs', 'livro', 'Catálogo'], ['prods', 'cubo', 'Estoque'], ['vendas', 'cifrao', 'Vendas'], ['socios', 'giro', 'Assinaturas'], ['caixa', 'graf', 'Financeiro'], ['opor', 'alvo', 'Oportunidades'], ['cart', 'carteira', 'Carteira'], ['whats', 'zap', 'WhatsApp'], ['equipe', 'gente', 'Equipe'], ['plano', 'coroa', 'Plano']];
const PER = { hoje: 'Hoje', semana: '7 dias', mes: 'Este mês' };
const papel = () => S.papel;
const pes = () => papel() === 'func' || S.t.modo === 'pes';
const euB = () => S.eq.find(p => p.id === S.eu) || S.eq[0];
const donoB = () => S.eq.find(p => p.papelA === 'dono') || S.eq[0];
const abasP = () => [['fila', 'Agenda'], ['pausa', 'Bloquear'], ['ganhos', euB().comissao ? 'Comissão' : 'Ganhos'], ['opor', 'Oportunidades']];
const aba = () => { const l = pes() ? abasP() : MENU; return l.some(x => x[0] === S.t.tab) ? S.t.tab : l[0][0]; };
const seg = (l, v, a) => `<div class="seg">${l.map(([k, n]) => `<button class="${v === k ? 'on' : ''}" data-a="${a}" data-v="${k}" aria-pressed="${v === k}">${esc(n)}</button>`).join('')}</div>`;
const segPer = () => seg(Object.entries(PER), S.t.per, 'tper');
const barras = (l, uni) => { const m = Math.max(1, ...l.map(x => x.v)); return `<div class="bars" style="--n:${l.length}">${l.map(x => `<div title="${esc(x.t || x.l)}: ${uni ? din0(x.v) : x.v}"><i class="${x.on ? 'on' : ''}" style="--v:${Math.max(x.v ? .04 : .008, x.v / m).toFixed(3)}"></i><small>${x.l}</small></div>`).join('')}</div>`; };
const cx = (h, c = '') => `<section class="cxa ${c}">${h}</section>`;
const kpi = (n, v, s = '') => `<div class="cxa kp"><span>${n}</span><strong>${v}</strong>${s ? `<small>${s}</small>` : ''}</div>`;
const lg = s => `<span class="lg" style="width:${s}px;height:${s}px"><img src="img/icone.png" alt="" style="height:${Math.round(s * .66)}px"></span>`;
const chave = (a, on, i, t, s) => `<button class="lin" data-a="${a}" aria-pressed="${on}">${ic(i, 25)}<span><b>${t}</b><small>${s}</small></span><i class="sw ${on ? 'on' : ''}"></i></button>`;

function dias() {
  const h = hoje(), d = S.t.dia || h; let r = ''; for (let k = -10; k <= 21; k++) { const x = soma(h, k), w = deIso(x); r += `<button class="${x === d ? 'on' : ''} ${HORA[w.getDay()] ? '' : 'fch'}" ${k ? '' : 'id="dhoje"'} data-a="tdia" data-v="${x}" aria-pressed="${x === d}"><span>${k === 0 ? 'Hoje' : k === -1 ? 'Ontem' : k === 1 ? 'Amanhã' : cap(WD[w.getDay()])}</span><b>${w.getDate()}</b></button>`; }
  return `<div class="dias hs" id="dias">${r}</div>`;
}
function cabecaT() {
  if (pes()) { const p = euB(); return `<header class="cp-h"><div>${papel() === 'dono' ? `<button class="ftm" data-a="tmenu" aria-label="Abrir menu">${rosto(p, 58)}<i>${ic('menu', 15)}</i></button>` : rosto(p, 58)}<button data-a="tperfis"><small>Carequinha Barbearia</small><strong>Olá, ${esc(p.nome)}<i></i></strong></button><button class="sairb" data-a="sairq">Sair</button></div>${aba() === 'fila' ? dias() : ''}</header>`; }
  return `<header class="cn-h"><button class="ham" data-a="tmenu" aria-label="Abrir menu">${ic('menu', 26)}</button><h1>${MENU.find(x => x[0] === aba())[2]}</h1><button class="neg" data-a="tperfis">${lg(38)}<b>Carequinha</b><i></i></button></header>`;
}
const menuG = (fecha, item, on) => `<button class="veu" data-a="${fecha}" aria-label="Fechar menu"></button><nav class="gav" aria-label="Menu"><div class="gv-l"><img src="img/icone.png" alt=""><span class="nm"><b>Carequinha</b><small>Barbearia</small></span></div><button class="gv-p" data-a="tperfis">${rosto(donoB(), 52)}<span><b>Carequinha Barbearia</b><small>Perfil de negócio</small></span></button><div class="gv-m">${MENU.map(x => `<button class="${on === x[0] ? 'on' : ''}" data-a="${item}" data-v="${x[0]}">${ic(x[1], 25)}${x[2]}</button>`).join('')}</div><button class="btn3" data-a="tpessoal">Voltar para o perfil pessoal</button></nav>`;
const gaveta = () => papel() === 'func' ? '' : menuG('tmenu', 'tneg', pes() ? '' : aba());
const abasT = () => pes() ? abasP().map(x => `<button class="${aba() === x[0] ? 'on' : ''}" data-a="ttab" data-v="${x[0]}"${aba() === x[0] ? ' aria-current="page"' : ''}>${ic('n-' + x[0], 25)}<span>${x[1]}</span></button>`).join('') : '';

/* ---------- indicadores ---------- */
function mesR(k) { const h = hoje(), d = deIso(h), a = iso(new Date(d.getFullYear(), d.getMonth() + k, 1)), u = iso(new Date(d.getFullYear(), d.getMonth() + k + 1, 0)), b = k ? u : h, n = deIso(b).getDate(), a0 = iso(new Date(d.getFullYear(), d.getMonth() + k - 1, 1)), u0 = new Date(d.getFullYear(), d.getMonth() + k, 0), b0 = k ? iso(u0) : iso(new Date(u0.getFullYear(), u0.getMonth(), Math.min(n, u0.getDate()))); return { a, b, a0, b0 }; }
const curto = (a, b) => deIso(a).getDate() + '–' + deIso(b).getDate() + ' ' + MES[deIso(a).getMonth()].slice(0, 3);
function compara(nome, v, v0, f, inv) {
  const p = v0 ? (v - v0) / v0 * 100 : 0, bom = inv ? p <= 0 : p >= 0, m = Math.max(v, v0, 1);
  return `<div class="cmp"><div><b>${nome}</b>${v0 ? `<em class="${bom ? 'bom' : 'ruim'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(1).replace('.', ',')}%</em>` : ''}</div><p><i style="--v:${v / m}" class="on"></i><b>${f(v)}</b></p><p><i style="--v:${v0 / m}"></i><span>${f(v0)}</span></p></div>`;
}
/* ---------- oportunidades ---------- */
function oportun() {
  const h = hoje(), lim = soma(h, -30), rec = {}, r = []; S.ag.forEach(a => { if (a.st === 'ok' && a.dia >= lim) { const k = a.cid; rec[k] = (rec[k] || 0) + 1; } });
  S.ass.filter(a => (restam(a) <= 1 || a.vence <= soma(h, 5))).forEach(a => r.push({ g: 'renova', m: 'plano', cid: a.cid, zap: a.zap, cli: a.cli, d: 'Plano ' + plano(a.plano).nome.toLowerCase() + (restam(a) ? ', resta ' + usosT(restam(a)) : ', já usou tudo'), v: plano(a.plano).preco }));
  const cs = clientes(); cs.filter(c => (rec[c.cid] || 0) >= 4 && !assDe(c)).sort((a, b) => rec[b.cid] - rec[a.cid]).slice(0, 6).forEach(c => r.push({ g: 'clube', m: 'clube', cid: c.cid, zap: c.zap, cli: c.cli, d: 'Veio ' + rec[c.cid] + ' vezes em 30 dias e paga avulso', v: S.planos.find(p => p.on)?.preco || 0 }));
  cs.filter(c => c.ult && c.ult < lim && c.vis > 1).sort((a, b) => b.gasto - a.gasto).slice(0, 8).forEach(c => r.push({ g: 'volta', m: 'volta', cid: c.cid, zap: c.zap, cli: c.cli, d: 'Última visita em ' + diaCurto(c.ult), v: c.gasto / c.vis })); return r;
}
const feitoOp = c => S.t.chamou.includes(c);
const botZap = (x, m, k, txt, cl = 'mini') => !x.zap ? '<em class="sem">Sem celular</em>' : feitoOp(k) ? '<em class="ok">Aberto</em>' : `<a class="${cl}" href="${esc(linkZap(x.zap, texto(m, { nome: pri(x.cli) })))}" target="_blank" rel="noopener" data-a="tcham" data-v="${esc(k)}">${txt}</a>`;

/* foto do produto: toca, escolhe da galeria ou da câmera, e já aparece */
const fotoP = (src, icone, id, nome) => `<label class="ft ${src ? 'tem' : ''}">${src ? `<img src="${esc(src)}" alt="">` : ic(icone || 'pote', 32)}<i>${ic('cam', 16)}</i><input type="file" accept="image/*" data-foto="${id}" aria-label="${esc(nome)}"></label>`;
const TE = {
  ganhos() {
    const p = euB(), co = p.comissao, r = resumo(S.t.per, p.id), cp = r.at.reduce((s, a) => s + comPa(a), 0), ds = [];
    for (let k = 6; k >= 0; k--) { const d = soma(hoje(), -k); ds.push({ l: k ? WD[deIso(d).getDay()] : 'hoje', t: diaTxt(d), on: !k, v: S.ag.filter(a => a.p === p.id && a.dia === d && a.st === 'ok').reduce((t, a) => t + (co ? comDe(a) : a.valor), 0) }); }
    return segPer() + cx(`<span>${co ? 'Minha comissão' : 'Feito na minha cadeira'}</span><strong>${din(co ? r.com : r.serv)}</strong><small>Só entra atendimento finalizado</small>`, 'dest') + `<div class="dois">${kpi('Atendimentos', r.n)}${kpi('Ticket médio', din0(r.tick))}</div>
      ${co ? cx(`<div class="par"><span>Cortes avulsos, ${p.cCorte}%</span><b>${din(r.com - cp)}</b></div><div class="par"><span>Plano, ${p.cPlano}% dividido por atendimento</span><b>${din(cp)}</b></div>`) : ''}<div class="col2">${cx(`<h2>Últimos 7 dias</h2>${barras(ds, 1)}`)}${cx(`<h2>Atendimentos</h2>${r.at.slice().sort((a, b) => a.dia === b.dia ? b.ini - a.ini : a.dia < b.dia ? 1 : -1).slice(0, 12).map(a => `<div class="lin"><span><b>${esc(a.cli)}</b><small>${diaCurto(a.dia)} às ${hm(a.ini)}, ${esc(oque(a).toLowerCase())}</small></span><b>${din(co ? comDe(a) : a.valor)}</b></div>`).join('') || '<p class="tx s">Finalize um atendimento para aparecer aqui.</p>'}`)}</div>`;
  },
  opor() {
    const l = oportun(), G = [['renova', 'Renovar o plano', 'Os usos do mês estão acabando'], ['clube', 'Oferecer um plano', 'Vêm sempre e ainda pagam avulso'], ['volta', 'Chamar de volta', 'Mais de 30 dias sem aparecer']];
    return cx(`<span>Se todos toparem</span><strong>${din(l.reduce((t, x) => t + x.v, 0))}</strong><small>O botão abre a conversa com a mensagem pronta</small>`, 'dest') + (l.length ? '' : cx('<p class="tx s">Quando tiver clientes para renovar, oferecer plano ou chamar de volta, eles aparecem aqui.</p>')) + `<div class="col2">${G.map(([g, t, s]) => { const q = l.filter(x => x.g === g); return q.length ? cx(`<h2>${t}</h2><p class="tx s">${s}</p>${q.map(x => `<div class="lin"><span><b>${esc(x.cli)}</b><small>${x.d}</small></span>${botZap(x, x.m, x.cid + g, 'Chamar')}</div>`).join('')}`) : ''; }).join('')}</div>`;
  },

  ind() {
    const k = S.t.mes || 0, m = mesR(k), f = S.t.eqf || 'all', p = f === 'all' ? null : f, r = resumoR(m.a, m.b, p), o = resumoR(m.a0, m.b0, p), hr = {}, sv = {}; r.at.forEach(x => { x.svc.forEach(i => { sv[i] = (sv[i] || 0) + 1; }); const h = Math.floor(x.ini / 60); hr[h] = (hr[h] || 0) + 1; });
    const gr = []; for (let d = m.a; d <= m.b; d = soma(d, 1)) { const n = deIso(d).getDate(); gr.push({ l: n === 1 || n % 5 === 0 ? n : '', t: diaTxt(d), on: d === hoje(), v: r.at.filter(x => x.dia === d).reduce((s, x) => s + x.valor, 0) }); }
    const hs = []; for (let h = 8; h < 20; h++) hs.push({ l: h + 'h', v: hr[h] || 0 }); const hm0 = Math.max(...hs.map(x => x.v)); hs.forEach(x => { x.on = x.v && x.v >= hm0 * .85; });
    const top = Object.entries(sv).sort((x, y) => y[1] - x[1]).slice(0, 5), pr = S.eq.map(q => ({ q, r: resumoR(m.a, m.b, q.id) })), mx = Math.max(1, ...pr.map(x => x.r.serv)), dt = deIso(m.a), int = n => String(Math.round(n));
    return cx(`<div class="mes"><button data-a="tmes" data-v="-1" ${k < 0 ? 'disabled' : ''} aria-label="Mês anterior">${ic('volta', 22)}</button><h2>${cap(MES[dt.getMonth()])} de ${dt.getFullYear()}</h2><button data-a="tmes" data-v="0" ${k ? '' : 'disabled'} aria-label="Mês seguinte">${ic('ir', 22)}</button></div>${seg([...S.eq.filter(q => q.on).map(q => [q.id, q.nome]), ['all', 'Todos']], f, 'teqf')}`)
      + cx(`<span>Faturamento</span><strong>${din(r.fat)}</strong><small>${curto(m.a, m.b)}, com ${r.n} ${r.n === 1 ? 'atendimento' : 'atendimentos'}</small>`, 'dest')
      + `<div class="dois">${kpi('Na cadeira', din0(r.serv), Math.round(r.serv / (r.fat || 1) * 100) + '% do total')}${p ? kpi('Atendimentos', r.n, 'finalizados') : kpi('Planos e produtos', din0(r.out), Math.round(r.out / (r.fat || 1) * 100) + '% do total')}</div>${cx(`<div class="par"><span>Comissão do mês</span><b>${din(r.com)}</b></div>`)}
      <div class="col2">${cx(`<div class="cab"><h2>Comparação</h2><small>${curto(m.a, m.b)} × ${curto(m.a0, m.b0)}</small></div><p class="tx s">Os mesmos dias nos dois meses. Assim a conta é justa.</p>${compara('Faturamento', r.fat, o.fat, din)}${compara('Atendimentos', r.n, o.n, int)}${compara('Ticket médio', r.tick, o.tick, din)}${compara('Faltas', r.saiu, o.saiu, int, 1)}`)}
      <div>${cx(`<h2>Por dia</h2>${barras(gr, 1)}`)}${cx(`<h2>Por barbeiro</h2>${pr.map(({ q, r: x }) => `<div class="pb">${rosto(q, 46)}<div><div><b>${esc(q.nome)}</b><b>${din0(x.serv)}</b></div><i class="pg"><u style="width:${x.serv / mx * 100}%"></u></i><small>Ticket médio de ${din0(x.tick)}</small></div></div>`).join('')}`)}</div>
      ${cx(`<h2>Mais pedidos</h2>${top.length ? '' : '<p class="tx s">Aparece depois dos primeiros atendimentos.</p>'}${top.map(([i, n]) => `<div class="hb"><span>${esc(svc(i)?.nome || 'Serviço')}</span><i class="pg"><u style="width:${n / top[0][1] * 100}%"></u></i><b>${n}</b></div>`).join('')}`)}${cx(`<h2>Horários mais cheios</h2>${barras(hs)}`)}</div>`;
  },
  vendas() {
    const f = S.t.filtro, C = { serv: 'Atendimento', prod: 'Produto', clube: 'Plano' }, l = extrato(S.t.per).filter(x => x.t === 'e' && (f === 'todos' || x.cat === C[f])); let u = '';
    return segPer() + cx(`<span>Vendido</span><strong>${din(l.reduce((t, x) => t + x.v, 0))}</strong><small>${f === 'todos' ? 'Serviços, planos e produtos' : 'Só ' + { serv: 'serviços', prod: 'produtos', clube: 'planos' }[f]}</small>`, 'dest') + `<button class="btn" data-a="tvende">${ic('sacola', 22)}Vender produto</button>`
      + seg([['todos', 'Tudo'], ['serv', 'Serviços'], ['clube', 'Planos'], ['prod', 'Produtos']], f, 'tfil') + cx(l.slice(0, 40).map(m => (m.dia !== u ? `<h3>${diaTxt(u = m.dia)}</h3>` : '') + `<div class="lin"><span><b>${esc(m.d)}</b><small>${FORMAS[m.forma] || m.cat}</small></span><b>${din(m.v)}</b></div>`).join('') || '<p class="tx s">Nada vendido no período.</p>');
  },
  caixa() {
    const x = extrato(S.t.per), so = t => x.filter(m => m.t === t).reduce((s, m) => s + m.v, 0), en = so('e'), sa = so('s'), ct = {}; x.filter(m => m.t === 's').forEach(m => { ct[m.cat] = (ct[m.cat] || 0) + m.v; }); const cl = Object.entries(ct).sort((a, b) => b[1] - a[1]); let u = '';
    return segPer() + cx(`<span>Sobrou no caixa</span><strong>${din(en - sa)}</strong><small>Antes de pagar a comissão que falta</small>`, 'dest') + `<div class="dois">${kpi('Entrou', din0(en))}${kpi('Saiu', din0(sa))}</div><div class="dois"><button class="btn2" data-a="tnmov" data-v="e">Lançar entrada</button><button class="btn2" data-a="tnmov" data-v="s">Lançar saída</button></div>
      <div class="col2">${cl.length ? cx(`<h2>Para onde foi</h2>${cl.map(([n, v]) => `<div class="hb"><span>${esc(n)}</span><i class="pg"><u style="width:${v / cl[0][1] * 100}%"></u></i><b>${din0(v)}</b></div>`).join('')}`, 'larg-b') : ''}${cx(`<h2>Lançamentos</h2>${x.filter(m => m.t === 's' || m.o === 'manual').map(m => (m.dia !== u ? `<h3>${diaTxt(u = m.dia)}</h3>` : '') + `<div class="lin"><span><b>${esc(m.d)}</b><small>${esc(m.cat)}</small></span><b class="${m.t === 's' ? 'vm' : 'ok'}">${m.t === 's' ? '−' : '+'} ${din(m.v)}</b>${m.o === 'manual' ? `<button class="tr" data-a="tapmov" data-v="${m.id}" aria-label="Apagar ${esc(m.d)}">${ic('lixo', 19)}</button>` : ''}</div>`).join('') || '<p class="tx s">Nada lançado no período.</p>'}`)}</div>`;
  },
  cart() {
    const x = extrato('mes').filter(m => m.t === 'e'), so = f => x.filter(m => m.forma === f).reduce((t, m) => t + m.v, 0), T = x.reduce((t, m) => t + m.v, 0) || 1, F = [['pix', 'pix', 'Pix'], ['cartao', 'cart', 'Cartão'], ['dinheiro', 'cx', 'Dinheiro']];
    return cx(`<span>Recebido em ${MES[agoraD().getMonth()]}</span><strong>${din(x.length ? T : 0)}</strong><small>Somando todas as formas de pagamento</small>`, 'dest') + cx(F.map(([f, i, n]) => `<div class="fp">${ic(i, 26)}<div><div><b>${n}</b><b>${din(so(f))}</b></div><i class="pg"><u style="width:${so(f) / T * 100}%"></u></i></div></div>`).join('')) + comissoes();
  },
  equipe: () => cx(S.eq.map(p => `<div class="lin"><button class="cxb" data-a="tepr" data-v="${p.id}">${rosto(p, 52)}<span><b>${esc(p.nome)}</b><small>${esc(p.papel)}${p.comissao ? `, ${p.cCorte}% por corte` : ''}${p.login ? '' : ', sem login'}</small></span></button><button class="swb" data-a="tpron" data-v="${p.id}" aria-pressed="${p.on}" aria-label="${esc(p.nome)} trabalhando hoje"><i class="sw ${p.on ? 'on' : ''}"></i></button></div>`).join('')) + comissoes() + `<button class="btn2" data-a="tepr" data-v="">${ic('mais', 22)}Novo colaborador</button><p class="dica">Desligado sai da agenda e perde o acesso ao app.</p>`,
  svcs: () => `<div class="col2">${CATS.map(c => cx(`<h2>${esc(c.nome)}</h2>${S.svc.filter(s => s.cat === c.id).map(s => `<button class="lin ${s.on ? '' : 'off'}" data-a="tesv" data-v="${s.id}"><img class="th" src="${esc(s.img)}" alt=""><span><b>${esc(s.nome)}</b><small>${dura(s.dur)}</small></span><b>${din(s.preco)}</b></button>`).join('')}`)).join('')}</div><button class="btn2" data-a="tesv" data-v="">${ic('mais', 22)}Novo serviço</button>`,
  whats: () => cx('<p class="tx s">Os botões de WhatsApp do app abrem a conversa com estes textos já prontos. É só conferir e enviar.</p>') + `<div class="col2">${S.msg.map(m => cx(`<div class="msg-h"><span><b>${esc(m.nome)}</b><small>${esc(m.quando)}</small></span></div><p class="zp">${esc(texto(m.id, {}))}</p><button class="lk" data-a="temsg" data-v="${m.id}">Editar texto</button>`)).join('')}</div>`,
  plano: () => cx(`<p class="tx s">Paga uma vez ao mês e usa conforme o plano. Valem os dias que você definir em cada um.</p>`) + `<div class="col2">${S.planos.map(p => cx(`<div class="cab"><h2>${esc(p.nome)}</h2><button class="lk" data-a="tepl" data-v="${p.id}">Editar</button></div><strong>${din(p.preco)}</strong><small>por mês</small><div class="par"><span>${usosT(p.usos)} por mês</span><b>${din(p.preco / p.usos)} cada</b></div><div class="par"><span>Dias que vale</span><b>${cap(diasPl(p))}</b></div>${S.eq.filter(q => q.cPlano).map(q => `<div class="par"><span>${esc(q.nome)} ganha por uso</span><b>${din(comPl(p, q))}</b></div>`).join('')}`, 'dest pq ' + (p.on ? '' : 'off'))).join('')}</div><button class="btn2" data-a="tepl" data-v="">${ic('mais', 22)}Novo plano</button>`
};
function comissoes() {
  const mk = hoje().slice(0, 7), l = S.eq.filter(p => p.comissao); if (!l.length) return '';
  return cx(`<h2>Comissão de ${MES[agoraD().getMonth()]}</h2>${l.map(p => { const v = resumo('mes', p.id).com, pg = S.fech[mk + p.id] || 0, fa = v - pg; return `<div class="lin">${rosto(p, 44)}<span><b>${esc(p.nome)}</b><small>${pg ? 'Já pago ' + din(pg) : din(v) + ' até agora'}</small></span>${fa > .5 ? `<button class="mini" data-a="tpgcom" data-v="${p.id}">Pagar</button>` : '<em class="ok">Em dia</em>'}</div>`; }).join('')}`);
}

/* ---------- janelas ---------- */
const campo = (k, n, at = '') => `<label class="cp">${n}<input id="f-${k}" data-f="${k}" value="${esc(S.t.f[k] ?? '')}" ${at}></label>`;
const escSvc = () => `<div class="chs">${S.svc.filter(s => s.on || S.t.f.svc.includes(s.id)).map(s => `<button class="${S.t.f.svc.includes(s.id) ? 'on' : ''}" data-a="fsvc" data-v="${s.id}" aria-pressed="${S.t.f.svc.includes(s.id)}">${esc(s.nome)}</button>`).join('')}</div>`;
const FL = {
  perfis() {
    const it = (a, im, t, d, on) => `<button class="op ${on ? 'on' : ''}" data-a="${a}">${im}<span><b>${t}</b><small>${d}</small></span><i class="rd"></i></button>`, eu = euB(), k = (i, a, t) => `<button class="lin" data-a="${a}">${ic(i, 24)}<span><b>${t}</b></span>${ic('ir', 18)}</button>`;
    return [papel() === 'dono' ? 'Trocar de perfil' : esc(eu.nome), '', (papel() === 'dono' ? `<div class="pil">${it('tpessoal', rosto(eu, 46), esc(eu.nome), 'Perfil pessoal: minha agenda', pes())}${it('tnegocio', lg(46), 'Carequinha Barbearia', 'Perfil de negócio: gestão completa', !pes())}</div>` : '') + k('tv', 'ttv', 'Abrir na TV') + k('chave', 'tsenha', 'Trocar minha senha') + k('sai', 'tsair', 'Sair do app')];
  },
  sair: () => ['Sair do app?', 'Para voltar, é só entrar com e-mail e senha', `<div class="dois"><button class="btn2" data-a="tfecha">Ficar</button><button class="btn" data-a="tsair">Sair</button></div>`],
  senha: () => ['Trocar minha senha', 'Pelo menos 8 letras ou números', `<label class="cp">Senha nova<input id="f-s1" data-f="s1" type="password" autocomplete="new-password"></label><label class="cp">Repita a senha<input id="f-s2" data-f="s2" type="password" autocomplete="new-password"></label><button class="btn" data-a="tsenhaok">Salvar senha</button>`],
  fim(p) {
    const a = S.cad[p], v = totP(a.svc), co = prof(p).comissao ? comDe({ ...a, p, st: 'ok', cs: undefined, cp: undefined }) : 0, rod = co ? `<p class="com">Comissão do atendimento: <b>${din(co)}</b></p>` : '';
    if (!v) return ['Finalizar', esc(a.cli) + ', ' + esc(oque(a).toLowerCase()), `<strong class="big">Pelo plano</strong><p class="nota e">${'Desconta 1 uso do plano ' + esc(plano(a.plano).nome.toLowerCase()) + (assDe(a) ? '. Depois desse, ' + (restam(assDe(a)) - 1 > 0 ? 'sobra ' + usosT(restam(assDe(a)) - 1) : 'acaba o plano do mês') : '') + '.'}</p>${rod}<button class="btn" data-a="tpaga" data-v="plano">Finalizar atendimento</button>`];
    return ['Como ' + esc(pri(a.cli)) + ' pagou?', esc(oque(a)), `<strong class="big">${din(v)}</strong>${rod}<div class="pil">${[['pix', 'pix'], ['cartao', 'cart'], ['dinheiro', 'cx']].map(x => `<button class="op" data-a="tpaga" data-v="${x[0]}">${ic(x[1], 26)}<span><b>${FORMAS[x[0]]}</b></span>${ic('ir', 20)}</button>`).join('')}</div>`];
  },
  mov(t) { return [t === 'e' ? 'Lançar entrada' : 'Lançar saída', 'Vai para o caixa de hoje', campo('d', 'Descrição', `placeholder="${t === 'e' ? 'Ex.: venda de pomada' : 'Ex.: lâminas'}" autocomplete="off"`) + campo('v', 'Valor (R$)', 'inputmode="decimal" placeholder="0,00" autocomplete="off"') + seg([['pix', 'Pix'], ['cartao', 'Cartão'], ['dinheiro', 'Dinheiro']], S.t.f.forma, 'fforma') + `<button class="btn" data-a="tmovok" data-v="${t}">Lançar</button>`]; },
  ass() { const f = S.t.f, pl = S.planos.filter(p => p.on); return ['Novo assinante', 'Para quem paga no balcão', campo('nome', 'Nome', 'autocomplete="off" autocapitalize="words"') + `<div id="sug" class="sug">${sugere()}</div>` + campo('zap', 'WhatsApp', 'inputmode="tel" data-m="1" placeholder="(64) 90000-0000" autocomplete="off"') + `<p class="rot">Plano</p><div class="pil pls">${pl.map(p => `<button class="op ${f.plano === p.id ? 'on' : ''}" data-a="fplano" data-v="${p.id}" aria-pressed="${f.plano === p.id}"><span><b>${esc(p.nome)}</b><small>${usosT(p.usos)}, ${diasPl(p)}</small></span><b>${din0(p.preco)}</b><i class="rd"></i></button>`).join('')}</div><p class="rot">Pagou com</p>${seg([['pix', 'Pix'], ['cartao', 'Cartão'], ['dinheiro', 'Dinheiro']], f.forma, 'fforma')}<button class="btn" data-a="tassok">Ativar por ${din(plano(f.plano).preco)}</button>`]; },
  venda() { const f = S.t.f, l = S.prod.filter(p => p.on && p.est > 0), p = l.find(x => x.id === f.p); return ['Vender produto', 'Sai do estoque e entra no caixa', l.length ? `<div class="pil pls">${l.map(x => `<button class="op ${f.p === x.id ? 'on' : ''}" data-a="fvp" data-v="${x.id}" aria-pressed="${f.p === x.id}"><span><b>${esc(x.nome)}</b><small>${x.est} no estoque</small></span><b>${din0(x.preco)}</b><i class="rd"></i></button>`).join('')}</div>${p ? `<div class="par"><span>Quantidade</span><div class="qt"><button data-a="fvq" data-v="-1" ${f.q < 2 ? 'disabled' : ''} aria-label="Menos um">${ic('menos', 18)}</button><b>${f.q}</b><button data-a="fvq" data-v="1" ${f.q >= p.est ? 'disabled' : ''} aria-label="Mais um">${ic('mais', 18)}</button></div></div><p class="rot">Pagou com</p>${seg([['pix', 'Pix'], ['cartao', 'Cartão'], ['dinheiro', 'Dinheiro']], f.forma, 'fforma')}<button class="btn" data-a="tvendeok">Vender por ${din(p.preco * f.q)}</button>` : ''}` : '<p class="tx">Cadastre os produtos no Estoque para vender por aqui.</p><button class="btn" data-a="tneg" data-v="prods">Ir para o Estoque</button>']; },
  apmov(id) { const m = S.mov.find(x => x.id === id); return ['Apagar lançamento?', '', `<p class="tx">${esc(m.d)}, ${din(m.v)}</p><div class="dois"><button class="btn2" data-a="tfecha">Não</button><button class="btn" data-a="tapmovok" data-v="${id}">Apagar</button></div>`]; },
  pl(id) { const f = S.t.f; return [id ? 'Editar plano' : 'Novo plano', '', campo('nome', 'Nome do plano', 'placeholder="Ex.: Corte e barba" autocomplete="off"') + `<div class="dois">${campo('preco', 'Preço por mês (R$)', 'inputmode="decimal"')}${campo('usos', 'Usos por mês', 'inputmode="numeric"')}</div><p class="rot">O que está incluso</p>${escSvc()}<p class="rot">Dias que vale</p><div class="chs">${DIAS7.filter(w => HORA[w] || f.dias.includes(w)).map(w => `<button class="${f.dias.includes(w) ? 'on' : ''}" data-a="fdpl" data-v="${w}" aria-pressed="${f.dias.includes(w)}">${cap(WD[w])}</button>`).join('')}</div><button class="btn" data-a="tplok" data-v="${id}">Salvar</button>` + (id ? `<button class="lk larg" data-a="tplon" data-v="${id}">${plano(id).on ? 'Desativar' : 'Ativar'}</button>` : '')]; },
  sv(id) { return [id ? 'Editar serviço' : 'Novo serviço', 'Vale na hora para toda a equipe', campo('nome', 'Nome', 'autocomplete="off"') + `<div class="dois">${campo('preco', 'Preço (R$)', 'inputmode="decimal"')}${campo('dur', 'Minutos', 'inputmode="numeric"')}</div>${seg(CATS.map(c => [c.id, c.nome]), S.t.f.cat, 'fcat')}<button class="btn" data-a="tsvok" data-v="${id}">Salvar</button>` + (id ? `<button class="lk larg" data-a="tsvon" data-v="${id}">${svc(id).on ? 'Desativar' : 'Ativar'}</button>` : '')]; },
  po(id) { return [id ? 'Editar produto' : 'Novo produto', 'Vale na hora para toda a equipe', `<div class="ftg">${fotoP(S.t.f.foto, S.t.f.ic, 'novo', 'Foto do produto')}<div><b>${S.t.f.foto ? 'Foto do produto' : 'Coloque uma foto'}</b><small>${S.t.f.foto ? 'Toque na foto para trocar' : 'Toque na câmera e escolha da galeria ou tire na hora'}</small>${S.t.f.foto ? '<button class="lk" data-a="ftira">Tirar a foto</button>' : ''}</div></div>` + campo('nome', 'Nome', 'autocomplete="off"') + campo('det', 'Descrição curta', 'autocomplete="off"') + `<div class="dois">${campo('preco', 'Preço (R$)', 'inputmode="decimal"')}${campo('est', 'Estoque', 'inputmode="numeric"')}</div><button class="btn" data-a="tpook" data-v="${id}">Salvar</button>` + (id ? `<button class="lk larg" data-a="tpoon" data-v="${id}">${S.prod.find(x => x.id === id).on ? 'Desativar' : 'Ativar'}</button>` : '')]; },
  msg(id) { const m = S.msg.find(x => x.id === id); return [esc(m.nome), esc(m.quando), `<label class="cp">Mensagem<textarea id="f-txt" data-f="txt" rows="5">${esc(S.t.f.txt)}</textarea></label><p class="nota e">{nome}, {dia}, {hora} e {barbeiro} são trocados sozinhos.</p><button class="btn" data-a="tmsgok" data-v="${id}">Salvar texto</button>`]; }
};
function folha() {
  const s = S.t.sh; if (!s) return ''; const [t, sub, h] = FL[s.t](s.v);
  return `<button class="veu" data-a="tfecha" aria-label="Fechar"></button><div class="folha" role="dialog" aria-modal="true" aria-label="${t}"><header><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div><button class="vt" data-a="tfecha" aria-label="Fechar">${ic('x', 22)}</button></header>${h}</div>`;
}

/* ---------- entrada ---------- */
const telaFora = () => `<div class="fora"><img src="img/poltrona.jpg" alt="Seu corte, seu estilo." width="1206" height="862"><form id="login" novalidate><h1>Entrar</h1><p>Painel da Carequinha Barbearia</p><label class="cp">E-mail<input id="l-email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="cp">Senha<input id="l-senha" type="password" autocomplete="current-password"></label><button class="btn" id="l-ok">Entrar</button><p id="l-erro" role="alert"></p></form></div>`;
const telaEspera = () => `<div class="espera"><img src="img/icone.png" alt=""><p>${S.falha ? esc(S.falha) : 'Abrindo a agenda'}</p>${S.falha ? '<button class="btn" data-a="trecarga">Tentar de novo</button><button class="lk" data-a="tsair">Sair</button>' : ''}</div>`;

/* ---------- ações ---------- */
const abre = (t, v = '', f = {}) => { S.t.sh = { t, v }; S.t.f = f; };
const erro = (m, i) => { aviso(m); if (i) foco(i); return false; };
const limpa = () => { S.t.gav = false; S.t.filtro = 'todos'; S.t.q = S.t.qa = ''; S.t.pend = null; S.t.sh = null; };
const guardaV = () => S.t.prev.push({ a: aba(), m: S.t.modo });
const AT = {
  sairq: () => abre('sair'), sairtv: () => { S.view = 'app'; }, ttv: () => { S.t.sh = null; S.view = 'tv'; }, trecarga: () => { abreApp(); return false; },
  ttab: v => { if (aba() !== v) guardaV(); limpa(); S.t.tab = v; }, tneg: v => { if (pes() || aba() !== v) guardaV(); limpa(); S.t.modo = 'neg'; S.t.tab = v; }, tmenu: () => { S.t.gav = !S.t.gav; }, tperfis: () => { S.t.gav = false; abre('perfis'); },
  tpessoal: () => vaiPara('pes', 'fila'), tnegocio: () => { const h = pes() && aba(); vaiPara('neg', 'ind'); if (h) S.t.prev = [{ a: h, m: 'pes' }]; },
  tdia: v => { S.t.dia = v === hoje() ? null : v; }, tver: v => { S.t.ver = v; }, tmes: v => { S.t.mes = +v; }, teqf: v => { S.t.eqf = v; }, thist: v => abre('hist', v),
  tfecha: () => { S.t.sh = null; }, tper: v => { S.t.per = v; }, tfil: v => { S.t.filtro = v; }, tfcli: v => { S.t.filtroC = v; }, ftira: () => { S.t.f.foto = ''; },
  fsvc: v => { const f = S.t.f; f.svc = f.svc.includes(v) ? f.svc.filter(i => i !== v) : [...f.svc, v]; }, fforma: v => { S.t.f.forma = v; }, fplano: v => { S.t.f.plano = v; }, fcat: v => { S.t.f.cat = v; },
  fdpl: v => { const f = S.t.f, w = +v; f.dias = f.dias.includes(w) ? f.dias.filter(x => x !== w) : [...f.dias, w]; }, fvp: v => { S.t.f.p = v; S.t.f.q = 1; }, fvq: v => { S.t.f.q += +v; },
  tnmov: v => abre('mov', v, { d: '', v: '', forma: 'pix' }), tapmov: v => abre('apmov', v), tvende: () => abre('venda', '', { p: null, q: 1, forma: 'pix' }), tsenha: () => abre('senha', '', { s1: '', s2: '' }),
  tcham: v => { setTimeout(() => { S.t.chamou.push(v); pinta(''); }, 400); return false; },
  tepl: v => { const p = v && plano(v); abre('pl', v, p ? { nome: p.nome, preco: real(p.preco), usos: String(p.usos), svc: p.inc.slice(), dias: p.dias.slice() } : { nome: '', preco: '', usos: '4', svc: ['corte'], dias: [1, 2, 3, 4] }); },
  tesv: v => { const s = v && svc(v); abre('sv', v, s ? { nome: s.nome, preco: real(s.preco), dur: String(s.dur), cat: s.cat } : { nome: '', preco: '', dur: '30', cat: 'cb' }); },
  tepo: v => { const p = v && S.prod.find(x => x.id === v); abre('po', v, p ? { nome: p.nome, det: p.det, foto: p.foto || '', ic: 'pote', preco: real(p.preco), est: String(p.est) } : { nome: '', det: '', foto: '', ic: 'pote', preco: '', est: '1' }); },
  temsg: v => abre('msg', v, { txt: S.msg.find(x => x.id === v).txt })
};
const real = v => v.toFixed(2).replace('.', ',');
function vaiPara(modo, tab) { S.view = 'app'; S.t.modo = modo; S.t.tab = tab; S.t.sh = null; S.t.gav = false; S.t.ver = null; S.t.dia = null; S.t.prev = []; }
function voltaT() { const t = S.t; if (t.sh) { t.sh = null; return true; } if (t.gav) { t.gav = false; return true; } const x = t.prev.pop(); if (!x) return false; t.tab = x.a; t.modo = x.m; return true; }
