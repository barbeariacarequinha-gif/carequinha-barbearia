/* Ícones e peças pequenas */
'use strict';

const PATHS = { 'n-fila': '<rect x="3" y="4.5" width="18" height="16.500" rx="3.200"/><path d="M8 2.500v4M16 2.500v4M3 9.200h18M8.800 14.800l2.300 2.200 4.200-4.300"/>', 'n-pausa': '<rect x="4" y="10.500" width="16" height="11" rx="2.600"/><path d="M7.500 10.500V7a4.500 4.500 0 0 1 9 0v3.500"/>', 'n-ganhos': '<rect x="2.500" y="7.500" width="19" height="13.500" rx="2.800"/><path d="M4.200 7.700l11.600-4.200a1.700 1.700 0 0 1 2.300 1.600v2.400"/><circle cx="17" cy="14.200" r="1.300"/>', 'n-opor': '<path d="M9.300 18.300c0-1.500-.6-2.300-1.500-3.300a5.800 5.800 0 1 1 8.400 0c-.9 1-1.500 1.800-1.500 3.300zM10.300 21.500h3.400M12 1.500v1.300M4.300 4.300l1 1M19.700 4.300l-1 1M1.700 11.500H3M21 11.500h1.300"/>',
  volta: '<path d="M15 5l-7 7 7 7"/>', ir: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  sai: '<path d="M14 4H5v16h9M10 12h10M16.500 8l4 4-4 4"/>', lixo: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  casa: '<path d="M4 11.200l8-7 8 7V20h-5.500v-5h-5v5H4z"/>', tes: '<circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="18" r="2.500"/><path d="M8 16L18 4M16 16L6 4"/>',
  fila: '<circle cx="6" cy="7" r="2.200"/><circle cx="13" cy="7" r="2.200"/><circle cx="19.500" cy="8" r="1.600"/><path d="M2.800 19v-3.500a3.200 3.200 0 0 1 6.400 0V19M9.800 19v-3.500a3.200 3.200 0 0 1 6.400 0V19M18.500 13a2.600 2.600 0 0 1 3 2.600V19"/>',
  poste: '<path d="M8 6.500h8v11H8zM7 6.500h10M7 17.500h10M9 6.500a3 3 0 0 1 6 0M9.500 17.500V20h5v-2.500M8 12.500l8-4M8 16.500l8-4"/>',
  tag: '<path d="M12.500 3.500H20V11l-9 9-7.500-7.500z"/><circle cx="16" cy="7.700" r="1.200"/>', camadas: '<path d="M12 4l9 4.500-9 4.500-9-4.500z"/><path d="M3 12.500l9 4.500 9-4.500M3 16.500L12 21l9-4.500"/>', sacola: '<path d="M5 8.500h14l1 12H4z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
  user: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c.6-4.200 3.600-6 7.500-6s6.900 1.800 7.500 6"/>', sino: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21.300h4"/>',
  zap: '<path d="M4 20l1.300-4A8 8 0 1 1 8.200 19z"/><path d="M9.300 8.800c-.3 3 2.800 6 5.800 5.800l.6-1.700-2-1-.9.900c-1-.4-1.700-1.200-2.100-2.100l.9-.9-.9-2z"/>', pix: '<path d="M12 3l9 9-9 9-9-9z"/><path d="M8 12l4-4 4 4-4 4z"/>', cart: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>', loja: '<path d="M5 10v10h14V10M3 10l2-6h14l2 6zM10 20v-5h4v5"/>',
  pote: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M5.500 10V6h13v4M8 14.500h8"/>', gota: '<path d="M9 8h6v3l2 2.500V21H7v-7.500L9 11zM10 8V3h4v5"/>', frasco: '<path d="M7 9h10v12H7zM10 9V6h4v3M12 6V3h4M10 14h4"/>',
  graf: '<path d="M5 20v-8M12 20V5M19 20v-11"/>', cx: '<path d="M4 7h16v12H4zM4 7l2-3h12l2 3M9.500 13h5"/>', aj: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', tv: '<rect x="3" y="5" width="18" height="12" rx="1.500"/><path d="M8.500 21h7"/>', pausa: '<path d="M9 6v12M15 6v12"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500z"/>', chave: '<circle cx="8" cy="15.500" r="4"/><path d="M11 12.500l8.500-8.500M16 7.500l3 3"/>', gente: '<circle cx="9" cy="8" r="3.300"/><path d="M2.500 20c.5-3.700 3-5.300 6.500-5.300s6 1.600 6.500 5.300M16 5a3.300 3.300 0 0 1 0 6.200M18 15c2 .6 3.200 2.200 3.500 5"/>'
};
Object.assign(PATHS, {
  play: '<path d="M8 5.200v13.600a.8.8 0 0 0 1.200.7l11-6.800a.8.8 0 0 0 0-1.400l-11-6.800a.8.8 0 0 0-1.200.7z"/>', carteira: '<rect x="3" y="7" width="18" height="13" rx="2.600"/><path d="M5 7l10.500-3.500a1.500 1.500 0 0 1 2 1.400V7M16.500 13.500h.6"/>',
  time: '<circle cx="12" cy="8.500" r="3"/><path d="M6.500 19.500c.3-3.400 2.300-5 5.500-5s5.200 1.600 5.500 5M5.500 6.200a2.400 2.400 0 0 0-.300 4.600M18.500 6.200a2.400 2.400 0 0 1 .300 4.600M2.500 17.300c.1-1.900.9-3.200 2.400-3.800M21.500 17.300c-.1-1.900-.9-3.200-2.400-3.800"/>',
  engr: '<circle cx="12" cy="12" r="3.200"/><path d="M10.300 3.500h3.400l.5 2.400 1.700.7 2.100-1.400 2.400 2.400-1.400 2.100.7 1.700 2.400.5v3.400l-2.400.5-.7 1.700 1.400 2.100-2.400 2.400-2.100-1.400-1.700.7-.5 2.400h-3.400l-.5-2.400-1.700-.7L6 21.900l-2.400-2.400L5 17.400l-.7-1.700-2.400-.5v-3.400l2.400-.5L5 9.600 3.600 7.500 6 5.100l2.100 1.400 1.700-.7z" transform="translate(1.150 .200) scale(.904 .900)"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', livro: '<path d="M12 6.500C10 5 7 5 3.500 5.500v13C7 18 10 18 12 19.500c2-1.500 5-1.500 8.500-1v-13C17 5 14 5 12 6.500zM12 6.500v13"/>', cubo: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
  cifrao: '<path d="M12 3v18M16.500 7.500C16 6 14.300 5.300 12 5.300c-2.600 0-4.500 1.200-4.500 3.200 0 4.500 9.200 2.300 9.200 6.900 0 2-2 3.300-4.700 3.300-2.500 0-4.400-1-4.900-2.700"/>', giro: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500V8H15"/>',
  alvo: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.800"/><circle cx="12" cy="12" r="1"/>', coroa: '<path d="M4 8l4 4 4-7 4 7 4-4-1.500 11h-13z"/>',
  agenda: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8"/>', trava: '<rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.200"/>',
  indic: '<path d="M3.500 20h17M6.500 16v-5M12 16V5M17.500 16V9"/>'
});
const ic = (n, s = 24) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[n]}</svg>`;
const rosto = (p, s = 52) => p.foto ? `<img class="rosto" src="${esc(p.foto)}" alt="" style="width:${s}px;height:${s}px">` : `<span class="rosto ini" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .4)}px">${esc(p.nome[0].toUpperCase())}</span>`;
const POSTE = (cl = '') => `<div class="poste ${cl}" aria-hidden="true"><i class="tp"></i><i class="vd"><b></b></i><i class="bs"></i></div>`;
const largoOn = () => matchMedia('(min-width:1000px)').matches;
/* cor do app: vale para a barbearia toda e fica guardada no aparelho para a tela de entrar */
const CORES = [['vermelho', 'Vermelho', '#c5231c'], ['laranja', 'Laranja', '#ee7a1d'], ['amarelo', 'Amarelo', '#f2b61d'], ['verde', 'Verde', '#177f49'], ['azul', 'Azul', '#2563d9'], ['roxo', 'Roxo', '#7a3fd1'], ['branco', 'Branco', '#ece7de']];
function aplicaCor(c) { if (!CORES.some(x => x[0] === c)) c = 'vermelho'; document.documentElement.dataset.cor = c; if (!window.DEMO) try { localStorage.setItem('carequinha-cor', c); } catch { /* sem espaço */ } }
const corAtual = () => document.documentElement.dataset.cor;
{ let c; try { c = localStorage.getItem('carequinha-cor'); } catch { /* bloqueado */ } aplicaCor(c); }
