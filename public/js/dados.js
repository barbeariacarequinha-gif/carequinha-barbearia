/* Estado e regras da agenda, dos planos e da comissão */
'use strict';

const ZAP = '5564992625888';
const HORA = {};
const CATS = [{ id: 'cb', nome: 'Cabelo e barba' }, { id: 'cu', nome: 'Cuidados' }, { id: 'tr', nome: 'Transformação' }];
const FORMAS = { pix: 'Pix', cartao: 'Cartão', dinheiro: 'Dinheiro', plano: 'Plano' };
const WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const WDL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const agoraD = () => new Date();
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
const soma = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const hoje = () => iso(agoraD());
const agora = () => { const d = agoraD(); return d.getHours() * 60 + d.getMinutes(); };
const hm = m => p2(Math.floor(m / 60)) + ':' + p2(Math.round(m) % 60);
const dura = m => { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? p2(m % 60) : '') : m + ' min'; };
const uns = m => { const x = Math.max(5, Math.round(m / 5) * 5); return x >= 60 ? dura(x) : x + ' min'; };
const cerca = m => (Math.round(m / 5) * 5 >= 60 ? 'cerca de ' : 'uns ') + uns(m);
const din = v => (v < 0 ? '− ' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const din0 = v => (v < 0 ? '− ' : '') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dig = t => String(t || '').replace(/\D/g, '');
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const pri = t => String(t).split(' ')[0];
const mascara = t => { const d = dig(t).slice(0, 11); if (d.length < 3) return d; const m = d.length > 10 ? 7 : 6; return '(' + d.slice(0, 2) + ') ' + d.slice(2, m) + (d.length > m ? '-' + d.slice(m) : ''); };
const diaTxt = s => { const d = deIso(s), h = hoje(); return (s === h ? 'Hoje' : s === soma(h, -1) ? 'Ontem' : cap(WDL[d.getDay()])) + ', ' + d.getDate() + ' de ' + MES[d.getMonth()]; };
const diaCurto = s => { const d = deIso(s); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1); };
const numero = t => { const n = parseFloat(String(t ?? '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const S = {
  view: 'abrindo', eqv: 'app', eu: null, papel: null, svc: [], eq: [], prod: [], uso: [], planos: [], plAss: {}, ass: [], ag: [], marc: [], cad: {}, livres: {}, mov: [], fech: {}, cl: [], msg: [], obs: {},
  t: { tab: 'fila', modo: 'pes', gav: false, ver: null, dia: null, mes: 0, eqf: 'all', per: 'mes', prev: [], sh: null, f: {}, filtro: 'todos', filtroC: 'todos', q: '', qa: '', est: 'venda', b: {} }
};

/* ---------- regras ---------- */
const svc = id => S.svc.find(x => x.id === id);
const prof = id => S.eq.find(x => x.id === id) || S.eq[0];
const VAZIO = { id: '', nome: 'removido', preco: 0, usos: 1, inc: [], dias: [] };
const plano = id => S.plAss[id] || S.planos.find(x => x.id === id) || VAZIO;   // 'as:...' é o plano como foi vendido
const junta = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '';
const nomesSvc = l => junta(l.map(i => svc(i)?.nome).filter(Boolean).map((x, i) => i ? x.toLowerCase() : x));
const oque = a => { const e = nomesSvc(a.svc); return a.plano ? 'Plano ' + plano(a.plano).nome.toLowerCase() + (e ? ' + ' + e.toLowerCase() : '') : e; };
const totP = l => l.reduce((a, i) => a + (svc(i)?.preco || 0), 0);
const durDe = a => a.svc.reduce((t, i) => t + (svc(i)?.dur || 0), 0) + (a.plano ? plano(a.plano).inc.reduce((t, i) => t + (svc(i)?.dur || 0), 0) : 0) || 30;
const ativos = () => S.eq.filter(p => p.on);

const cliId = id => S.cl.find(c => c.cid === id);
const cliZap = z => dig(z).length >= 10 ? S.cl.find(c => c.zap === dig(z)) : undefined;
const assDe = x => { const id = typeof x === 'string' ? x : x?.cid || cliZap(x?.zap)?.cid; return id ? S.ass.find(a => a.cid === id) : undefined; };
/* plano: paga uma vez, usa tantas vezes no mês, só nos dias combinados. Horário já marcado conta como uso reservado */
const DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const diasPl = p => { const l = p.dias.slice().sort((a, b) => a - b); return l.length === 1 ? DS[l[0]] : l.every((x, i) => !i || x === l[i - 1] + 1) ? 'de ' + DS[l[0]] + ' a ' + DS[l[l.length - 1]] : junta(l.map(x => DS[x])); };
const restam = a => Math.max(0, plano(a.plano).usos - a.us);
const reserv = (a, exc) => [...S.marc, ...Object.values(S.cad)].filter(m => m && m.plano === a.plano && m.id !== exc).length;
const usosT = n => n === 1 ? '1 uso' : n + ' usos';
function naoPl(a, dia = hoje(), exc) { const p = plano(a.plano); return a.vence < dia ? 'O plano venceu em ' + diaCurto(a.vence) : restam(a) - reserv(a, exc) < 1 ? 'Já usou ou marcou os ' + p.usos + ' usos' : !p.dias.includes(deIso(dia).getDay()) ? 'O plano vale ' + diasPl(p) : ''; }
const usoPl = (a, dia, exc) => !a || naoPl(a, dia, exc) ? null : a.plano;

/* comissão é de cada colaborador: % sobre o corte avulso e % sobre o plano, dividida pelos usos do mês */
const comPl = (pl, p) => pl.preco * (p?.cPlano || 0) / 100 / pl.usos;
const comSv = a => a.cs ?? (a.st !== 'ok' ? 0 : a.svc.reduce((t, i) => t + (svc(i)?.preco || 0), 0) * (prof(a.p).cCorte || 0) / 100);
const comPa = a => a.cp ?? (a.st !== 'ok' || !a.plano ? 0 : comPl(plano(a.plano), prof(a.p)));
const comDe = a => comSv(a) + comPa(a);

/* agenda: grade de 30 em 30 minutos, da hora que abre até a que fecha */
const horaDe = dia => HORA[deIso(dia).getDay()];
const bate = (a, b, c, e) => a < e && c < b;
const durS = a => Math.max(30, Math.ceil(durDe(a) / 30) * 30);
function ocup(p, dia, exc) {
  const r = S.ag.filter(a => a.p === p && a.dia === dia).map(a => ({ t: a.st, ini: a.ini, fim: a.ini + a.dur, x: a })), c = S.cad[p];
  if (c && dia === c.dia) r.push({ t: 'cad', ini: c.ini, fim: c.ini + c.dur, x: c });
  S.marc.filter(m => m.p === p && m.dia === dia && m.id !== exc).forEach(m => r.push({ t: m.st, ini: m.ini, fim: m.ini + m.dur, x: m }));
  const al = prof(p).almoco; if (al && !S.livres[dia + p] && !r.some(o => bate(o.ini, o.fim, al[0], al[1]))) r.push({ t: 'bloq', ini: al[0], fim: al[1], x: { id: 'al|' + dia + '|' + p, cli: 'Almoço', fixo: true } });
  return r.sort((a, b) => a.ini - b.ini);
}
function grade(p, dia) {
  const h = horaDe(dia); if (!h) return null; const r = []; let t = h[0];
  const vaz = (a, b) => { while (a < b) { const n = Math.min(b, (Math.floor(a / 30) + 1) * 30); if (n - a > 9) r.push({ t: 'vago', ini: a, fim: n }); a = n; } };
  ocup(p, dia).forEach(o => { vaz(t, o.ini); r.push(o); t = Math.max(t, o.fim); }); vaz(t, h[1]); return r;
}
const cabe = (p, dia, ini, dur, exc) => { const h = horaDe(dia); return !!h && ini >= h[0] && ini + dur <= h[1] && !ocup(p, dia, exc).some(o => bate(ini, ini + dur, o.ini, o.fim)); };
function vagas(p, dia, dur, exc) { const h = horaDe(dia), r = []; if (!h) return r; for (let t = h[0]; t + dur <= h[1]; t += 30) if ((dia !== hoje() || t + 30 > agora()) && cabe(p, dia, t, dur, exc)) r.push(t); return r; }
const marcados = (p, dia) => S.marc.filter(m => m.st === 'marc' && (!p || m.p === p) && m.dia === dia).sort((a, b) => a.ini - b.ini);
/* busca por nome (sem ligar para acento) ou por pedaço do celular */
const simples = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const acerta = (q, nome, zap) => { const n = dig(q); return !simples(q) || (n && !/[a-z]/i.test(q) ? dig(zap).includes(n) : simples(nome).includes(simples(q))); };

function faixa(per) { const h = hoje(); return per === 'hoje' ? [h, h] : per === 'semana' ? [soma(h, -6), h] : [h.slice(0, 8) + '01', h]; }
const resumo = (per, p) => resumoR(...faixa(per), p);
function resumoR(a, b, p) {
  const l = S.ag.filter(x => x.dia >= a && x.dia <= b && (!p || x.p === p)), at = l.filter(x => x.st === 'ok'), av = at.filter(x => x.valor > 0);
  const serv = at.reduce((t, x) => t + x.valor, 0), out = p ? 0 : S.mov.filter(m => m.t === 'e' && m.dia >= a && m.dia <= b).reduce((t, m) => t + m.v, 0);
  return { a, b, at, n: at.length, saiu: l.length - at.length, serv, out, fat: serv + out, tick: av.length ? serv / av.length : 0, com: at.reduce((t, x) => t + comDe(x), 0) };
}
function extrato(per) {
  const [a, b] = faixa(per), r = S.mov.filter(m => m.dia >= a && m.dia <= b).slice();
  S.ag.filter(x => x.st === 'ok' && x.valor > 0 && x.dia >= a && x.dia <= b).forEach(x => r.push({ id: x.id, t: 'e', dia: x.dia, h: x.ini, d: nomesSvc(x.svc) + ', ' + x.cli, v: x.valor, forma: x.forma, cat: 'Atendimento' }));
  return r.sort((x, y) => x.dia < y.dia ? 1 : x.dia > y.dia ? -1 : (y.h ?? 9999) - (x.h ?? 9999));
}
const clientes = () => S.cl;
/* ofertas: quem nunca fez o serviço, ou fez há mais tempo que o escolhido */
const ultS = (cid, s) => S.feitos[cid]?.[s];
const temS = (cid, s) => assDe(cid) && assDe(cid).vence >= hoje() && restam(assDe(cid)) > 0 && plano(assDe(cid).plano).inc.includes(s) || [...S.marc, ...Object.values(S.cad)].some(m => m && m.cid === cid && (m.svc.includes(s) || (m.plano && plano(m.plano).inc.includes(s))));
const serveO = (o, cid) => { const d = ultS(cid, o.svc); return !!svc(o.svc)?.on && !temS(cid, o.svc) && (o.quem === 'nunca' ? !d : !!d && d < soma(hoje(), -o.dias)); };
const ofertasDe = cid => S.ofe.filter(o => serveO(o, cid));
const chamouHa = (cid, m, n) => { const d = S.cham[cid + '|' + m]; return !!d && d < hoje() && d > soma(hoje(), -n); };   // chamado há pouco sai da lista; o de hoje fica marcado
const texto = (id, v) => troca1(S.msg.find(x => x.id === id)?.txt || '', v);
function troca1(t0, v) { return t0.replace(/\{(\w+)\}/g, (t, k) => ({ nome: 'Rafael', dia: 'quinta, 14 de janeiro', hora: '16:00', barbeiro: 'Carequinha', ...v }[k] ?? t)); }
const linkZap = (z, t) => 'https://wa.me/55' + dig(z) + '?text=' + encodeURIComponent(t);
