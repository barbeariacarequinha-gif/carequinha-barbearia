/* "Como usar": cada função do app em movimento, com um dedo tocando nas telas de verdade (demo.html) */
'use strict';

/* o que o dedo faz: t toca, d digita, s escolhe na lista, v só mostra, foto tira uma foto. "seletor|texto" acha pelo texto */
const pelo = (v, n) => ({ c: `Abra o menu e toque em *${n}*.`, a: [['t', '.ftm,.ham'], ['t', `.gv-m [data-v=${v}]`]] });
const AULAS = [
  { id: 'marcar', g: 'Operação', n: 'Marcar um horário', s: 'Pela agenda, em poucos toques', i: 'agenda', f: 1, p: [
    { c: 'A agenda mostra o dia inteiro, da hora que abre até a que fecha.', a: [['v', '.tl li:nth-child(5)']] },
    { c: 'Toque num *horário vago*.', a: [['t', '.bk.vago|11:00 às']] },
    { c: 'Comece a escrever o nome. Quem já é cliente aparece na hora, é só tocar.', a: [['d', '#f-nome', 'Diego'], ['t', '#sug button']] },
    { c: 'Escolha o que ele vai fazer. O app mostra o valor e se cabe no horário.', a: [['t', '.folha .chs button|Barba'], ['v', '.folha .res']] },
    { c: 'Toque em *Marcar horário*.', a: [['t', '[data-a=tmarcaok]']] },
    { c: 'Se quiser, avise o cliente. O WhatsApp abre com a mensagem pronta, é só enviar.', a: [['t', '#sh a.btn']] }] },
  { id: 'semmarcar', g: 'Operação', n: 'Chegou sem marcar', s: 'O app acha o próximo horário livre', i: 'mais', f: 1, p: [
    { c: 'Chegou alguém sem horário? Toque em *Chegou sem marcar*.', a: [['t', '[data-a=tencaixa]']] },
    { c: 'O app já escolhe o primeiro horário livre. Só falta o nome. O celular é opcional.', a: [['d', '#f-nome', 'Pedro Lima']] },
    { c: 'Marque, e ele já entra na agenda.', a: [['t', '[data-a=tmarcaok]'], ['v', '.bk.novo']] }] },
  { id: 'atender', g: 'Operação', n: 'Atender e receber', s: 'Do Iniciar até o dinheiro no caixa', i: 'tes', f: 1, p: [
    { c: 'Quando o cliente sentar, toque em *Iniciar*.', a: [['t', '.fino .mini']] },
    { c: 'O app lembra o que dá para oferecer. Se ele quiser, toque em *Colocar* e já soma no valor.', a: [['t', '#sh [data-a=tofpoe]']] },
    { c: 'Terminou? Toque em *Finalizar*.', a: [['t', '.fino .mini']] },
    { c: 'Escolha como ele pagou.', a: [['t', '[data-a=tpaga]|Pix']] },
    { c: 'Pronto: o valor entra no caixa, a comissão é calculada e a cadeira fica livre.', a: [['v', '.bk.foi|10:00 às']] }] },
  { id: 'mudar', g: 'Operação', n: 'Mudar ou desmarcar', s: 'Também serve para anotar falta', i: 'giro', f: 1, p: [
    { c: 'Toque no cliente que está marcado.', a: [['t', '.bk.marc|15:00', '.bk.marc|14:30']] },
    { c: 'Para trocar, toque em *Mudar horário*. Ao lado fica o *Desmarcar*.', a: [['v', '[data-a=tdesm]'], ['t', '[data-a=tmuda]']] },
    { c: 'Só aparecem os horários livres. Escolha o novo.', a: [['t', '.hrs button|17:00']] },
    { c: 'A agenda muda na hora, para toda a equipe.', a: [['v', '.bk.novo']] }] },
  { id: 'bloquear', g: 'Operação', n: 'Bloquear horário e almoço', s: 'Para ninguém marcar nesse tempo', i: 'trava', f: 1, p: [
    { c: 'Embaixo, toque em *Bloquear*.', a: [['t', '#et [data-v=pausa]']] },
    { c: 'Escolha o dia, a hora que começa e a que termina.', a: [['s', '[data-b=de]', '960'], ['s', '[data-b=ate]', '1020']] },
    { c: 'Se quiser, escreva o motivo e toque em *Bloquear*.', a: [['d', '#b-mot', 'Buscar produto'], ['t', '[data-a=tbok]']] },
    { c: 'O almoço já fica bloqueado todo dia. Aqui você muda a hora ou desliga.', a: [['v', '[data-a=talm]']] }] },
  { id: 'foto', g: 'Operação', n: 'Foto do corte', s: 'Para fazer igual da próxima vez', i: 'cam', f: 1, p: [
    { c: 'Toque no nome do cliente.', a: [['t', '.fino [data-a=tficha]']] },
    { c: 'Em *Fotos do corte* ficam as visitas passadas. Toque para ver grande.', a: [['t', '.fts button']] },
    { c: 'Dá para fazer igual da última vez.', a: [['v', '.ftg1'], ['t', '[data-a=tfotovolta]']] },
    { c: 'Para guardar o corte de hoje, toque em *Nova foto*. Peça a permissão do cliente antes.', a: [['foto', '.ftn'], ['v', '.fts button']] }] },
  { id: 'cliente', g: 'Operação', n: 'Cadastrar cliente', s: 'Nome, WhatsApp e anotação', i: 'gente', p: [pelo('cli', 'Clientes'),
    { c: 'Toque em *Cadastrar cliente*.', a: [['t', '[data-a=tncli]']] },
    { c: 'Coloque o nome e o WhatsApp.', a: [['d', '#f-nome', 'Marcelo Dias'], ['d', '#f-zap', '64999991234']] },
    { c: 'A anotação ajuda na próxima visita.', a: [['d', '#f-nota', 'Degradê baixo']] },
    { c: 'Salve. Na ficha dele ficam as visitas, as fotos e o plano.', a: [['t', '[data-a=tcliok]|Salvar cliente'], ['v', '.fts']] }] },
  { id: 'catalogo', g: 'Operação', n: 'Mudar preço de um serviço', s: 'Vale na hora para toda a equipe', i: 'livro', p: [pelo('svcs', 'Catálogo'),
    { c: 'Toque no serviço que quer mudar.', a: [['t', '[data-a=tesv]|Barba']] },
    { c: 'Troque o preço. Dá para mudar o tempo também.', a: [['d', '#f-preco', '38'], ['v', '#f-dur']] },
    { c: 'Salve. O preço novo vale para os próximos atendimentos.', a: [['t', '[data-a=tsvok]'], ['v', '[data-a=tesv]|Barba']] }] },
  { id: 'vender', g: 'Operação', n: 'Vender um produto', s: 'Sai do estoque e entra no caixa', i: 'cifrao', p: [pelo('vendas', 'Vendas'),
    { c: 'Toque em *Vender produto*.', a: [['t', '[data-a=tvende]']] },
    { c: 'Escolha o produto e a quantidade.', a: [['t', '[data-a=fvp]|Pomada'], ['t', '[data-a=fvq][data-v="1"]']] },
    { c: 'Escolha como pagou e confirme.', a: [['t', '.folha .seg button|Cartão'], ['t', '[data-a=tvendeok]']] },
    { c: 'O estoque baixa sozinho e a venda aparece aqui.', a: [['v', '.cxa .lin']] }] },
  { id: 'estoque', g: 'Operação', n: 'Cuidar do estoque', s: 'Produtos para vender e de uso', i: 'cubo', p: [pelo('prods', 'Estoque'),
    { c: 'Toque em *Cadastrar produto de venda*.', a: [['t', '[data-a=tepo]|Cadastrar']] },
    { c: 'Coloque o nome, o preço e quantos tem. A foto é opcional.', a: [['d', '#f-nome', 'Shampoo'], ['d', '#f-preco', '28'], ['d', '#f-est', '10']] },
    { c: 'Salve. O app avisa quando estiver acabando.', a: [['t', '[data-a=tpook]']] },
    { c: 'Chegou mais? Toque no *+*.', a: [['t', '.prd .qt button:last-child']] },
    { c: 'Em *Uso da barbearia* ficam as ferramentas e os materiais.', a: [['t', '[data-a=test2]|Uso']] }] },

  { id: 'caixa', g: 'Gestão', n: 'Ver o caixa e lançar despesa', s: 'O que entrou, saiu e sobrou', i: 'graf', p: [pelo('caixa', 'Financeiro'),
    { c: 'Aqui aparece quanto *sobrou*, o que entrou e o que saiu.', a: [['v', '.dest'], ['v', '.kp']] },
    { c: 'Embaixo, quanto entrou em Pix, cartão e dinheiro.', a: [['v', '.fp']] },
    { c: 'Pagou uma conta? Toque em *Lançar saída*.', a: [['t', '[data-a=tnmov][data-v=s]']] },
    { c: 'Escreva o que foi e o valor.', a: [['d', '#f-d', 'Lâminas'], ['d', '#f-v', '45'], ['t', '[data-a=tmovok]']] },
    { c: 'O caixa já desconta.', a: [['v', '.dest']] }] },
  { id: 'equipe', g: 'Gestão', n: 'Comissão da equipe', s: 'Mudar a porcentagem e pagar', i: 'time', p: [pelo('equipe', 'Equipe'),
    { c: 'Toque no colaborador.', a: [['t', '[data-a=tepr]|Gabriel']] },
    { c: 'Mude a comissão *por corte*. O app mostra quanto ele ganha.', a: [['d', '#f-cCorte', '55'], ['v', '#pv-c']] },
    { c: 'A *por plano* é dividida pelos usos do mês. Em cada volta do cliente, ele ganha uma parte.', a: [['v', '#pv-p']] },
    { c: 'Salve. Vale para os próximos atendimentos.', a: [['t', '[data-a=tprok]']] },
    { c: 'No dia de acertar, toque em *Pagar*. O valor sai do caixa sozinho.', a: [['t', '[data-a=tpgcom]']] }] },
  { id: 'assinar', g: 'Gestão', n: 'Vender e consultar plano', s: 'Pelo nome ou pelo celular', i: 'coroa', p: [pelo('socios', 'Assinaturas'),
    { c: 'Para consultar, escreva o nome ou o celular. Aparece quantos usos restam.', a: [['d', '#t-qa', 'Lucas'], ['v', '#lista .lin']] },
    { c: 'Para vender, toque em *Novo assinante*.', a: [['d', '#t-qa', ''], ['t', '[data-a=tnass]']] },
    { c: 'Escolha o cliente e o plano.', a: [['d', '#f-nome', 'Caio'], ['t', '#sug button'], ['t', '.pls .op|Corte e barba']] },
    { c: 'Ative. O valor entra no caixa e o plano vale por 30 dias.', a: [['t', '[data-a=tassok]'], ['v', '.pln']] }] },
  { id: 'meta', g: 'Gestão', n: 'Relatórios e meta do mês', s: 'Quanto falta para bater', i: 'indic', p: [pelo('ind', 'Relatórios'),
    { c: 'Aqui fica o faturamento do mês e, embaixo, a *meta*.', a: [['v', '.dest'], ['v', '.mt']] },
    { c: 'Para trocar a meta, toque em *Mudar*.', a: [['t', '[data-a=tmeta]']] },
    { c: 'Coloque quanto quer faturar. Dá para ter uma meta de comissão para cada colaborador.', a: [['d', '#f-m_casa', '18.000'], ['t', '[data-a=tmetaok]']] },
    { c: 'O app mostra quanto falta e quanto dá por dia.', a: [['v', '.mt small']] },
    { c: 'Mais abaixo ficam a comparação com o mês passado, os serviços mais pedidos e os horários cheios.', a: [['v', '.cmp'], ['v', '.bars'], ['v', '.hb']] }] },

  { id: 'opor', g: 'Crescimento', n: 'Oportunidades', s: 'Quem chamar para vender mais', i: 'alvo', f: 1, p: [
    { c: 'Embaixo, toque em *Oportunidades*.', a: [['t', '#et [data-v=opor]']] },
    { c: 'O app acha sozinho quem precisa renovar, quem sumiu e quem nunca fez um serviço.', a: [['v', '.ofs .cxa'], ['v', '.ofs .cxa:last-child']] },
    { c: 'Toque no botão ao lado do nome. O WhatsApp abre com a mensagem pronta.', a: [['t', '.ofs a.mini']] }] },
  { id: 'oferta', g: 'Crescimento', n: 'Criar uma oferta', s: 'Sobrancelha, hidratação e outros', i: 'tag', p: [pelo('opor', 'Oportunidades'),
    { c: 'Toque em *Nova oferta*.', a: [['t', '[data-a=teof]|Nova']] },
    { c: 'Escolha o serviço que quer vender mais.', a: [['t', '.folha .chs button|Hidratação']] },
    { c: 'Escolha para quem: quem nunca fez ou quem fez faz tempo.', a: [['v', '.folha .seg'], ['v', '.folha .res']] },
    { c: 'Salve. O app monta a lista e ainda lembra a equipe quando o cliente sentar.', a: [['t', '[data-a=tofok]'], ['v', '.ofs .cxa:last-child']] }] },
  { id: 'whats', g: 'Crescimento', n: 'Mudar as mensagens', s: 'O texto que vai no WhatsApp', i: 'zap', p: [pelo('whats', 'WhatsApp'),
    { c: 'Aqui ficam os textos prontos. Toque em *Editar texto*.', a: [['t', '[data-a=temsg]']] },
    { c: 'Escreva do seu jeito. O que está entre chaves, como {nome}, o app troca sozinho.', a: [['d', '#f-txt', 'Fala, {nome}! Seu horário está marcado: {dia}, às {hora}. Até lá!']] },
    { c: 'Salve e pronto.', a: [['t', '[data-a=tmsgok]'], ['v', '.zp']] }] },

  { id: 'horario', g: 'Sistema', n: 'Horário da barbearia', s: 'A que horas abre e fecha', i: 'agenda', p: [pelo('perfil', 'Perfil'),
    { c: 'Em *Horário da agenda*, toque em *Mudar*.', a: [['t', '[data-a=thora]']] },
    { c: 'Mude a hora de cada dia, ou desligue o dia que não abre.', a: [['s', '[data-h^="6"][data-h$="1"]', '1080']] },
    { c: 'Salve. A agenda já se ajusta.', a: [['t', '[data-a=thoraok]'], ['v', '.par']] }] },
  { id: 'tv', g: 'Sistema', n: 'Colocar na TV', s: 'Quem está na cadeira e os próximos', i: 'tv', p: [pelo('perfil', 'Perfil'),
    { c: 'No aparelho ligado na TV, entre no app e toque em *Abrir na TV*.', a: [['t', '.cxa [data-a=ttv]']] },
    { c: 'Mostra a cadeira e os próximos, e atualiza sozinha.', a: [['v', '.tv-b']] }] },
  { id: 'planos', g: 'Sistema', n: 'Mudar um plano', s: 'Preço, usos e dias que vale', i: 'coroa', p: [pelo('plano', 'Plano'),
    { c: 'No plano que quer mudar, toque em *Editar*.', a: [['t', '[data-a=tepl]|Editar']] },
    { c: 'Mude o preço, os usos ou os dias da semana.', a: [['d', '#f-preco', '130'], ['v', '[data-a=fdpl]']] },
    { c: 'Salve. Quem já pagou continua com o plano antigo até vencer.', a: [['t', '[data-a=tplok]'], ['v', '.dest strong']] }] },
  { id: 'cor', g: 'Sistema', n: 'Trocar a cor do app', s: 'Muda para toda a equipe', i: 'engr', p: [pelo('config', 'Configurações'),
    { c: 'Toque na cor que quiser.', a: [['t', '[data-a=tcor][data-v=azul]']] },
    { c: 'Muda na hora, em todos os aparelhos e na TV.', a: [['t', '[data-a=tcor][data-v=verde]'], ['t', '[data-a=tcor][data-v=amarelo]']] }] },

  { id: 'comissao', g: 'Meus ganhos', n: 'Ver minha comissão', s: 'De hoje, da semana e do mês', i: 'carteira', f: 2, p: [
    { c: 'Embaixo, toque em *Comissão*.', a: [['t', '#et [data-v=ganhos]']] },
    { c: 'Aqui aparece quanto você já ganhou no mês.', a: [['v', '.dest']] },
    { c: 'Se tiver meta, mostra quanto falta.', a: [['v', '.mt']] },
    { c: 'Dá para ver só o de hoje ou dos últimos 7 dias.', a: [['t', '[data-a=tper][data-v=semana]'], ['t', '[data-a=tper][data-v=hoje]']] },
    { c: 'E separado em cortes e planos.', a: [['v', '.par']] }] }
];
const aulasDe = () => AULAS.filter(a => papel() === 'func' ? a.f : a.f !== 2);
const negrito = t => esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>');
Object.assign(TE, {
  ajuda() {
    const l = aulasDe(); return `<p class="dica">Toque para ver cada função em movimento, passo a passo. É um exemplo, nada muda na sua agenda.</p><div class="col2 ajs">${[...new Set(l.map(a => a.g))].map(g => cx(`<h2>${g}</h2>${l.filter(a => a.g === g).map(a => `<button class="lin" data-a="taula" data-v="${a.id}"><i class="aji">${ic(a.i, 24)}</i><span><b>${a.n}</b><small>${a.s}</small></span>${ic('play', 24)}</button>`).join('')}`)).join('')}</div>`;
  }
});
Object.assign(AT, { tajuda: () => { guardaV(); limpa(); S.t.tab = 'ajuda'; }, taula: v => { AULA.abre(v); return false; }, tvolta: () => { if (!voltaT()) vaiPara(papel() === 'func' ? 'pes' : 'neg', papel() === 'func' ? 'fila' : 'config'); } });

const AULA = (() => {
  const L = 390, A = 720; let cx0, fr, dedo, id = '', passo = 0, vez = 0, parado = false, solta = [], olho;
  const $ = q => cx0.querySelector(q), aula = () => AULAS.find(a => a.id === id), doc = () => fr.contentDocument;
  const acorda = () => { solta.forEach(f => f()); solta = []; };
  async function espera(ms, v) { let t = 0; while (t < ms) { if (v !== vez) throw 'sai'; if (parado) await new Promise(r => solta.push(r)); else { const p = Math.min(60, ms - t); await new Promise(r => setTimeout(r, p)); t += p; } } if (v !== vez) throw 'sai'; }
  const acha1 = s => { const i = s.indexOf('|'), c = i < 0 ? s : s.slice(0, i), t = i < 0 ? '' : s.slice(i + 1), j = doc().querySelector('#sh.on'); return [...doc().querySelectorAll(c)].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && (!t || e.textContent.includes(t)) && (!j || j.contains(e) || !e.closest('#es,#eh,#et')); })[0]; };
  async function pega(ss, v) { for (let k = 0; k < 40; k++) { for (const s of ss) { const e = acha1(s); if (e) return e; } await espera(50, v); } console.error('Aula ' + id + ', passo ' + passo + ': não achei ' + ss.join(' ou ')); return null; }
  /* leva o pedaço da tela para onde dá para ver */
  async function mostra(e, v, ja) {
    for (let c = e.parentElement; c; c = c.parentElement) if (c.matches('.scr,.folha,.gv-m,.hs')) {
      const a = e.getBoundingClientRect(), b = c.getBoundingClientRect(), hs = c.matches('.hs'), m = hs ? 20 : 90, ini = hs ? a.left : a.top, fim = hs ? a.right : a.bottom, bi = hs ? b.left : b.top, bf = hs ? b.right : b.bottom;
      if (ini >= bi + (hs ? 0 : 10) && fim <= bf - m) continue; const d = fim - ini > (bf - bi) * .7 ? ini - bi - 30 : (ini + fim) / 2 - (bi + bf) / 2, de = hs ? c.scrollLeft : c.scrollTop, ate = Math.max(0, de + d);
      if (ja) c[hs ? 'scrollLeft' : 'scrollTop'] = ate; else for (let k = 1; k <= 22; k++) { const x = k / 22, y = x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2; c[hs ? 'scrollLeft' : 'scrollTop'] = de + (ate - de) * y; await espera(16, v); }
    }
  }
  const vaiD = e => { const r = e.getBoundingClientRect(), x = Math.min(L - 16, r.left + r.width / 2), y = Math.min(A - 14, r.top + Math.min(r.height / 2, 120)); dedo.style.transform = `translate(${x}px,${y}px)`; dedo.classList.add('on'); };
  const muda = (e, val) => { e.value = val; e.dispatchEvent(new (fr.contentWindow.Event)('input', { bubbles: true })); };
  async function faz([o, s, val], v, ja) {
    const e = await pega(o === 't' && val ? [s, val] : [s], v); if (!e) return; await mostra(e, v, ja); if (!ja) { vaiD(e); await espera(620, v); }
    if (o === 'v') { if (!ja) { e.classList.add('olha'); await espera(1100, v); e.classList.remove('olha'); } return; }
    if (!ja) { dedo.classList.remove('toca'); void dedo.offsetWidth; dedo.classList.add('toca'); await espera(170, v); }
    if (o === 't') e.click(); if (o === 's') muda(e, val);
    if (o === 'd') { if (ja) muda(e, val); else if (!val) { muda(e, ''); } else for (let k = 1; k <= val.length; k++) { const x = doc().getElementById(e.id) || e; muda(x, val.slice(0, k)); await espera(Math.min(85, 1500 / val.length), v); } }
    if (o === 'foto') { const cid = e.querySelector('input').dataset.corte; await fr.contentWindow.DEMO.foto(cid); }
    await espera(ja ? 130 : 560, v);
  }
  function legenda() {
    const a = aula(), fim = passo >= a.p.length; $('.al-b').innerHTML = a.p.map((_, i) => `<i class="${i < passo ? 'ok' : i === passo ? 'on' : ''}"></i>`).join(''); $('h1').textContent = a.n;
    const l = aulasDe(), px = l[l.indexOf(a) + 1]; $('.al-t').innerHTML = fim ? '<p>Pronto! É só isso.</p>' : `<p>${negrito(a.p[passo].c)}</p>`; cx0.classList.toggle('acabou', fim);
    $('.al-c').innerHTML = fim ? `<button class="btn2" data-l="de0">${ic('giro', 21)}Ver de novo</button>${px ? `<button class="btn" data-l="px" data-v="${px.id}">Próxima</button>` : '<button class="btn" data-l="x">Fechar</button>'}` : `<button class="al-r" data-l="ant" ${passo ? '' : 'disabled'} aria-label="Passo anterior">${ic('volta', 26)}</button><button class="al-r g" data-l="pausa" aria-label="${parado ? 'Continuar' : 'Pausar'}">${ic(parado ? 'play' : 'pausa', 28)}</button><button class="al-r" data-l="prox" aria-label="Próximo passo">${ic('ir', 26)}</button>`;
  }
  async function roda(de) {
    const v = ++vez, a = aula(); parado = false; acorda(); passo = de; legenda(); dedo.classList.remove('on', 'toca');
    try {
      for (let k = 0; !fr.contentWindow?.DEMO?.pronto(); k++) { if (k > 200) { $('.al-t').innerHTML = '<p>Não consegui abrir. Confira a internet e tente de novo.</p>'; return; } await espera(60, v); }
      cx0.classList.add('indo'); doc().documentElement.dataset.cor = corAtual(); await fr.contentWindow.DEMO.zera(papel()); if (v !== vez) return;
      for (let i = 0; i < de; i++) { for (const x of a.p[i].a) await faz(x, v, true); fr.contentWindow.DEMO.fechaZap(); }
      cx0.classList.remove('indo');
      for (; passo < a.p.length; passo++) { legenda(); const t0 = performance.now(); await espera(650, v); for (const x of a.p[passo].a) await faz(x, v); await espera(Math.max(1300, a.p[passo].c.length * 52 - (performance.now() - t0)), v); fr.contentWindow.DEMO.fechaZap(); }
      dedo.classList.remove('on'); legenda();
    } catch (e) { if (e !== 'sai') console.error(e); }
  }
  function mede() { if (!cx0?.isConnected) return; const p = $('.al-p'), k = Math.min(1, (p.clientHeight - 20) / A, (p.clientWidth - 40) / L); $('.al-f').style.cssText = `width:${L * k}px;height:${A * k}px`; $('.al-i').style.transform = `scale(${k})`; }
  return {
    get aberta() { return !!cx0?.isConnected; }, get estado() { return { id, passo, fim: !!cx0?.classList.contains('acabou') }; }, vai: roda,
    abre(q) {
      id = q; if (!this.aberta) {
        cx0 = document.createElement('div'); cx0.className = 'aula'; cx0.setAttribute('role', 'dialog'); cx0.setAttribute('aria-label', 'Como usar');
        cx0.innerHTML = `<div class="tela"><header><div class="al-b"></div><div class="al-h"><button class="vt" data-l="x" aria-label="Voltar">${ic('volta', 24)}</button><h1></h1></div></header><div class="al-p"><div class="al-f"><div class="al-i" style="width:${L}px;height:${A}px"><iframe src="demo.html" title="Exemplo" tabindex="-1" aria-hidden="true"></iframe><i class="dedo"></i></div></div></div><div class="al-t" aria-live="polite"></div><div class="al-c"></div></div>`;
        document.getElementById('eq').append(cx0); fr = $('iframe'); dedo = $('.dedo'); olho = new ResizeObserver(mede); olho.observe($('.al-p'));
        cx0.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b || b.disabled) return; const x = b.dataset.l; if (x === 'x') AULA.fecha(); if (x === 'ant') roda(Math.max(0, passo - 1)); if (x === 'prox') { if (passo + 1 >= aula().p.length) { vez++; passo = aula().p.length; dedo.classList.remove('on'); legenda(); } else roda(passo + 1); } if (x === 'de0') roda(0); if (x === 'px') AULA.abre(b.dataset.v); if (x === 'pausa') { parado = !parado; if (!parado) acorda(); legenda(); } });
      }
      roda(0);
    },
    fecha() { vez++; acorda(); olho?.disconnect(); cx0?.remove(); }
  };
})();
