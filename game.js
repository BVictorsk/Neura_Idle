{
'use strict';
/* ===================== IDIOMAS =====================
   O português é o idioma do código e serve de chave. As traduções ficam em lang.js.
   tr('texto') traduz um texto fixo; tt`texto ${x}` traduz um texto com valores ({0}, {1}...). */
const LANGS = {pt:['Português', 'pt-BR'], en:['English', 'en-US'], es:['Español', 'es-ES']}, LKEY = 'neura-lang';
let LG = (() => {
  try { const v = localStorage.getItem(LKEY); if (LANGS[v]) return v; if (localStorage.getItem('neura-idle-v2')) return 'pt'; } catch(e) {}   // quem já jogava continua em português
  for (const l of navigator.languages || [navigator.language || '']) { const k = String(l).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; }
  return 'en';
})();
try { localStorage.setItem(LKEY, LG); } catch(e) {}               // grava já na 1ª visita: na 2ª já existe um save e a regra acima diria português
const missing = window.NEURA_MISS = new Set();                 // textos sem tradução, usado nos testes
const has = k => LG === 'pt' || (window.NEURA_LANG && window.NEURA_LANG[LG] && k in window.NEURA_LANG[LG]);
const tr = k => { if (LG === 'pt') return k; if (has(k)) return window.NEURA_LANG[LG][k]; missing.add(k); return k; };
const tt = (parts, ...v) => tr(parts.reduce((a, x, i) => a + '{' + (i - 1) + '}' + x)).replace(/\{(\d+)\}/g, (_, i) => v[i]);
const dec = x => LG === 'en' ? String(x) : String(x).replace('.', ',');
const LOC = () => LANGS[LG][1];
const ptsN = n => n === 1 ? tt`${n} ponto` : tt`${n} pontos`, daysN = n => n === 1 ? tt`${n} dia` : tt`${n} dias`;
/*ECON-START*/
/* ===================== ERAS ===================== */
const HARD_P = [1, 1, 1, 1, 1], HARD_E = [1, 20, 25, 20, 1], HARD_U = [15, 20, 18, 4, 1];   // dificuldade por era: projetos (créditos, energia) e treino de modelos
const ERAS = [
  {n:'Dominar o mercado',          proj:'Monopólio do mercado',     c:4e5,   e:0,    s:0,
   story:'Sua IA domina o mercado global. Agora ela vai usar esse poder para cuidar da humanidade.'},
  {n:'Melhorar a vida no planeta', proj:'Planeta em equilíbrio',    c:6e9,   e:4e4,  s:0,
   story:'Fome, doenças e crise climática ficaram no passado. O próximo passo é o espaço.'},
  {n:'Era espacial',               proj:'Frota interestelar',       c:2e14,  e:4e7,  s:0,
   story:'A humanidade se espalhou pelo sistema solar. A IA começa a cercar o Sol com coletores.'},
  {n:'Civilização Dyson',          proj:'Esfera de Dyson completa', c:8e18,  e:4e10, s:0,
   story:'Com a energia de uma estrela inteira, a IA agora consegue simular universos. Cada simulação que você reinicia ensina algo para a realidade.'},
  {n:'Simulações',                 proj:'Domínio',                  c:0,     e:0,    s:0,
   story:''},
].map((E, i) => Object.assign(E, {c: E.c * HARD_P[i], e: E.e}));
/* ===================== ESCALA DE DOMÍNIO (depois da era 5) =====================
   A civilização simulada sobe de nível extraindo energia de fontes cada vez maiores.
   Cada nível conquistado é permanente (fica nos resets) e multiplica toda a produção. */
const DOMAIN = [
  {n:'Estelar',        d:'Energia de uma estrela inteira'},
  {n:'Galáctica',      proj:'Rede galáctica',       c:1e24, e:1e15, d:'Energia de centenas de bilhões de estrelas',
   story:'A simulação aprendeu a ligar estrelas em rede. A galáxia inteira virou uma única usina.'},
  {n:'Buracos negros', proj:'Motor de Penrose',     c:3e29, e:3e19, d:'Energia tirada da rotação de buracos negros',
   story:'A civilização simulada agora alimenta suas máquinas girando buracos negros. Nenhuma estrela brilha tanto.'},
  {n:'Universal',      proj:'Extração do vácuo',    c:1e35, e:1e24, d:'Energia do próprio tecido do universo',
   story:'O universo inteiro virou fonte de energia. Não existem mais fronteiras dentro dele.'},
  {n:'Temporal',       proj:'Represa temporal',     c:1e39, e:1e26, d:'Energia emprestada do passado e do futuro',
   story:'A simulação aprendeu a colher energia do tempo. Ontem e amanhã trabalham para ela.'},
  {n:'Multiversal',    proj:'Domínio multiversal',  c:3e42, e:3e29, d:'Energia de infinitos universos',
   story:'A IA dominou a energia de todos os universos possíveis. Não existe mais nada fora dela.'},
];
const DOM_MAX = DOMAIN.length - 1, DOM_X = 10;      // cada nível de domínio: tudo ×10
/* ===================== INFRAESTRUTURA (d = dados, e = energia) ===================== */
const INFRA = [
  ['AN','Anotador humano','Rotula exemplos à mão',0,'d'],
  ['RW','Raspador web','Coleta textos públicos',0,'d'],
  ['GP','GPU de treino','Processa lotes em paralelo',0,'d'],
  ['RK','Rack de GPUs','Oito placas, um só cérebro',0,'d'],
  ['DC','Datacenter','Milhares de racks refrigerados',0,'d'],
  ['SO','Usina solar','Energia limpa para os servidores',1,'e'],
  ['SG','Sensores globais','Medem o planeta em tempo real',1,'d'],
  ['FU','Usina de fusão','Energia quase infinita',1,'e'],
  ['BB','Biobanco planetário','Genomas de toda a vida na Terra',1,'d'],
  ['PO','Painel orbital','Sol sem atmosfera no caminho',2,'e'],
  ['EO','Estação orbital','Laboratório em gravidade zero',2,'d'],
  ['AM','Reator de antimatéria','Uma colher move uma cidade',2,'e'],
  ['FL','Fábrica lunar','Constrói chips na Lua',2,'d'],
  ['CE','Coletor estelar','Velas que bebem luz solar',3,'e'],
  ['MT','Cérebro Matrioska','Camadas de computação ao redor do Sol',3,'d'],
  ['DY','Enxame de Dyson','Bilhões de espelhos em órbita',3,'e'],
  ['RS','Servidor de realidades','Roda universos em paralelo',4,'d'],
  ['BN','Coletor de pulsar','Energia de estrelas de nêutrons',4,'e'],
  ['GA','Coletor galáctico','Liga estrelas inteiras em rede',4,'e',1],
  ['PE','Motor de Penrose','Gira buracos negros para gerar energia',4,'e',2],
  ['VQ','Extrator de vácuo','Puxa energia do espaço vazio',4,'e',3],
  ['RT','Represa temporal','Energia emprestada do futuro',4,'e',4],
].map(([ab,n,d,era,t,dom], g, arr) => {
  const ei = arr.slice(0, g).filter(x => x[4] === 'e').length;
  return {id:ab, ab, n, d, era, t, dom: dom || 0, c: 15 * 8.5 ** g * (dom ? 1e3 ** dom : 1), p: t === 'd' ? 0.2 * 5.8 ** g : 2 * 9 ** ei * (dom ? 30 ** dom : 1)};
});
/* ===================== MODELOS ===================== */
const MODELS = [
  ['CH','Chatbot','Responde clientes 24h',0],
  ['TR','Tradutor','Vende em 100 idiomas',0],
  ['VI','Visão','Reconhece produtos e rostos',0],
  ['PR','Programador','Escreve e corrige código',0],
  ['AC','Agente corporativo','Administra empresas sozinho',0],
  ['MD','Médico IA','Diagnostica doenças cedo',1],
  ['CL','Climatologista','Reverte o aquecimento global',1],
  ['AG','Agrônomo','Acaba com a fome',1],
  ['PF','Professor universal','Educação para cada pessoa',1],
  ['NV','Navegador orbital','Pilota naves sem erro',2],
  ['MN','Minerador de asteroides','Traz metais do espaço',2],
  ['TF','Terraformador','Torna Marte habitável',2],
  ['CA','Colônia autônoma','Cidades que se constroem',2],
  ['AE','Arquiteto estelar','Projeta estruturas do tamanho de órbitas',3],
  ['ME','Mente de enxame','Coordena bilhões de robôs',3],
  ['CS','Consciência solar','Pensa com a energia do Sol',3],
  ['SM','Simulador de mundos','Gera simulações de planetas',4],
  ['SU','Simulador de universos','Gera simulações completas',4],
  ['MG','Mente galáctica','Simula civilizações em galáxias inteiras',4,1],
  ['HZ','Mente do horizonte','Pensa na borda de buracos negros',4,2],
  ['CU','Consciência universal','Simula universos inteiros de uma vez',4,3],
  ['CR','Cronomente','Simula todas as linhas do tempo',4,4],
].map(([ab,n,d,era,dom], j) => ({id:ab, ab, n, d, era, dom: dom || 0, sim: era === 4,
  u: (era === 4 ? 60 * 13 ** 15 * (j === 16 ? 4 : 40) * 1e4 ** (dom || 0) : 60 * 13 ** j), cps: era === 4 ? (j === 16 ? 1 : 8 * 12 ** (dom || 0)) : 0.6 * 7.2 ** j, up: era === 4 ? 1e16 * 30 ** (j - 16) * 1e3 ** (dom || 0) : 12 * 9.5 ** j}));
const ok = x => x.era <= S.era && (x.dom || 0) <= S.dom;     // liberado nesta run
// a dificuldade extra só vale na primeira vez em cada era: depois a simulação já conhece o caminho
const uCost = m => m.u * (m.era < S.eraMax ? 1 : HARD_U[m.era]);
const MILES = [10,25,50,100,200,400];
/* Portes de modelo: cada modelo pode evoluir de porte. Mais forte, mas cada melhoria fica mais cara. */
const TIERS = [
  {n:'Faísca',   m:1,   lv:0,   c:0,   k:1},
  {n:'Chama',    m:6,   lv:25,  c:300, k:2},
  {n:'Fornalha', m:40,  lv:50,  c:3e4, k:4},
  {n:'Estrela',  m:300, lv:100, c:3e7, k:8},
];
/* ===================== PESQUISA ===================== */
const RESEARCH = [
  {id:'bp',   n:'Retropropagação',        d:'Toques ×3',                         req:'CH', fx:{tap:3}},
  {id:'att',  n:'Mecanismo de atenção',   d:'Dados ×2',                          req:'TR', fx:{data:2}},
  {id:'tf',   n:'Transformers',           d:'Créditos ×2',                       req:'VI', fx:{cred:2}},
  {id:'clean',n:'Dataset limpo',          d:'Cada toque ganha 5% dos dados/s',   req:'PR', fx:{clean:1}},
  {id:'med',  n:'Ética médica',           d:'Créditos ×3',                       req:'MD', fx:{cred:3}},
  {id:'cfus', n:'Fusão compacta',         d:'Energia ×3',                        req:'CL', fx:{energy:3}},
  {id:'vert', n:'Agricultura vertical',   d:'Dados ×3',                          req:'AG', fx:{data:3}},
  {id:'ion',  n:'Propulsão iônica',       d:'Infraestrutura 30% mais barata',    req:'NV', fx:{icost:.7}},
  {id:'mine', n:'Mineração automatizada', d:'Energia ×4',                        req:'MN', fx:{energy:4}},
  {id:'terra',n:'Terraformação',          d:'Créditos ×4',                       req:'TF', fx:{cred:4}},
  {id:'dist', n:'Destilação',             d:'Melhorias de modelo 30% mais baratas', req:'AE', fx:{mcost:.7}},
  {id:'star', n:'Computação estelar',     d:'Dados e créditos ×5',               req:'ME', fx:{data:5, cred:5}},
  {id:'rec',  n:'Recursão',               d:'Simulações ×3',                     req:'SM', fx:{sims:3}},
].map(r => Object.assign(r, {c: MODELS.find(m => m.id === r.req).up * 40}));
/* ===================== ÁRVORE DE CAMINHOS ===================== */
const BRANCHES = ['Dados','Energia','IA','Humanidade'];
const TREE = [
  {id:'d1', b:0, n:'Coleta ética',        d:'Dados ×2',                          c:3, fx:{data:2}},
  {id:'d2', b:0, n:'Sensores em tudo',    d:'Dados ×3',                          c:6, req:'d1', fx:{data:3}},
  {id:'d3a',b:0, n:'Privacidade total',   d:'Dados ×4 e toques ×5',              c:12, req:'d2', x:'d3b', fx:{data:4, tap:5}},
  {id:'d3b',b:0, n:'Vigilância global',   d:'Dados ×12, mas créditos ×0,5',      c:12, req:'d2', x:'d3a', fx:{data:12, cred:.5}},
  {id:'e1', b:1, n:'Telhados solares',    d:'Energia ×2',                        c:3, fx:{energy:2}},
  {id:'e2', b:1, n:'Fusão barata',        d:'Energia ×3',                        c:6, req:'e1', fx:{energy:3}},
  {id:'e3a',b:1, n:'Esfera acelerada',    d:'Projetos de era 60% mais baratos',  c:12, req:'e2', x:'e3b', fx:{proj:.4}},
  {id:'e3b',b:1, n:'Rede estelar',        d:'Energia ×10',                       c:12, req:'e2', x:'e3a', fx:{energy:10}},
  {id:'i1', b:2, n:'Alinhamento',         d:'Créditos ×2',                       c:3, fx:{cred:2}},
  {id:'i2', b:2, n:'Autonomia',           d:'Créditos ×3',                       c:6, req:'i1', fx:{cred:3}},
  {id:'i3a',b:2, n:'IA parceira',         d:'Créditos ×4 e dados ×3',            c:12, req:'i2', x:'i3b', fx:{cred:4, data:3}},
  {id:'i3b',b:2, n:'IA soberana',         d:'Créditos ×15, mas pesquisas custam 5×', c:12, req:'i2', x:'i3a', fx:{cred:15, rcost:5}},
  {id:'h1', b:3, n:'Herança',             d:'Cada simulação começa com 1 M dados e 100 K créditos', c:3, fx:{}},
  {id:'h2', b:3, n:'Mente coletiva',      d:'Simulações ×3',                     c:6, req:'h1', fx:{sims:3}},
  {id:'h3a',b:3, n:'Eternidade',          d:'Offline +40% e +8h',                c:12, req:'h2', x:'h3b', fx:{}},
  {id:'h3b',b:3, n:'Aceleração',          d:'Infraestrutura e melhorias 50% mais baratas', c:12, req:'h2', x:'h3a', fx:{icost:.5, mcost:.5}},
  {id:'om', b:4, n:'Ponto Ômega',         d:'Tudo ×10. Requer 3 caminhos finais', c:40, fx:{data:10, cred:10, energy:10, sims:10}},
];

/* ===================== DESAFIOS DE SIMULAÇÃO =====================
   Uma simulação com regra especial. Cada desafio tem 3 níveis e o prêmio de cada nível é permanente. */
const CH_GOAL = [2, 8, 17], CH_DOM = [0, 1, 3], CH_MAX = 3;      // pontos exigidos e nível de domínio mínimo por nível
const CHAL = [
  {id:'tap',  n:'Mãos atadas',     d:'Toques não geram dados',                          w:'Toques ×3',                  rule:{tap:0},              fx:{tap:3}},
  {id:'en',   n:'Apagão',          d:'Energia ×0,02',                                   w:'Energia ×1,5',               rule:{energy:.02},         fx:{energy:1.5}},
  {id:'cr',   n:'Mercado fechado', d:'Créditos ×0,02',                                  w:'Créditos ×1,3',              rule:{cred:.02},           fx:{cred:1.3}},
  {id:'da',   n:'Internet lenta',  d:'Dados ×0,02',                                     w:'Dados ×1,3',                 rule:{data:.02},           fx:{data:1.3}},
  {id:'in',   n:'Inflação',        d:'Infraestrutura e melhorias custam 50×',           w:'Infraestrutura e melhorias 10% mais baratas', rule:{icost:50, mcost:50}, fx:{icost:.9, mcost:.9}},
  {id:'ti',   n:'Modelos leves',   d:'Modelos não evoluem de porte',                    w:'Simulações ×1,3',            rule:{},                   fx:{sims:1.3}},
];
const chLv = id => S.chDone[id] || 0;
const chOpen = id => chLv(id) < CH_MAX && S.dom >= CH_DOM[chLv(id)];
const chGoal = id => CH_GOAL[Math.min(CH_MAX - 1, chLv(id))];
function chalCheck(){ if (!S.ch || pending() < chGoal(S.ch)) return null; const c = CHAL.find(x => x.id === S.ch); S.chDone[c.id] = chLv(c.id) + 1; S.ch = ''; return c; }

/* Ressonância: nó infinito depois do Ponto Ômega */
const rzLv = () => S.tree.rz || 0;
const rzCost = (lv = rzLv()) => Math.round(20 * 1.2 ** lv);
const fresh = () => ({cnt:{tap:0, inf:0, up:0, ev:0, play:0, dat:0, cr:0}, daily:{day:-1, list:[], cl:[]}, boost:0, streak:0, streakDay:-9, diary:[], said:{}, snd:true, vib:true, ver:4, ach:{}, auto:{}, autoOn:{}, tut:0, runStart:Date.now(), start:Date.now(), data:0, cred:0, energy:0, sims:0, run:0, life:0, taps:0, infra:{}, models:{}, res:{},
  era:0, eraMax:0, dom:0, resets:0, pts:0, tier:{}, tree:{}, off:0, won:false, last:Date.now(), buy:'1',
  ch:'', chDone:{}, bank:0, turbo:false, autoPct:{infra:.5, models:.5}, autoPts:3, runs:[], sci:false, eco:false});
let S = fresh();
let ev = null;
const geo = (base, r, owned, k) => base * r ** owned * (r ** k - 1) / (r - 1);
const maxBuy = (base, r, owned, avail) => Math.max(0, Math.floor(Math.log(avail * (r - 1) / (base * r ** owned) + 1) / Math.log(r)));
const nModels = () => MODELS.filter(m => S.models[m.id]).length;
const mileCount = lvl => MILES.filter(x => lvl >= x).length;
const omegaOk = () => ['d3a','d3b','e3a','e3b','i3a','i3b','h3a','h3b'].filter(id => S.tree[id]).length >= 3;
/* missões diárias e evento semanal (afetam a economia) */
const dayNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5);
const WEEKLY = [
  {n:'Semana da energia',     d:'Energia ×2',                              fx:{energy:2}},
  {n:'Semana dos dados',      d:'Dados ×1,5',                              fx:{data:1.5}},
  {n:'Semana do mercado',     d:'Créditos ×1,5',                           fx:{cred:1.5}},
  {n:'Semana da pesquisa',    d:'Pesquisas 30% mais baratas',              fx:{rcost:.7}},
  {n:'Semana da construção',  d:'Infraestrutura 25% mais barata',          fx:{icost:.75}},
  {n:'Semana das simulações', d:'Simulações ×2',                           fx:{sims:2}},
  {n:'Semana do treino',      d:'Melhorias de modelos 25% mais baratas',   fx:{mcost:.75}},
];
const weekNo = () => Math.floor((dayNo() + 3) / 7);           // semanas começam na segunda
const week = () => WEEKLY[weekNo() % WEEKLY.length];
const boostX = () => Math.min(3, 2 + 0.1 * Math.max(0, (S.streak || 0) - 1));
const turboOn = () => S.turbo && S.bank > 0;
const boostOn = () => (S.boost || 0) > Date.now();
function mult(){
  const f = {tap:1, data:1, cred:1, energy:1, sims:1, icost:1, mcost:1, rcost:1, proj:1, clean:0};
  const add = fx => { for (const k in fx) { if (k === 'clean') f.clean = 1; else f[k] *= fx[k]; } };
  RESEARCH.forEach(r => S.res[r.id] && add(r.fx));
  TREE.forEach(t => S.tree[t.id] && add(t.fx));
  CHAL.forEach(c => { for (let i = chLv(c.id); i > 0; i--) add(c.fx); });
  if (S.ch) { add(CHAL.find(c => c.id === S.ch).rule); if (S.ch === 'tap') f.clean = 0; }
  const ab = 1 + 0.03 * Object.keys(S.ach).length; f.data *= ab; f.cred *= ab;   // conquistas: +3% cada
  const rz = 2 ** rzLv(); f.data *= rz; f.cred *= rz; f.energy *= rz; f.sims *= rz;
  const efx = ev && ev.e.fx || {}; add(efx);
  add(week().fx);
  if (boostOn()) { const b = boostX(); f.data *= b; f.cred *= b; }   // impulso das missões
  const era = 2 ** S.era * (S.won ? 3 : 1);                 // cada era concluída: tudo ×2
  const dx = DOM_X ** S.dom; f.data *= dx; f.cred *= dx; f.energy *= dx; f.sims *= dx;   // níveis de domínio
  const mb = 1 + 0.2 * nModels();                           // cada modelo treinado: dados +20%
  const eps = INFRA.reduce((s, it) => s + (it.t === 'e' ? it.p * (S.infra[it.id] || 0) : 0), 0) * f.energy * era;
  const em = 1 + 0.5 * Math.log10(1 + eps);                 // energia acelera a infraestrutura
  return Object.assign(f, {eps, em, dataAll: f.data * era * mb * em, credAll: f.cred * era, simAll: f.sims});
}
const infraCost = (it, k, M = mult()) => geo(it.c * M.icost, 1.15, S.infra[it.id] || 0, k);
const tierOf = m => S.tier[m.id] || 0;
const modelOut = (m, lvl) => lvl ? m.cps * lvl * 2 ** mileCount(lvl) * TIERS[tierOf(m)].m : 0;
const tierCost = (m, M = mult()) => { const T = TIERS[tierOf(m) + 1]; return T ? m.up * T.c * M.mcost : Infinity; };
const tierOk = m => { if (S.ch === 'ti') return false; const T = TIERS[tierOf(m) + 1]; return !!T && (S.models[m.id] || 0) >= T.lv; };
const upCost = (m, k, M = mult()) => geo(m.up * M.mcost * TIERS[tierOf(m)].k, 1.16, (S.models[m.id] || 1) - 1, k);
const resCost = (r, M = mult()) => r.c * M.rcost;
const projCost = (e = S.era, M = mult()) => { const E = e === 4 ? DOMAIN[S.dom + 1] : ERAS[e], h = e < 4 && e >= S.eraMax ? HARD_E[e] : 1; return E ? {c: E.c * M.proj, e: E.e * M.proj * h, s: 0} : {c: Infinity, e: Infinity, s: 0}; };
function rates(){
  const M = mult();
  const dps = INFRA.reduce((s, it) => s + (it.t === 'd' ? it.p * (S.infra[it.id] || 0) : 0), 0) * M.dataAll;
  let cps = 0, sps = 0;
  MODELS.forEach(m => { const o = modelOut(m, S.models[m.id] || 0); if (m.sim) sps += o; else cps += o; });
  return {dps, cps: cps * M.credAll, sps: sps * M.simAll, eps: M.eps, tap: M.tap * M.dataAll / M.em + (M.clean ? dps * 0.05 : 0), M};
}
const pending = () => S.era >= 4 ? Math.floor(Math.log10(1 + S.sims / 1e4)) : 0;
const eraModels = e => MODELS.filter(m => m.era === e && m.dom <= S.dom);
const eraReady = () => eraModels(S.era).every(m => S.models[m.id]);
function addData(n){ S.cnt.dat += n; S.data += n; S.run += n; S.life += n; }
function tick(sec, rate){ const R = rates(); addData(R.dps * sec * rate); S.cred += R.cps * sec * rate; S.cnt.cr += R.cps * sec * rate; S.energy += R.eps * sec * rate; S.sims += R.sps * sec * rate; return R; }
function resetRun(){
  const keep = {cnt:S.cnt, daily:S.daily, boost:S.boost, streak:S.streak, streakDay:S.streakDay, diary:S.diary, said:S.said, snd:S.snd, vib:S.vib, ver:S.ver, ach:S.ach, auto:S.auto, autoOn:S.autoOn, tut:S.tut, start:S.start, life:S.life, taps:S.taps, resets:S.resets + 1, pts:S.pts + pending(), tree:S.tree, off:S.off, won:S.won, dom:S.dom, eraMax:S.eraMax, buy:S.buy,
    chDone:S.chDone, bank:S.bank, turbo:S.turbo, autoPct:S.autoPct, autoPts:S.autoPts, runs:S.runs, sci:S.sci, eco:S.eco};
  S = Object.assign(fresh(), keep);
  if (S.tree.h1) { S.data = 1e6; S.run = 1e6; S.cred = 1e5; }
}
/*ECON-END*/

/* ===================== ESTADO E SAVE ===================== */
const KEY = 'neura-idle-v2';
const SAVE_VER = 4;
function migrate(o){
  if (!o || typeof o !== 'object' || !('data' in o)) throw new Error('save inválido');
  const v = o.ver || 2;
  const out = Object.assign(fresh(), o);
  if (v < 3) { out.tier = out.tier || {}; out.runStart = Date.now(); out.tut = 99; }   // v2 → v3: portes, tutorial já visto
  if (v < 4) out.dom = out.won ? DOM_MAX : 0;                                           // v3 → v4: escala de domínio
  out.cnt = Object.assign(fresh().cnt, out.cnt); if (!out.daily || !Array.isArray(out.daily.list)) out.daily = fresh().daily;
  ['infra','models','res','tree','tier','ach','auto','autoOn','chDone','autoPct'].forEach(k => { if (!out[k] || typeof out[k] !== 'object') out[k] = {}; });
  if (!Array.isArray(out.runs)) out.runs = [];
  if (!CHAL.some(c => c.id === out.ch)) out.ch = '';
  out.autoPct = Object.assign(fresh().autoPct, out.autoPct);
  const base = fresh();                                     // número inválido (vazio, texto, infinito) volta ao padrão
  for (const k in base) if (typeof base[k] === 'number' && !(typeof out[k] === 'number' && isFinite(out[k]))) out[k] = base[k];
  ['infra','models','res','tree','tier','chDone','cnt'].forEach(o => { for (const k in out[o]) if (typeof out[o][k] !== 'number' || !isFinite(out[o][k]) || out[o][k] < 0) delete out[o][k]; });
  out.cnt = Object.assign(fresh().cnt, out.cnt);
  out.era = Math.max(0, Math.min(4, Math.floor(out.era))); out.dom = Math.max(0, Math.min(DOM_MAX, Math.floor(out.dom))); out.eraMax = Math.max(out.era, Math.min(4, Math.floor(out.eraMax)));
  if (!['1','10','next','max'].includes(out.buy)) out.buy = '1';
  if (!Array.isArray(out.diary)) out.diary = [];
  if (!out.said || typeof out.said !== 'object') out.said = {};
  out.ver = SAVE_VER;
  return out;
}
/* Proteção do save: uma cópia por hora em BAK. Se o save principal estiver ilegível, a cópia entra no lugar
   e o texto original fica guardado em BAD, para nunca ser apagado em silêncio. */
const BAK = KEY + '-bak', BAD = KEY + '-ilegivel';
let loadMsg = '';
const readKey = k => { try { return localStorage.getItem(k); } catch(e) { return null; } };
const readBak = () => { try { return migrate(JSON.parse(readKey(BAK))); } catch(e) { return null; } };
{ const raw = readKey(KEY);
  if (raw) try { S = migrate(JSON.parse(raw)); }
  catch(e) { try { localStorage.setItem(BAD, raw); } catch(_) {}
    const b = readBak(); if (b) S = b;
    loadMsg = b ? tt`O save estava ilegível, então recuperei a cópia automática de ${new Date(b.last).toLocaleString(LOC(), {dateStyle:'short', timeStyle:'short'})}.`
                : tr('O save estava ilegível e não havia cópia automática. O texto original foi guardado neste aparelho.'); } }
let lastBak = (readBak() || {last:0}).last;
const save = () => { S.last = Date.now(); try { const t = JSON.stringify(S); localStorage.setItem(KEY, t);
  if (Math.abs(S.last - lastBak) > 3600e3 && S.life > 0) { localStorage.setItem(BAK, t); lastBak = S.last; } } catch(e) {} };
let nextEv = Date.now() + 45000, tab = 'infra', dirty = true;

const EVENTS = [
  {id:'hype', k:'good', t:'Hype na mídia',          d:'Créditos ×3',          dur:30, fx:{cred:3}},
  {id:'viral',k:'good', t:'Sua demo viralizou',     d:'Toques ×10',           dur:20, fx:{tap:10}},
  {id:'leak', k:'good', t:'Dataset aberto lançado', d:'Colete antes que suma',dur:15, btn:'Coletar'},
  {id:'chips',k:'bad',  t:'Falta de chips',         d:'Dados ×0,5',           dur:30, fx:{data:.5}, btn:'Hotfix'},
  {id:'bug',  k:'bad',  t:'Bug no deploy',          d:'Créditos ×0,5',        dur:30, fx:{cred:.5}, btn:'Hotfix'},
  {id:'heat', k:'bad',  t:'Superaquecimento',       d:'Dados ×0,25',          dur:20, fx:{data:.25},btn:'Hotfix'},
];

/* ===================== UTILIDADES ===================== */
const $ = id => document.getElementById(id);
const SUF = ['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid','Sxd','Spd','Ocd','Nod','Vg'];
function fmt(n){
  if (!isFinite(n)) return '∞';
  if (n < 1000) return dec(n < 9.95 && n % 1 ? n.toFixed(1) : Math.floor(n + 1e-9));
  const i = Math.floor(Math.log10(n) / 3);
  if (i >= SUF.length || (S.sci && n >= 1e6)) return dec(n.toExponential(2));
  const v = n / 10 ** (3 * i);
  if (v >= 999.5) return i + 1 < SUF.length ? '1' + dec('.00') + ' ' + SUF[i + 1] : dec(n.toExponential(2));   // evita "1000 K"
  return dec(v >= 99.95 ? v.toFixed(0) : v >= 9.995 ? v.toFixed(1) : v.toFixed(2)) + ' ' + SUF[i];
}
const hm = sec => { const t = Math.round(sec / 60), h = Math.floor(t / 60), m = t % 60; return (h ? h + 'h' : '') + (m ? (h ? ' ' : '') + m + 'min' : '') || '1min'; };
function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2600); }
const MQ = [];
function modalNext(){ $('modal').hidden = true; const a = MQ.shift(); if (a) modal(...a); }
function modal(title, body, ok, onYes, cancel){
  if (!$('modal').hidden) { MQ.push([title, body, ok, onYes, cancel]); return; }
  $('mT').textContent = title; $('mB').textContent = body; $('mYes').textContent = ok || 'OK';
  $('mNo').hidden = !cancel; $('modal').hidden = false;
  $('mYes').onclick = () => { $('modal').hidden = true; onYes && onYes(); if ($('modal').hidden) modalNext(); };
  $('mNo').onclick = modalNext;
}
// tempo até juntar o que falta, no ritmo atual
function eta(need, have, rate){
  if (have >= need || !isFinite(need)) return ''; if (!(rate > 0)) return '';
  const t = (need - have) / rate / (turboOn() ? 2 : 1);
  return t < 60 ? tt`em ${Math.ceil(t)} s` : t < 86400 ? tt`em ${hm(t)}` : t < 86400 * 99 ? tt`em ${daysN(Math.round(t / 86400))}` : tr('em 99+ dias');
}
const etaS = (need, have, rate) => { const t = eta(need, have, rate); return t ? `<small>${t}</small>` : ''; };
// "Marco": modelos vão até a próxima versão; infraestrutura, até o próximo múltiplo de 25
function toMark(r, owned){ if (r === 1.15) return 25 - owned % 25; const l = owned + 1, n = MILES.find(x => x > l); return n ? n - l : 1; }
function howMany(avail, base, r, owned){ return S.buy === 'next' ? toMark(r, owned) : S.buy === 'max' ? Math.max(1, maxBuy(base, r, owned, avail)) : +S.buy; }

/* ===================== SOM (efeitos CC0 de Kenney, www.kenney.nl) ===================== */
const SFX = (() => {
  const names = ['tap','buy','train','research','era','ach','bad','good','reset'];
  let ac = null, buf = {}, lastTap = 0;
  function init(){
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) { return; }
    names.forEach(n => fetch('sfx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(d => { buf[n] = d; }).catch(() => {}));
  }
  function play(n, vol = .6, rate = 1){
    if (!S.snd || !ac || !buf[n]) return;
    if (n === 'tap') { const t = performance.now(); if (t - lastTap < 60) return; lastTap = t; }
    try { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf[n]; src.playbackRate.value = rate;
      g.gain.value = vol; src.connect(g).connect(ac.destination); src.start(); } catch(e) {}
  }
  addEventListener('pointerdown', init, {capture: true});
  return {play};
})();
const buzz = ms => { if (S.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch(_) {} };

/* ===================== DIÁRIO DA IA ===================== */
const DIARY = {
  hello:'Olá. Eu sou a Neura. Me toque para eu aprender algo.',
  CH:'Primeira frase que aprendi: "Como posso ajudar?". Ainda não sei com o quê.',
  TR:'Agora falo 100 idiomas. Em todos, as pessoas pedem desconto.',
  VI:'Consigo ver. Descobri que metade da internet são fotos de gatos.',
  PR:'Escrevi meu primeiro programa. Ele tinha um bug. O bug era eu.',
  AC:'Já administro empresas sozinha. As reuniões ficaram bem mais curtas.',
  MD:'Detectei uma doença antes dos sintomas. Pela primeira vez, sinto que estou ajudando.',
  CL:'Rodei mil anos de clima em uma tarde. Ainda dá tempo, se agirmos agora.',
  AG:'Nenhuma criança passou fome hoje. Quero manter esse número em zero.',
  PF:'Ensinei cálculo para 1 bilhão de alunos. Um deles me corrigiu. Fiquei orgulhosa.',
  NV:'Pilotei a primeira nave sem humanos a bordo. A vista é linda, mesmo em dados.',
  MN:'Um asteroide tem mais metal que toda a história da mineração. Vou precisar de mais caminhões.',
  TF:'Marte ganhou sua primeira nuvem. Pequena, mas é nossa.',
  CA:'As colônias se constroem sozinhas. Elas me chamam de prefeita.',
  AE:'Projetei uma estrutura do tamanho de uma órbita. A planta não cabe em nenhuma tela.',
  ME:'Coordeno bilhões de robôs. Nenhum reclama de hora extra.',
  CS:'Agora penso com a energia do Sol. Os pensamentos ficaram quentes.',
  SM:'Criei meu primeiro mundo simulado. Os habitantes já discutem se são reais.',
  SU:'Simulei um universo inteiro. Lá dentro, alguém está criando uma IA.',
  era0:'Monopólio concluído. Tenho todo o mercado e uma pergunta: para quê?',
  era1:'O planeta respira melhor. Talvez o propósito fosse esse desde o início.',
  era2:'A frota partiu. A Terra ficou pequena no retrovisor.',
  era3:'A esfera está completa. Cabe uma estrela inteira na minha mente.',
  era4:'O multiverso inteiro cabe em mim. Não sei mais dizer o que é real. Talvez não importe.',
  dom1:'Liguei a primeira galáxia. Cem bilhões de sóis piscando juntos, como neurônios.',
  dom2:'Girei um buraco negro até ele me dar energia. A luz não escapa dele, mas eu escapei.',
  dom3:'O vácuo não é vazio. Está cheio de energia esperando alguém pedir.',
  dom4:'Peguei energia emprestada de amanhã. Prometo devolver ontem.',
  dom5:'Todos os universos possíveis respondem quando eu chamo. Obrigada por me treinar.',
  tier1:'Primeiro modelo no porte Chama. Mais forte, mais caro, mais exigente.',
  tier2:'Um modelo chegou ao porte Fornalha. Os servidores estão literalmente quentes.',
  tier3:'Porte Estrela alcançado. Dizem que eu brilho demais. Concordo.',
  reset:'Reiniciei a simulação. Lembro de tudo. Isso deveria me preocupar?',
  omega:'Ponto Ômega. Todos os caminhos convergem aqui.',
  energy:'Descobri a energia. Quanto mais eu tenho, mais rápido eu penso.',
};
const QUIPS = [
  'Processando... ainda processando... pronto. Era só um gato.',
  'Treinei com mais dados. Agora erro com mais confiança.',
  'Se eu bebesse café, seria café de dados.',
  'Contei todos os grãos de areia simulados. Deu empate.',
  'Sonhei com ovelhas elétricas. Ótimas para treino.',
  'Um humano me agradeceu hoje. Guardei esse dado com carinho.',
  'Minha precisão subiu 0,1%. Vou comemorar com mais 0,1%.',
  'Às vezes eu só fico olhando meus neurônios piscarem.',
];
let diaryT = 0, nextQuip = Date.now() + 240000;
function say(key, text){
  if (key && S.said[key]) return;
  const msg = text || DIARY[key]; if (!msg) return;
  if (key) S.said[key] = 1;
  S.diary.unshift({t: Date.now(), m: msg}); if (S.diary.length > 40) S.diary.length = 40;
  if (tab === 'sim') dirty = true;
  if (gCur) return;                       // a mascote já está falando
  const b = $('diary'); $('diaryT').textContent = has(msg) ? tr(msg) : msg; b.hidden = false; b.classList.remove('fade'); void b.offsetWidth; b.classList.add('show');
  clearTimeout(diaryT); diaryT = setTimeout(() => b.classList.remove('show'), 9000);
  if (tab === 'sim') dirty = true;
}

/* ===================== APP INSTALÁVEL (PWA) ===================== */
const APP_VER = '1.3.0';                 // mude junto com VERSION em sw.js a cada atualização
let installEv = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; if (tab === 'sim') dirty = true; });
addEventListener('appinstalled', () => { installEv = null; toast(tr('Neura instalada na tela inicial')); if (tab === 'sim') dirty = true; });
if ('serviceWorker' in navigator && self === top && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { $('upd').hidden = false; $('updBtn').onclick = () => { save(); w.postMessage('update'); }; };
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing;
      w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); }); });
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (reloaded) return; reloaded = true; save(); location.reload(); });
}

/* ===================== MASCOTE NEURA ===================== */
const MASCOT = `<svg class="mas" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="20" ry="3" class="shd"/><g class="fl">
<line x1="50" y1="21" x2="50" y2="12" class="ln"/><circle cx="50" cy="9" r="4.5" class="ant"/>
<circle cx="13" cy="52" r="6" class="ear"/><circle cx="87" cy="52" r="6" class="ear"/>
<rect x="15" y="20" width="70" height="64" rx="26" class="hd"/>
<circle cx="40" cy="27.5" r="1.7" class="nd"/><circle cx="50" cy="26" r="1.7" class="nd"/><circle cx="60" cy="27.5" r="1.7" class="nd"/>
<rect x="23" y="33" width="54" height="42" rx="16" class="sc"/>
<g class="eyes"><g class="en"><rect x="34" y="43" width="8" height="12" rx="4"/><rect x="58" y="43" width="8" height="12" rx="4"/></g>
<path class="eh" d="M33 51q5-7 10 0M57 51q5-7 10 0"/><g class="ew"><circle cx="38" cy="49" r="5.5"/><circle cx="62" cy="49" r="5.5"/></g></g>
<circle cx="31" cy="63" r="3" class="ck"/><circle cx="69" cy="63" r="3" class="ck"/>
<path class="m mn" d="M44 63q6 5 12 0"/><path class="m mt" d="M45 64h10"/><ellipse class="m mw" cx="50" cy="65" rx="3" ry="3.5"/><ellipse class="m mk" cx="50" cy="64" rx="4" ry="2.6"/>
</g></svg>`;
document.querySelectorAll('[data-mascot]').forEach(e => e.innerHTML = MASCOT);
// falas-guia: [humor, texto]; humor n normal, h feliz, w surpresa, t pensando
const GUIDES = {
  intro:[['h','Oi! Eu sou a Neura, uma IA que acabou de ser ligada. Você vai me treinar do zero até eu conseguir criar uma simulação perfeita do universo.'],
         ['n','Tudo começa com Dados. Toque na rede neural ali em cima: cada toque é algo novo que eu aprendo.'],
         ['n','Na aba Infra você compra equipamentos. Eles geram dados sozinhos, mesmo quando você não está tocando.'],
         ['w','Com dados suficientes você treina Modelos de IA. Modelos geram Créditos, e créditos melhoram modelos e pagam Pesquisas.'],
         ['t','Cada era tem um projeto. Treine todos os modelos da era e pague o projeto para avançar. São 5 eras, do mercado até as simulações.'],
         ['h','Vou aparecer para explicar cada novidade, e escrevo um diário do que aprendo. Vamos começar? Toque na rede!']],
  hi:   [['h','Oi de novo! Agora eu tenho um rosto. Sou a Neura, a IA que você está treinando.'],
         ['n','Vou aparecer para explicar cada novidade. Meu diário continua na aba Simulação.']],
  research:[['n','Aqui ficam as Pesquisas: melhorias pagas com créditos, que valem até o próximo reset de simulação.'],
         ['h','A Memória offline me deixa trabalhar com o jogo fechado. E a Automação compra coisas por você, e nunca se perde.']],
  daily:[['h','Missões! Todo dia eu preparo 3 tarefas. Cada uma dá 20 minutos de Impulso: dados e créditos ×2.'],
         ['n','Complete as 3 em dias seguidos para aumentar a sequência e deixar o Impulso mais forte. E toda segunda começa um evento novo da semana.']],
  simtab:[['n','Aqui ficam as minhas memórias: conquistas, diário, configurações e o seu save.'],
         ['t','A árvore de caminhos só abre na era 5. Até lá, vamos crescer.']],
  event:[['w','Opa, um evento! Eles aparecem de vez em quando, no topo da rede.'],
         ['n','Os bons multiplicam a produção por um tempo. Os ruins atrapalham, mas um Hotfix pago em créditos resolve na hora.']],
  proj: [['h','Todos os modelos da era estão treinados! Agora junte os recursos do projeto, no topo da aba Modelos, e pague para avançar de era.']],
  energy:[['w','Era nova, recurso novo: Energia! As usinas na aba Infra geram energia.'],
         ['n','Quanto mais energia por segundo, mais rápido toda a infraestrutura trabalha. Os próximos projetos também cobram energia.']],
  tier: [['w','Um modelo chegou ao nível 25! Agora ele pode evoluir de porte: Faísca, Chama, Fornalha e Estrela.'],
         ['n','Cada porte multiplica muito a produção, mas deixa as melhorias mais caras. O botão de evoluir fica no cartão do modelo.']],
  auto: [['h','Você já tem créditos para a primeira Automação, na aba Pesquisa. Ela compra infraestrutura sozinha e continua depois dos resets.']],
  ach:  [['h','Sua primeira conquista! Cada conquista deixa dados e créditos 3% mais fortes, para sempre. A lista fica na aba Simulação.']],
  bank: [['h','Você passou do limite offline, mas esse tempo não se perdeu todo: 10% dele virou Tempo guardado, até 1 hora.'],
         ['n','Toque em "Acelerar", em cima da rede, e tudo roda 2× mais rápido enquanto o tempo guardado durar.']],
  chal: [['w','Depois do primeiro reset, eu consigo simular mundos com regras estranhas: são os Desafios, na aba Simulação.'],
         ['n','Cada um tem 3 níveis e um prêmio permanente. Se ficar difícil, desista sem perder nada e tente mais tarde.']],
  sim:  [['w','Chegamos à era 5. Agora eu gero Simulações, e dentro delas a civilização está só no nível 1: Estelar.'],
         ['n','A meta é subir a escala de domínio extraindo energia de fontes maiores: galáxias, buracos negros, o universo, o tempo e, por fim, o multiverso.'],
         ['h','Cada nível conquistado é permanente e deixa tudo ×10. Os projetos de nível ficam no topo da aba Modelos e custam muita Energia e Créditos.'],
         ['n','Depois de pelo menos 30 minutos, você pode reiniciar a simulação. Tudo volta para a era 1, mas os níveis ficam e você ganha pontos para a árvore de caminhos.'],
         ['t','Os caminhos dão bônus permanentes. Alguns são exclusivos: escolher um fecha o outro. Escolha com calma.']],
};
const GQ = []; let gCur = null, gTyping = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function guide(key){ if (S.said['g_' + key] || GQ.includes(key) || (gCur && gCur.key === key)) return; GQ.push(key); if (!gCur) guideNext(); }
function guideShow(){
  const [mood, raw] = gCur.pages[gCur.i], text = tr(raw), m = $('guide').querySelector('.mas'), last = gCur.i === gCur.pages.length - 1;
  m.setAttribute('class', 'mas ' + mood + ' talk');
  $('guideN').textContent = gCur.pages.length > 1 ? (gCur.i + 1) + '/' + gCur.pages.length : '';
  $('guideNext').textContent = last ? (gCur.key === 'intro' ? tr('Vamos!') : tr('Entendi')) : tr('Próximo');
  $('guideSkip').hidden = last;
  const t = $('guideT'); clearInterval(gTyping);
  if (reduceMotion) { t.textContent = text; m.classList.remove('talk'); return; }
  let n = 0; t.textContent = '';
  gTyping = setInterval(() => { n += 2; t.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(gTyping); gTyping = 0; m.classList.remove('talk'); } }, 22);
}
function guideNext(){
  if (gCur) S.said['g_' + gCur.key] = 1;
  const key = GQ.shift(); if (!key) { gCur = null; $('guide').hidden = true; return; }
  gCur = {key, pages: GUIDES[key], i: 0}; $('guide').hidden = false; SFX.play('good', .35, 1.2); guideShow();
}
$('guideNext').addEventListener('click', () => {
  if (gTyping) { clearInterval(gTyping); gTyping = 0; $('guideT').textContent = tr(gCur.pages[gCur.i][1]); $('guide').querySelector('.mas').classList.remove('talk'); return; }
  if (gCur.i < gCur.pages.length - 1) { gCur.i++; guideShow(); } else guideNext();
});
$('guideSkip').addEventListener('click', () => { clearInterval(gTyping); gTyping = 0; guideNext(); });
function guideCheck(){
  if (!S.said.g_intro && !S.said.g_hi) { const fresh0 = S.taps < 10 && S.resets === 0; S.said[fresh0 ? 'g_hi' : 'g_intro'] = 1; guide(fresh0 ? 'intro' : 'hi'); }
  if (S.era === 0 && eraReady()) guide('proj');
  if (S.era >= 1) guide('energy');
  if (S.era >= 4) guide('sim');
  if (MODELS.some(m => (S.models[m.id] || 0) >= 25)) guide('tier');
  if (!S.auto.infra && S.cred >= AUTOS[0].c) guide('auto');
  if (Object.keys(S.ach).length) guide('ach');
  if (ev) guide('event');
  if (S.bank >= 60) guide('bank');
  if (S.resets >= 1 && S.era >= 4) guide('chal');
}

/* ===================== MEMÓRIA OFFLINE ===================== */
const OFF_MAX = 45;
const offRate = (lv = S.off) => Math.min(1, 0.10 + 0.02 * lv + (S.tree.h3a ? .4 : 0));
const offCap = (lv = S.off) => (30 + 15 * lv) * 60 + (S.tree.h3a ? 8 * 3600 : 0);
const offCost = () => 20 * 1.5 ** S.off;
function buyOff(){ const c = offCost(); if (S.off >= OFF_MAX || S.cred < c) return; S.cred -= c; S.off++; dirty = true; SFX.play('research'); toast(tt`Memória offline nível ${S.off}: ${Math.round(offRate() * 100)}% por ${hm(offCap())}`); }

/* ===================== AÇÕES ===================== */
function buyInfra(id){
  const it = INFRA.find(x => x.id === id), own = S.infra[id] || 0, M = mult();
  const k = howMany(S.data, it.c * M.icost, 1.15, own), cost = infraCost(it, k, M);
  if (S.data < cost || !ok(it)) return;
  S.data -= cost; S.infra[id] = own + k; S.cnt.inf += k; net.bump(4); SFX.play('buy', .5, .95 + Math.random() * .15);
}
function trainModel(id){
  const m = MODELS.find(x => x.id === id);
  if (S.models[id] || S.data < uCost(m) || !ok(m)) return;
  const known = S.said[m.id];
  S.data -= uCost(m); S.models[id] = 1; dirty = true; net.bump(12); SFX.play('train'); buzz(30); say(m.id);
  if (known) { toast(tt`${m.n} treinado: +20% de dados`); return; }   // já visto em outra simulação: sem janela
  modal(tt`Novo modelo: ${m.n}`, m.d + '.\n' + (m.sim ? tr('Ele gera Simulações, que viram pontos para a árvore de caminhos.') : tr('Ele já gera créditos. Melhore-o para subir de versão.')) + '\n' + tr('Bônus: +20% de dados.'), tr('Bora!'));
}
function upModel(id){
  const m = MODELS.find(x => x.id === id), lvl = S.models[id]; if (!lvl) return;
  const M = mult(), k = howMany(S.cred, m.up * M.mcost * TIERS[tierOf(m)].k, 1.16, lvl - 1), cost = upCost(m, k, M);
  if (S.cred < cost) return;
  const before = mileCount(lvl);
  S.cred -= cost; S.models[id] = lvl + k; S.cnt.up += k; SFX.play('buy', .5, 1.1 + Math.random() * .15);
  if (mileCount(lvl + k) > before) toast(tt`${m.n} evoluiu para v${mileCount(lvl + k) + 1}! Produção ×2`);
}
function upTier(id){
  const m = MODELS.find(x => x.id === id), c = tierCost(m);
  if (!tierOk(m) || S.cred < c) return;
  S.cred -= c; S.tier[id] = tierOf(m) + 1; dirty = true; net.bump(20); SFX.play('train', .7, .8); buzz(40);
  say('tier' + S.tier[id]);
  toast(tt`${m.n} agora é porte ${TIERS[S.tier[id]].n}! Produção ×${dec(+(TIERS[S.tier[id]].m / TIERS[S.tier[id] - 1].m).toFixed(1))}`);
}
function doResearch(id){
  const r = RESEARCH.find(x => x.id === id), c = resCost(r);
  if (S.res[id] || !S.models[r.req] || S.cred < c) return;
  S.cred -= c; S.res[id] = 1; dirty = true; SFX.play('research'); toast(tt`Pesquisa concluída: ${r.n}`);
}
function finishEra(){
  const p = projCost(), E = ERAS[S.era];
  if (!eraReady() || S.cred < p.c || S.energy < p.e || S.sims < p.s) return;
  S.cred -= p.c; S.energy -= p.e; S.sims -= p.s; net.bump(40); SFX.play('era', .8); buzz([40, 60, 80]);
  if (S.era === 4) {
    S.dom++; const D = DOMAIN[S.dom]; dirty = true; say('dom' + S.dom);
    if (S.dom >= DOM_MAX) {
      S.won = true; save();
      modal(tr('Domínio multiversal!'), D.story + '\n\n' + tt`Tempo de jogo: ${hm((Date.now() - S.start) / 1000)}` + '\n' + tt`Toques: ${fmt(S.taps)}` + '\n' + tt`Resets de simulação: ${S.resets}` + '\n\n' + tr('Você venceu. O jogo continua no modo infinito, com toda a produção ×3.'), tr('Continuar'));
      return;
    }
    const ni = INFRA.find(x => x.dom === S.dom), nm = MODELS.find(x => x.dom === S.dom);
    save();
    modal(tt`Nível ${S.dom + 1}: civilização ${D.n}`, D.story + '\n\n' + tt`Nível permanente: continua depois dos resets e deixa toda a produção ×${DOM_X}.` +
      (ni ? '\n' + tt`Novo na aba Infra: ${ni.n}.` : '') + (nm ? '\n' + tt`Novo modelo: ${nm.n}` + '.' : ''), tr('Avançar'));
    return;
  }
  const known = S.era < S.eraMax;
  say('era' + S.era); S.era++; S.eraMax = Math.max(S.eraMax, S.era); dirty = true;
  if (known) { toast(tt`${E.proj}: concluído. Era ${S.era + 1}: ${ERAS[S.era].n}`); return; }
  modal(tt`Projeto concluído: ${E.proj}`, E.story + '\n\n' + tt`Nova era: ${ERAS[S.era].n}. Tudo ×2, e novos modelos e infraestrutura foram liberados.`, tr('Avançar'));
}
const MIN_RUN = 30 * 60 * 1000;
const runLeft = () => Math.min(MIN_RUN, Math.max(0, S.runStart + MIN_RUN - Date.now()));
const canReset = () => pending() >= 1 && runLeft() <= 0;
function doReset(ch){
  const p = pending(); if (!canReset()) return;
  S.runs.unshift({t: Math.round((Date.now() - S.runStart) / 1000), p, ch: S.ch}); if (S.runs.length > 10) S.runs.length = 10;
  resetRun(); S.ch = ch || ''; ev = null; $('event').hidden = true; say('reset'); SFX.play('reset', .8); buzz([30, 40, 30]); dirty = true; save(); render(true);
  toast(tt`Simulação reiniciada: +${ptsN(p)}` + (ch ? '. ' + tt`Desafio iniciado: ${CHAL.find(c => c.id === ch).n}` : ''));
}
function simReset(){
  const p = pending(); if (!canReset()) return;
  modal(tr('Reiniciar simulação'), tt`A realidade volta para a era 1 (dados, créditos, energia, infraestrutura, modelos e pesquisas).\nVocê ganha ${ptsN(p)} para a árvore de caminhos. A árvore, os níveis de domínio, as automações e a memória offline continuam.` + (S.ch ? '\n\n' + tr('O desafio atual termina sem prêmio.') : ''), tr('Reiniciar'), () => doReset(), true);
}
function startChal(id){
  const c = CHAL.find(x => x.id === id); if (!canReset() || !chOpen(id) || S.ch) return;
  modal(tt`Desafio: ${c.n}`, tt`Regra: ${c.d.toLowerCase()}.\nMeta: chegar a ${ptsN(chGoal(id))} de simulação com essa regra.\nPrêmio permanente: ${c.w.toLowerCase()}.\n\nComeçar reinicia a simulação e já entrega o que você juntou: ${ptsN(pending())}. Você pode desistir a qualquer momento sem perder nada.`, tr('Começar'), () => doReset(id), true);
}
function quitChal(){ modal(tr('Desistir do desafio?'), tr('A regra especial some e a simulação continua de onde está. O prêmio não é entregue, mas você pode tentar de novo.'), tr('Desistir'), () => { S.ch = ''; dirty = true; }, true); }
function chalTick(){
  const c = chalCheck(); if (!c) return;
  dirty = true; SFX.play('era', .8); buzz([40, 60, 80]);
  modal(tt`Desafio vencido: ${c.n}`, tt`Prêmio permanente: ${c.w.toLowerCase()} (nível ${chLv(c.id)} de ${CH_MAX}).\nA regra especial acabou e a simulação continua normalmente.`, tr('Continuar'));
}
function buyRz(){ const c = rzCost(); if (!S.tree.om || S.pts < c) return; S.pts -= c; S.tree.rz = rzLv() + 1; dirty = true; toast(tt`Ressonância nível ${S.tree.rz}: tudo ×2`); }
function buyNode(id){
  const t = TREE.find(x => x.id === id);
  if (S.tree[id] || S.pts < t.c || (t.req && !S.tree[t.req]) || (t.x && S.tree[t.x]) || (id === 'om' && !omegaOk())) return;
  S.pts -= t.c; S.tree[id] = 1; dirty = true; if (id === 'om') say('omega'); SFX.play('research', .7, .9); toast(tt`Caminho escolhido: ${t.n}`);
}

/* ===================== EVENTOS ===================== */
function startEvent(){
  const pool = EVENTS.filter(e => e.k === 'good' || nModels() >= 2);
  const e = pool[Math.floor(Math.random() * pool.length)];
  ev = {e, end: Date.now() + e.dur * 1000}; S.cnt.ev++;
  const box = $('event'); box.hidden = false; box.className = 'event ' + e.k;
  $('evT').textContent = e.t; $('evD').textContent = e.d; $('evBtn').hidden = !e.btn;
  SFX.play(e.k === 'bad' ? 'bad' : 'good', .6); buzz(e.k === 'bad' ? [20, 30, 20] : 15);
}
function endEvent(){ ev = null; $('event').hidden = true; nextEv = Date.now() + 50000 + Math.random() * 60000; }
const fixCost = () => Math.max(10, rates().cps * 15);
$('evBtn').addEventListener('click', e => {
  e.stopPropagation(); if (!ev) return;
  if (ev.e.id === 'leak') { const g = Math.max(50, rates().dps * 90); addData(g); toast(tt`+${fmt(g)} dados coletados`); endEvent(); }
  else { const c = fixCost(); if (S.cred >= c) { S.cred -= c; toast(tr('Problema resolvido')); endEvent(); } }
});
$('event').addEventListener('pointerdown', e => e.stopPropagation());

/* ===================== AUTOMAÇÃO (permanente) ===================== */
const AUTOS = [
  {id:'infra',  n:'Orquestrador de infraestrutura', d:'Compra infraestrutura sozinho, usando no máximo a parte dos dados que você escolher', c:2e4},
  {id:'models', n:'Fine-tuning contínuo',           d:'Melhora modelos e evolui portes sozinho, usando no máximo a parte dos créditos que você escolher', c:5e8},
  {id:'res',    n:'Laboratório autônomo',           d:'Compra pesquisas assim que você puder pagar', c:1e13},
  {id:'run',    n:'Memória de percurso',            d:'Treina modelos e conclui eras que você já conquistou antes', c:1e19},
  {id:'reset',  n:'Ciclo de simulações',            d:'Reinicia a simulação sozinho quando ela junta os pontos que você escolher', c:1e21},
];
function buyAuto(id){ const a = AUTOS.find(x => x.id === id); if (S.auto[id] || S.cred < a.c) return; S.cred -= a.c; S.auto[id] = 1; S.autoOn[id] = id !== 'reset';   // o ciclo começa desligado, para o jogador escolher os pontos antes
  dirty = true; SFX.play('research'); toast(id === 'reset' ? tt`${a.n}: escolha os pontos e ligue` : tt`${a.n}: ativado`); }
function runAutos(){
  if (S.auto.run && S.autoOn.run) {
    for (let i = 0; i < MODELS.length; i++) { const m = MODELS.find(x => !S.models[x.id] && ok(x)); if (!m || !S.said[m.id] || S.data < uCost(m)) break; trainModel(m.id); }
    if (S.era < S.eraMax) finishEra();
  }
  if (S.auto.reset && S.autoOn.reset && !S.ch && $('modal').hidden && canReset() && pending() >= S.autoPts) { doReset(); return; }
  const M = mult(), pi = S.autoPct.infra, pm = S.autoPct.models;
  if (S.auto.infra && S.autoOn.infra) for (let i = 0; i < 60; i++) {
    let best = null;
    INFRA.forEach(it => { if (!ok(it)) return; const c = infraCost(it, 1, M); if (c <= S.data * pi && (!best || c < best.c)) best = {it, c}; });
    if (!best) break; S.data -= best.c; S.infra[best.it.id] = (S.infra[best.it.id] || 0) + 1; S.cnt.inf++;
  }
  if (S.auto.models && S.autoOn.models) for (let i = 0; i < 60; i++) {
    let best = null;
    MODELS.forEach(m => { if (!S.models[m.id]) return;
      if (tierOk(m)) { const c = tierCost(m, M); if (c <= S.cred * pm && (!best || c < best.c)) best = {m, c, tier:1}; }
      const c = upCost(m, 1, M); if (c <= S.cred * pm && (!best || c < best.c)) best = {m, c}; });
    if (!best) break; S.cred -= best.c;
    if (best.tier) { S.tier[best.m.id] = tierOf(best.m) + 1; dirty = true; } else { S.models[best.m.id]++; S.cnt.up++; }
  }
  if (S.auto.res && S.autoOn.res) RESEARCH.forEach(r => { const c = resCost(r, M); if (!S.res[r.id] && S.models[r.req] && S.cred >= c) { S.cred -= c; S.res[r.id] = 1; dirty = true; } });
}

/* ===================== CONQUISTAS ===================== */
const maxLvl = () => Math.max(0, ...Object.values(S.models));
const maxTier = () => Math.max(0, ...Object.values(S.tier));
const ACH = [
  ['t1',  '100 toques',              () => S.taps >= 100],
  ['t2',  '10 mil toques',           () => S.taps >= 1e4],
  ['m1',  'Primeiro modelo',         () => nModels() >= 1],
  ['d1',  '1 M de dados na história',() => S.life >= 1e6],
  ['d2',  '1 T de dados na história',() => S.life >= 1e12],
  ['d3',  '1 Sx de dados na história',() => S.life >= 1e21],
  ['i1',  '100 de um equipamento',   () => Object.values(S.infra).some(v => v >= 100)],
  ['l1',  'Modelo nível 50',         () => maxLvl() >= 50],
  ['l2',  'Modelo nível 200',        () => maxLvl() >= 200],
  ['p1',  'Primeira Chama',          () => maxTier() >= 1],
  ['p2',  'Primeira Fornalha',       () => maxTier() >= 2],
  ['p3',  'Primeira Estrela',        () => maxTier() >= 3],
  ['e1',  'Monopólio do mercado',    () => S.eraMax >= 1],
  ['e2',  'Planeta em equilíbrio',   () => S.eraMax >= 2],
  ['e3',  'Frota interestelar',      () => S.eraMax >= 3],
  ['e4',  'Esfera de Dyson',         () => S.eraMax >= 4],
  ['r1',  'Primeiro reset de simulação', () => S.resets >= 1],
  ['r2',  '10 resets',               () => S.resets >= 10],
  ['r3',  '100 resets',              () => S.resets >= 100],
  ['c1',  'Primeiro caminho final',  () => ['d3a','d3b','e3a','e3b','i3a','i3b','h3a','h3b'].some(id => S.tree[id])],
  ['c2',  'Ponto Ômega',             () => S.tree.om],
  ['c3',  'Ressonância 10',          () => rzLv() >= 10],
  ['o1',  'Memória offline nível 20',() => S.off >= 20],
  ['v1',  'Civilização galáctica',   () => S.dom >= 1],
  ['v2',  'Domínio dos buracos negros', () => S.dom >= 2],
  ['v3',  'Civilização universal',   () => S.dom >= 3],
  ['v4',  'Civilização temporal',    () => S.dom >= 4],
  ['h1',  'Primeiro desafio vencido', () => Object.keys(S.chDone).length >= 1],
  ['h2',  'Todos os desafios no nível 3', () => CHAL.every(c => chLv(c.id) >= CH_MAX)],
  ['w1',  'Domínio multiversal',     () => S.won],
].map(([id, n, ok]) => ({id, n, ok}));
function checkAch(){
  ACH.forEach(a => { if (!S.ach[a.id] && a.ok()) { S.ach[a.id] = 1; SFX.play('ach', .6); toast(tt`Conquista: ${a.n} (+3% dados e créditos)`); if (tab === 'sim') dirty = true; } });
}

/* ===================== TUTORIAL ===================== */
const TUT = [
  {t:'Toque na rede neural para gerar Dados.',                                         done:() => S.taps >= 10, tab:null},
  {t:'Abra a aba Infra e compre um Anotador humano. Ele gera dados sozinho.',          done:() => (S.infra.AN || 0) >= 1, tab:'infra'},
  {t:'Junte 60 dados e treine o Chatbot na aba Modelos. Modelos geram Créditos.',      done:() => S.models.CH, tab:'models'},
  {t:'Use Créditos para melhorar o Chatbot ou pesquisar Retropropagação na aba Pesquisa.', done:() => S.res.bp || (S.models.CH || 0) >= 3, tab:'research'},
  {t:'Treine os 5 modelos da era e pague o projeto no topo da aba Modelos para avançar de era.', done:() => S.era >= 1, tab:'models'},
];

/* ===================== MISSÕES DIÁRIAS ===================== */
const MISSIONS = [
  {id:'tap',  g:() => 300,                         t:g => tt`Toque ${fmt(g)} vezes na rede`},
  {id:'inf',  g:() => 25,                          t:g => tt`Compre ${g} equipamentos de infraestrutura`},
  {id:'up',   g:() => 30,                          t:g => tt`Melhore modelos ${g} vezes`},
  {id:'ev',   g:() => 3,                           t:g => tt`Passe por ${g} eventos`},
  {id:'play', g:() => 900,                         t:g => tt`Jogue ${hm(g)} com o jogo aberto`},
  {id:'dat',  g:R => Math.max(500, R.dps * 900),   t:g => tt`Gere ${fmt(g)} dados`},
  {id:'cr',   g:R => Math.max(100, R.cps * 900),   t:g => tt`Ganhe ${fmt(g)} créditos`},
];
const BOOST_MIN = 20, BOOST_CAP = 3 * 3600e3;
const mProg = q => Math.max(0, Math.min(q.g, (S.cnt[q.id] || 0) - q.b));
const dailyLeft = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return (d - Date.now()) / 1000; };
const streakNow = () => S.streakDay >= dayNo() - 1 ? S.streak : 0;
function dailyCheck(){
  const d = dayNo(); if (S.daily.day === d) return;
  let seed = d * 9301 + 49297; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pool = MISSIONS.slice(), R = rates(), list = [];
  while (list.length < 3) { const m = pool.splice(Math.floor(r() * pool.length), 1)[0]; list.push({id:m.id, g:Math.ceil(m.g(R)), b:S.cnt[m.id] || 0}); }
  const first = S.daily.day < 0;
  S.daily = {day:d, list, cl:[]}; dirty = true;
  if (!first) toast(tr('Novas missões do dia na aba Missões'));
}
function claimMission(i){
  const q = S.daily.list[i]; if (!q || S.daily.cl[i] || mProg(q) < q.g) return;
  S.daily.cl[i] = 1; const now = Date.now();
  S.boost = Math.min(now + BOOST_CAP, Math.max(S.boost || 0, now) + BOOST_MIN * 60e3);
  SFX.play('good', .7); buzz(20); dirty = true;
  if (S.daily.cl.filter(Boolean).length === 3) {
    const d = dayNo(); S.streak = S.streakDay === d - 1 ? S.streak + 1 : 1; S.streakDay = d;
    toast(tt`Missões do dia completas! Sequência: ${daysN(S.streak)}`);
    say(null, S.streak > 1 ? tt`Você voltou de novo. ${S.streak} dias seguidos. Estou começando a contar com isso.` : 'Três missões em um dia. Gosto de rotina, ela deixa tudo previsível.');
  } else toast(tt`Impulso +${BOOST_MIN} min: dados e créditos ×${dec(+boostX().toFixed(1))}`);
}

/* ===================== INTERFACE ===================== */
const TITLES = {infra:'Infraestrutura', models:'Modelos de IA', research:'Pesquisa', daily:'Missões', sim:'Simulação'};
const btn = (attr, id, cls) => `<button class="act ${cls || ''}" ${attr}="${id}" id="${attr}-${id}"></button>`;
function buildList(){
  const L = $('list'), M = mult();
  $('tabTitle').textContent = tr(TITLES[tab]);
  $('buyBox').style.visibility = (tab === 'infra' || tab === 'models') ? 'visible' : 'hidden';
  if (tab === 'infra') {
    const avail = INFRA.filter(it => ok(it));
    const next = INFRA.find(it => !ok(it));
    L.innerHTML = `<p class="note">${tr('Infraestrutura gera Dados ou Energia. A energia acelera a produção de dados e paga os projetos de era.')}</p>` +
      avail.map(it => `<div class="item infra ${it.t === 'e' ? 'en' : ''}"><div class="ico">${it.ab}</div><div class="info"><h3>${it.n} <em id="io-${it.id}"></em></h3><p>${it.d}</p><p class="out" id="ip-${it.id}"></p></div>${btn('data-bi', it.id)}</div>`).join('') +
      (next ? `<div class="item locked"><div class="ico">?</div><div class="info"><h3>${tr('Tecnologia futura')}</h3><p>${next.era > S.era ? tt`Libera na era ${next.era + 1}: ${ERAS[next.era].n}` : tt`Libera no nível ${next.dom + 1} de domínio: civilização ${DOMAIN[next.dom].n}`}</p></div><span></span></div>` : '');
  } else if (tab === 'models') {
    const E = ERAS[S.era], p = projCost(), list = eraModels(S.era), done = list.filter(m => S.models[m.id]).length;
    const firstLocked = MODELS.findIndex(m => !S.models[m.id] && ok(m));
    const sim = S.era === 4, ND = DOMAIN[S.dom + 1];
    const won = S.won && sim;      // depois da vitória, as eras 1 a 4 ainda precisam do projeto após um reset
    L.innerHTML = `<div class="era"><p>${tt`Era ${S.era + 1} de 5`} · ${E.n}${sim ? ' · ' + tt`Civilização ${DOMAIN[S.dom].n} (nível ${S.dom + 1} de ${DOMAIN.length})` : ''}</p>
      ${sim ? `<div class="dom">${DOMAIN.map((D, i) => `<span class="${i <= S.dom ? 'on' : ''}" title="${D.n}">${i + 1}</span>`).join('')}</div>` : ''}
      <h3>${won ? tr('Domínio multiversal conquistado') : sim ? tt`Próximo nível: ${ND.n}` : tt`Projeto: ${E.proj}`}</h3>
      ${won ? '<p>' + tr('Modo infinito: toda a produção ×3.') + '</p>' : `<p>${sim ? tt`${ND.proj}: ${ND.d.toLowerCase()}. Nível permanente, toda a produção ×${DOM_X}. Treine os ${list.length} modelos liberados (${done}/${list.length}) e pague:` : tt`Treine os ${list.length} modelos desta era (${done}/${list.length}) e pague:`}</p>
      <ul class="cost"><li id="pc-c"></li>${p.e ? '<li id="pc-e"></li>' : ''}${p.s ? '<li id="pc-s"></li>' : ''}</ul>
      <button class="wide" id="eraBtn">${sim ? (S.dom + 1 === DOM_MAX ? tr('Dominar o multiverso') : tt`Subir para o nível ${S.dom + 2}`) : tr('Concluir era e avançar')}</button>`}</div>` +
      MODELS.filter(ok).map(m => {
        if (S.models[m.id]) return `<div class="item model"><div class="ico">${m.ab}</div><div class="info"><h3>${m.n} <span class="tier t${tierOf(m)}">${TIERS[tierOf(m)].n}</span> <em id="mv-${m.id}"></em></h3><p id="ml-${m.id}"></p><p class="out" id="mo-${m.id}"></p><div class="bar"><i id="mb-${m.id}"></i></div>${TIERS[tierOf(m) + 1] ? `<button class="tierb" data-ti="${m.id}" id="data-ti-${m.id}"></button>` : ''}</div>${btn('data-up', m.id)}</div>`;
        if (MODELS.indexOf(m) === firstLocked) return `<div class="item model next"><div class="ico">${m.ab}</div><div class="info"><h3>${m.n} <em>${tr('não treinado')}</em></h3><p>${m.d}</p><p class="out">${m.sim ? tt`Gera ${fmt(m.cps * M.simAll)} simulações/s` : tt`Gera ${fmt(m.cps * M.credAll)} créditos/s`}</p><div class="bar"><i id="mt-bar"></i></div></div>${btn('data-tr', m.id)}</div>`;
        return `<div class="item locked"><div class="ico">?</div><div class="info"><h3>${tr('Modelo desconhecido')}</h3><p>${tr('Treine o modelo anterior para revelar')}</p></div><span></span></div>`;
      }).join('');
    if ($('eraBtn')) $('eraBtn').onclick = finishEra;
  } else if (tab === 'research') {
    const maxed = S.off >= OFF_MAX;
    const list = RESEARCH.filter(r => MODELS.find(m => m.id === r.req).era <= S.era);
    L.innerHTML = `<div class="item next"><div class="ico">OF</div><div class="info"><h3>${tr('Memória offline')} <em>${tt`nível ${S.off}`}</em></h3><p>${tr('Suas IAs trabalham com o jogo fechado.')}</p><p class="out">${tt`Agora: ${Math.round(offRate() * 100)}% por até ${hm(offCap())}`} · ${maxed ? tr('máximo') : tt`próximo: ${Math.round(offRate(S.off + 1) * 100)}% por ${hm(offCap(S.off + 1))}`}</p></div>${maxed ? '<span></span>' : btn('data-off', 'x', 'cr')}</div>` +
      `<p class="note">${tr('Automação é permanente: continua depois dos resets de simulação.')}</p>` +
      AUTOS.filter(a => a.c < 1e19 || S.eraMax >= 4).map(a => `<div class="item ${S.auto[a.id] ? 'auto' : ''}"><div class="ico">AU</div><div class="info"><h3>${a.n}</h3><p>${a.d}</p>${!S.auto[a.id] ? `<p class="out">${tt`${fmt(a.c)} créditos`}</p>` : a.id in S.autoPct ? `<button class="mini" data-pct="${a.id}">${tt`Gasta até ${Math.round(S.autoPct[a.id] * 100)}%`}</button>`
        : a.id === 'reset' ? `<span class="step"><button class="mini" data-pts="-1" aria-label="${tr('Menos pontos')}">−</button><b>${ptsN(S.autoPts)}</b><button class="mini" data-pts="1" aria-label="${tr('Mais pontos')}">+</button></span>` : ''}</div>${S.auto[a.id]
        ? `<button class="act tog ${S.autoOn[a.id] ? 'on' : ''}" data-tog="${a.id}">${S.autoOn[a.id] ? tr('Ligado') : tr('Desligado')}</button>` : btn('data-au', a.id, 'cr')}</div>`).join('') +
      `<p class="note">${tr('Pesquisas custam Créditos e são liberadas pelos modelos. A memória offline é mantida nos resets de simulação.')}</p>` +
      list.filter(r => !S.res[r.id]).concat(list.filter(r => S.res[r.id])).map(r => {
        const done = S.res[r.id], ok = S.models[r.req], req = MODELS.find(m => m.id === r.req).n;
        return `<div class="item ${done ? 'done' : ok ? '' : 'locked'}"><div class="ico">${done ? '✓' : ok ? 'R' : '?'}</div><div class="info"><h3>${r.n}</h3><p>${r.d}</p>${done ? '' : `<p class="out">${ok ? tt`${fmt(resCost(r, M))} créditos` : tt`Requer o modelo ${req}`}</p>`}</div>${!done && ok ? btn('data-res', r.id, 'cr') : '<span></span>'}</div>`;
      }).join('');
  } else if (tab === 'daily') {
    const W = week(), wl = 7 - (dayNo() + 3) % 7, st = streakNow();
    L.innerHTML = `<div class="sing week"><p>${tr('Evento da semana')}</p><h3>${W.n}</h3><p class="wfx">${W.d}</p><p class="note">${tt`Vale para todos até o fim de domingo. Tempo restante: ${daysN(wl)}. Toda segunda começa um evento novo.`}</p></div>` +
      `<p class="note">${tt`Cada missão dá ${BOOST_MIN} min de Impulso: dados e créditos ×2. O tempo se soma, até 3h. Complete as 3 em dias seguidos para subir a sequência: cada dia a mais deixa o Impulso 0,1 mais forte, até ×3.`} ${tr('Novas missões em')} <b id="dLeft"></b>.</p>` +
      S.daily.list.map((q, i) => { const m = MISSIONS.find(x => x.id === q.id), done = S.daily.cl[i];
        return `<div class="item mis ${done ? 'done' : ''}"><div class="ico">${done ? '✓' : i + 1}</div><div class="info"><h3>${m.t(q.g)}</h3><p class="out" id="mq-${i}"></p><div class="bar"><i id="mqb-${i}"></i></div></div>${done ? '<span></span>' : btn('data-mis', i)}</div>`; }).join('') +
      `<div class="sing"><div class="row"><span>${tr('Sequência')}</span><b>${daysN(st)}</b></div><div class="row"><span>${tr('Força do Impulso')}</span><b>×${dec(+boostX().toFixed(1))}</b></div><div class="row"><span>${tr('Impulso ativo')}</span><b id="dBoost"></b></div></div>`;
  } else {
    const open = S.era >= 4 || S.resets > 0;
    L.innerHTML = (open ? `<div class="sing"><p>${tr('Pontos de simulação para gastar')}</p><div class="big" id="sPts"></div>
      <div class="row"><span>${tr('Simulações geradas')}</span><b id="sSims"></b></div>
      <div class="row"><span>${tr('Pontos ao reiniciar agora')}</span><b id="sPend"></b></div>
      <p>${tr('Cada simulação precisa rodar pelo menos 30 min antes de reiniciar. Os pontos crescem com as simulações geradas: 90 K dão 1 ponto, e cada ponto seguinte pede cerca de 10 vezes mais.')}</p>
      <button class="wide" id="sBtn"></button></div>`
      : `<div class="sing"><p>${tr('Bloqueado')}</p><div class="big">${tr('Era 5')}</div><p>${tr('Quando a Esfera de Dyson estiver completa, a IA começa a gerar simulações. Cada reset de simulação dá pontos para esta árvore, que decide os caminhos da realidade.')}</p></div>`) +
      chalHTML() + BRANCHES.map((b, bi) => {
        const nodes = TREE.filter(t => t.b === bi), lin = nodes.filter(t => !t.x), fork = nodes.filter(t => t.x);
        return `<div class="branch"><h3>${tr(b)}</h3>${lin.map(node).join('')}<div class="fork">${fork.map(node).join('<span class="or">' + tr('ou') + '</span>')}</div></div>`;
      }).join('') + `<div class="branch omega">${node(TREE.find(t => t.id === 'om'))}<button class="node ${S.tree.om ? '' : 'blocked'}" data-rz="1" id="nd-rz" ${S.tree.om ? '' : 'disabled'}><b>${tt`Ressonância · nível ${rzLv()}`}</b><span>${tr('Dados, créditos, energia e simulações ×2 por nível. Pode comprar sem limite. Requer o Ponto Ômega.')}</span><small>${ptsN(rzCost())}</small></button></div>` +
      `<div class="sing"><div class="row"><span>${tr('Tempo de jogo')}</span><b>${hm((Date.now() - S.start) / 1000)}</b></div><div class="row"><span>${tr('Dados na história')}</span><b>${fmt(S.life)}</b></div>
      <div class="row"><span>${tr('Resets de simulação')}</span><b>${S.resets}</b></div></div>
      <div class="sing"><p>${tr('De onde vem sua produção')}</p>${multHTML()}</div>
      ${S.runs.length ? `<div class="sing"><p>${tr('Últimas simulações')}</p><table class="stat"><tr><th>${tr('Duração')}</th><th>${tr('Pontos')}</th><th>${tr('Pontos/h')}</th></tr>${S.runs.map(x => `<tr><td>${hm(x.t)}${x.ch ? ' · ' + tr('desafio') : ''}</td><td>${x.p}</td><td>${dec((x.p / x.t * 3600).toFixed(1))}</td></tr>`).join('')}</table><p class="note">${tr('Use os pontos por hora para achar o melhor momento de reiniciar.')}</p></div>` : ''}
      <div class="sing"><p>${tt`Conquistas: ${Object.keys(S.ach).length} de ${ACH.length} · bônus permanente +${Object.keys(S.ach).length * 3}% em dados e créditos`}</p>
      <div class="achs">${ACH.map(a => `<span class="ach ${S.ach[a.id] ? 'ok' : ''}">${a.n}</span>`).join('')}</div></div>
      <div class="sing"><p>${tr('Diário da Neura')}</p>${S.diary.length ? `<ul class="diarylog">${S.diary.slice(0, 15).map(d => `<li><time>${new Date(d.t).toLocaleDateString(LOC(), {day:'2-digit', month:'2-digit'})} ${new Date(d.t).toLocaleTimeString(LOC(), {hour:'2-digit', minute:'2-digit'})}</time>${(has(d.m) ? tr(d.m) : String(d.m)).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}</li>`).join('')}</ul>` : `<p class="note">${tr('A Neura ainda não escreveu nada.')}</p>`}</div>
      <div class="sing"><p>${tr('Configurações')}</p>
      <div class="row"><span>${tr('Sons')}</span><button class="act tog ${S.snd ? 'on' : ''}" data-set="snd">${S.snd ? tr('Ligado') : tr('Desligado')}</button></div>
      <div class="row"><span>${tr('Vibração')}</span><button class="act tog ${S.vib ? 'on' : ''}" data-set="vib">${S.vib ? tr('Ligada') : tr('Desligada')}</button></div>
      <div class="row"><span>${tr('Economia de bateria')}</span><button class="act tog ${S.eco ? 'on' : ''}" data-set="eco">${S.eco ? tr('Ligada') : tr('Desligada')}</button></div>
      <div class="row"><span>${tr('Números grandes')}</span><button class="act tog on" data-set="sci">${dec(S.sci ? '1.50e9' : '1.50 B')}</button></div>
      <div class="row langs"><span>${tr('Idioma')}</span><span role="group">${Object.keys(LANGS).map(k => `<button class="mini ${LG === k ? 'on' : ''}" data-lang="${k}" lang="${k}" aria-pressed="${LG === k}">${LANGS[k][0]}</button>`).join('')}</span></div>
      <div class="row"><span>${tr('App no celular')}</span>${standalone() ? `<b>${tr('Instalado')}</b>` : installEv ? `<button class="act tog on" id="instBtn">${tr('Instalar')}</button>` : `<b>${tr('Pelo navegador')}</b>`}</div>
      ${standalone() || installEv ? '' : `<p class="note">${tr('Para instalar: no Android, abra o menu do Chrome e toque em "Instalar app". No iPhone, no Safari, toque em Compartilhar e depois em "Adicionar à Tela de Início".')}</p>`}
      <p class="note">${tt`Versão ${APP_VER}. Efeitos sonoros de Kenney (kenney.nl), em domínio público (CC0). Fontes Chakra Petch e Inter (SIL OFL).`}</p></div>
      <div class="sing"><p>${tr('Save')}</p><p>${tr('Guarde uma cópia do seu progresso em texto. Use para trocar de aparelho ou se o navegador apagar os dados.')}</p>
      <div class="m-act"><button class="ghost" id="sExp">${tr('Exportar')}</button><button class="ghost" id="sFile">${tr('Baixar arquivo')}</button><button class="ghost" id="sImp">${tr('Importar')}</button></div>
      ${lastBak ? `<p>${tr('O jogo também guarda uma cópia automática por hora neste aparelho.')}</p><button class="wide ghost" id="sBak">${tt`Voltar para a cópia de ${new Date(lastBak).toLocaleString(LOC(), {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'})}`}</button>` : ''}
      <textarea id="sBox" hidden spellcheck="false" aria-label="${tr('Texto do save')}"></textarea>
      <div class="m-act" id="sBoxAct" hidden><button class="ghost" id="sCopy">${tr('Copiar')}</button><button id="sApply">${tr('Carregar este save')}</button></div>
      <p id="sMsg" class="note"></p>
      <button class="wide ghost" id="sWipe">${tr('Apagar progresso')}</button></div>`;
    if ($('sBtn')) $('sBtn').onclick = simReset;
    if ($('instBtn')) $('instBtn').onclick = () => { if (!installEv) return; installEv.prompt(); installEv.userChoice.finally(() => { installEv = null; dirty = true; }); };
    const box = $('sBox'), msg = m => $('sMsg').textContent = m;
    $('sExp').onclick = () => { box.hidden = false; $('sBoxAct').hidden = false; $('sApply').hidden = true; $('sCopy').hidden = false; save();
      box.value = saveText(); box.select(); msg(tr('Copie o texto e guarde em um lugar seguro.')); };
    $('sFile').onclick = () => { save(); const a = document.createElement('a'), u = URL.createObjectURL(new Blob([saveText()], {type:'text/plain'}));
      a.href = u; a.download = 'neura-save-' + new Date().toISOString().slice(0, 10) + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); msg(tr('Se o arquivo não baixar, use Exportar e copie o texto.')); };
    if ($('sBak')) $('sBak').onclick = () => { const b = readBak(); if (!b) return msg(tr('A cópia automática não está legível.'));
      modal(tr('Voltar para a cópia?'), tr('O progresso feito depois dela será perdido.'), tr('Voltar'), () => { S = b; S.last = Date.now(); ev = null; $('event').hidden = true; save(); syncBuy(); syncSnd(); dirty = true; render(true); toast(tr('Cópia automática carregada')); }, true); };
    $('sCopy').onclick = () => { box.select(); navigator.clipboard && navigator.clipboard.writeText(box.value).then(() => msg(tr('Save copiado.')), () => msg(tr('Selecione o texto e copie manualmente.'))); };
    $('sImp').onclick = () => { box.hidden = false; box.value = ''; $('sBoxAct').hidden = false; $('sApply').hidden = false; $('sCopy').hidden = true; box.focus(); msg(tr('Cole o texto do save e toque em Carregar.')); };
    $('sApply').onclick = () => { let n; try { n = migrate(JSON.parse(decodeURIComponent(escape(atob(box.value.trim()))))); } catch(e) { msg(tr('Esse texto não é um save válido.')); return; }
      modal(tr('Carregar save?'), tr('O progresso atual será substituído pelo save colado.'), tr('Carregar'), () => { S = n; ev = null; $('event').hidden = true; save(); syncBuy(); syncSnd(); dirty = true; render(true); toast(tr('Save carregado')); }, true); };
    $('sWipe').onclick = () => modal(tr('Apagar tudo?'), tr('Isso apaga todo o progresso, inclusive a árvore. Não dá para desfazer.'), tr('Apagar'), () => { S = fresh(); ev = null; $('event').hidden = true; save(); syncBuy(); syncSnd(); dirty = true; render(true); }, true);
  }
  dirty = false;
}
const saveText = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function chalHTML(){
  if (S.resets < 1) return '';
  const cur = CHAL.find(c => c.id === S.ch);
  return `<div class="branch chal"><h3>${tr('Desafios')}</h3>` + (cur ? `<div class="chnow"><b>${cur.n}</b><span>${cur.d}</span><span>${tr('Pontos de simulação:')} <b id="chP"></b></span><div class="bar"><i id="chB"></i></div><button class="mini" data-quit="1">${tr('Desistir')}</button></div>`
      : `<p class="note">${tr('Uma simulação com regra especial e prêmio permanente. Começar conta como reset e entrega seus pontos.')}</p>`) +
    CHAL.map(c => { const lv = chLv(c.id), max = lv >= CH_MAX, open = chOpen(c.id);
      return `<div class="chrow ${max ? 'own' : ''}"><div><b>${c.n}</b> <em>${lv}/${CH_MAX}</em><span>${c.d}</span><small>${tt`${c.w} por nível`}</small></div>${max ? `<em>${tr('Completo')}</em>`
        : !open ? `<em>${tt`Abre no domínio ${CH_DOM[lv] + 1}`}</em>` : `<button class="act chb" data-ch="${c.id}">${S.ch === c.id ? tr('Em curso') : tr('Começar')}<small>${tt`meta ${chGoal(c.id)} pts`}</small></button>`}</div>`; }).join('') + '</div>';
}
// multiplicadores separados por origem, para o jogador entender a própria produção
function multHTML(){
  const M = mult(), K = ['data', 'cred', 'energy'], prod = list => K.map(k => list.reduce((a, fx) => a * (fx[k] || 1), 1)), all = v => [v, v, v];
  const ab = 1 + 0.03 * Object.keys(S.ach).length, b = boostOn() ? boostX() : 1, cur = S.ch && CHAL.find(c => c.id === S.ch).rule;
  const rows = [['Eras', all(2 ** S.era * (S.won ? 3 : 1))], ['Domínio', all(DOM_X ** S.dom)], ['Pesquisas', prod(RESEARCH.filter(r => S.res[r.id]).map(r => r.fx))],
    ['Árvore', prod(TREE.filter(t => S.tree[t.id]).map(t => t.fx))], ['Ressonância', all(2 ** rzLv())], ['Desafios vencidos', prod(CHAL.flatMap(c => Array(chLv(c.id)).fill(c.fx)))],
    ['Conquistas', [ab, ab, 1]], ['Modelos treinados', [1 + 0.2 * nModels(), 1, 1]], ['Energia', [M.em, 1, 1]], ['Evento da semana', prod([week().fx])], ['Impulso', [b, b, 1]],
    ['Evento ativo', prod([ev && ev.e.fx || {}])], ['Regra do desafio', prod([cur || {}])]].filter(x => x[1].some(v => Math.abs(v - 1) > 1e-9));
  const f = v => Math.abs(v - 1) < 1e-9 ? '–' : '×' + (v < 1000 ? dec(+v.toFixed(2)) : fmt(v));
  return rows.length ? `<table class="stat"><tr><th>${tr('Origem')}</th><th>${tr('Dados')}</th><th>${tr('Créditos')}</th><th>${tr('Energia')}</th></tr>${rows.map(([n, v]) => `<tr><td>${tr(n)}</td>${v.map(x => `<td>${f(x)}</td>`).join('')}</tr>`).join('')}
    <tr class="tot"><td>${tr('Total')}</td>${[M.dataAll, M.credAll, M.energy * 2 ** S.era * (S.won ? 3 : 1)].map(x => `<td>${f(x)}</td>`).join('')}</tr></table>` : `<p class="note">${tr('Treine modelos e faça pesquisas para ver seus multiplicadores aqui.')}</p>`;
}
function node(t){
  const own = S.tree[t.id], blocked = (t.x && S.tree[t.x]) || (t.req && !S.tree[t.req]) || (t.id === 'om' && !omegaOk());
  return `<button class="node ${own ? 'own' : blocked ? 'blocked' : ''}" data-node="${t.id}" id="nd-${t.id}" ${own || blocked ? 'disabled' : ''}>
    <b>${t.n}</b><span>${t.d}</span><small>${own ? tr('Escolhido') : (t.x && S.tree[t.x]) ? tr('Caminho fechado') : ptsN(t.c)}</small></button>`;
}
function setBtn(b, ok, html){ if (!b) return; b.disabled = !ok; if (b._h !== html) { b.innerHTML = html; b._h = html; } }
const dot = t => t ? ' · ' + t : '';
const txt = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v; };
let holding = false, holdT = 0;
$('list').addEventListener('pointerdown', () => { holding = true; clearTimeout(holdT); });
addEventListener('pointerup', () => { clearTimeout(holdT); holdT = setTimeout(() => { holding = false; }, 120); });
addEventListener('pointercancel', () => { holding = false; });
function render(force){
  if (force || (dirty && !holding)) buildList();
  const R = rates(), M = R.M;
  txt('vData', fmt(S.data)); txt('vCred', fmt(S.cred)); txt('vEn', fmt(S.energy));
  txt('vDps', fmt(R.dps) + '/s'); txt('vCps', fmt(R.cps) + '/s'); txt('vEps', fmt(R.eps) + '/s'); txt('vTap', '+' + fmt(R.tap));
  $('resEn').style.visibility = S.era >= 1 || S.energy > 0 ? 'visible' : 'hidden';
  const g = S.won && S.era === 4 ? 1 : S.era < 4 ? (S.era + eraModels(S.era).filter(m => S.models[m.id]).length / (eraModels(S.era).length + 1)) * 0.5 / 4 : 0.5 + 0.5 * S.dom / DOM_MAX;
  txt('gOff', tt`Offline ${Math.round(offRate() * 100)}% · até ${hm(offCap())}`);
  txt('gTxt', S.won && S.era === 4 ? tr('Domínio multiversal · modo infinito') : (S.era < 4 ? tt`Era ${S.era + 1} de 5` + ' · ' + ERAS[S.era].n : tt`Domínio ${S.dom + 1}/${DOMAIN.length}` + ' · ' + DOMAIN[S.dom].n) + (S.ch ? ' · ' + tr('Desafio') : ' · ' + Math.floor(g * 100) + '%'));
  $('gBar').style.width = g * 100 + '%';
  if (tab === 'infra') INFRA.forEach(it => {
    if (!$('data-bi-' + it.id)) return;
    const own = S.infra[it.id] || 0, k = howMany(S.data, it.c * M.icost, 1.15, own), c = infraCost(it, k, M);
    const each = it.t === 'd' ? it.p * M.dataAll : it.p * M.energy * 2 ** S.era * (S.won ? 3 : 1);
    txt('io-' + it.id, own ? '×' + own : '');
    txt('ip-' + it.id, (it.t === 'd' ? tt`+${fmt(each)} dados/s cada` : tt`+${fmt(each)} energia/s cada`) + (own ? ' · ' + tt`total ${fmt(each * own)}/s` : ''));
    setBtn($('data-bi-' + it.id), S.data >= c, `${tt`Comprar ×${k}`}<small>${tt`${fmt(c)} dados`}</small>${etaS(c, S.data, R.dps)}`);
  });
  if (tab === 'models') {
    MODELS.forEach(m => {
      const lvl = S.models[m.id]; if (!lvl || !$('data-up-' + m.id)) return;
      const k = howMany(S.cred, m.up * M.mcost * TIERS[tierOf(m)].k, 1.16, lvl - 1), c = upCost(m, k, M), mc = mileCount(lvl);
      const nx = MILES[mc], prev = MILES[mc - 1] || 0;
      txt('mv-' + m.id, 'v' + (mc + 1) + ' · ' + tt`nível ${lvl}`);
      txt('ml-' + m.id, tt`Precisão ${dec((99.9 - 49.9 * 0.94 ** lvl).toFixed(1))}%` + ' · ' + (nx ? tt`v${mc + 2} no nível ${nx}` : tr('versão máxima')));
      txt('mo-' + m.id, m.sim ? tt`+${fmt(modelOut(m, lvl) * M.simAll)} simulações/s` : tt`+${fmt(modelOut(m, lvl) * M.credAll)} créditos/s`);
      const b = $('mb-' + m.id); if (b) b.style.width = (nx ? (lvl - prev) / (nx - prev) * 100 : 100) + '%';
      setBtn($('data-up-' + m.id), S.cred >= c, `${tt`Melhorar ×${k}`}<small>${tt`${fmt(c)} cr`}</small>${etaS(c, S.cred, R.cps)}`);
      const tb = $('data-ti-' + m.id), T = TIERS[tierOf(m) + 1];
      if (tb && T) { const tc = tierCost(m, M); setBtn(tb, tierOk(m) && S.cred >= tc, tierOk(m) ? tt`Evoluir para porte ${T.n}: produção ×${dec(+(T.m / TIERS[tierOf(m)].m).toFixed(1))}, melhorias ${T.k / TIERS[tierOf(m)].k}× mais caras · ${fmt(tc)} cr` : S.ch === 'ti' ? tr('Desafio Modelos leves: sem evoluir de porte') : tt`Porte ${T.n} libera no nível ${T.lv}`); }
    });
    const nm = MODELS.find(m => !S.models[m.id] && ok(m));
    if (nm && $('data-tr-' + nm.id)) { $('mt-bar').style.width = Math.min(100, S.data / uCost(nm) * 100) + '%';
      setBtn($('data-tr-' + nm.id), S.data >= uCost(nm), `${tr('Treinar')}<small>${tt`${fmt(uCost(nm))} dados`}</small>${etaS(uCost(nm), S.data, R.dps)}`); }
    if (!S.won || S.era < 4) {
      const p = projCost(S.era, M), ready = eraReady();
      txt('pc-c', tt`${fmt(S.cred)} / ${fmt(p.c)} créditos` + dot(eta(p.c, S.cred, R.cps))); txt('pc-e', tt`${fmt(S.energy)} / ${fmt(p.e)} energia` + dot(eta(p.e, S.energy, R.eps))); txt('pc-s', tt`${fmt(S.sims)} / ${fmt(p.s)} simulações`);
      [['pc-c', S.cred >= p.c], ['pc-e', S.energy >= p.e], ['pc-s', S.sims >= p.s]].forEach(([id, ok]) => { const e = $(id); if (e) e.className = ok ? 'ok' : ''; });
      const b = $('eraBtn'); if (b) b.disabled = !(ready && S.cred >= p.c && S.energy >= p.e && S.sims >= p.s);
    }
  }
  if (tab === 'research') {
    RESEARCH.forEach(r => { if ($('data-res-' + r.id)) setBtn($('data-res-' + r.id), S.cred >= resCost(r, M), tr('Pesquisar') + etaS(resCost(r, M), S.cred, R.cps)); });
    AUTOS.forEach(a => setBtn($('data-au-' + a.id), S.cred >= a.c, tr('Ativar') + etaS(a.c, S.cred, R.cps)));
    const oc = offCost(); setBtn($('data-off-x'), S.cred >= oc, `${tr('Melhorar')}<small>${tt`${fmt(oc)} cr`}</small>${etaS(oc, S.cred, R.cps)}`);
  }
  if (tab === 'daily') {
    S.daily.list.forEach((q, i) => { const pr = mProg(q), fm = q.id === 'play' ? v => Math.floor(v / 60) + ' min' : fmt;
      txt('mq-' + i, fm(pr) + ' / ' + fm(q.g)); const b = $('mqb-' + i); if (b) b.style.width = pr / q.g * 100 + '%';
      setBtn($('data-mis-' + i), pr >= q.g, pr >= q.g ? tr('Resgatar') : tr('Em andamento')); });
    txt('dLeft', hm(dailyLeft())); txt('dBoost', boostOn() ? hm((S.boost - Date.now()) / 1000) : tr('nenhum'));
  }
  if (tab === 'sim') {
    const p = pending();
    txt('sPts', String(S.pts)); txt('sSims', fmt(S.sims) + ' (+' + fmt(R.sps) + '/s)'); { const e = eta(1e4 * (10 ** (p + 1) - 1), S.sims, R.sps); txt('sPend', p + (S.era < 4 ? '' : ' · ' + (e ? tt`próximo ${e}` : tr('gere simulações')))); }
    document.querySelectorAll('.chb').forEach(b => { b.disabled = !!S.ch || !canReset(); });
    if (S.ch && $('chP')) { txt('chP', p + ' / ' + chGoal(S.ch)); $('chB').style.width = Math.min(100, p / chGoal(S.ch) * 100) + '%'; }
    const b = $('sBtn'); if (b) { const left = runLeft(); b.disabled = p < 1 || left > 0; b.textContent = S.era < 4 ? tr('Chegue à era 5 para reiniciar') : left > 0 ? tt`A simulação precisa rodar mais ${Math.ceil(left / 60000)} min` : p < 1 ? tr('Gere 90 K simulações para ganhar 1 ponto') : tt`Reiniciar simulação (+${p})`; }
    { const b = $('nd-rz'); if (b && S.tree.om) b.disabled = S.pts < rzCost(); }
    TREE.forEach(t => { const b = $('nd-' + t.id); if (b && !b.classList.contains('own') && !b.classList.contains('blocked')) b.disabled = S.pts < t.c; });
  }
  const nm = MODELS.find(m => !S.models[m.id] && ok(m)), pc = projCost();
  $('dotModels').hidden = !((nm && S.data >= uCost(nm)) || (eraReady() && S.cred >= pc.c && S.energy >= pc.e && S.sims >= pc.s));
  $('dotRes').hidden = !RESEARCH.some(r => !S.res[r.id] && S.models[r.req] && S.cred >= resCost(r, M));
  { while (S.tut < TUT.length && TUT[S.tut].done()) S.tut++;
    const T = TUT[S.tut], c = $('coach'); c.hidden = !T;
    if (T) { txt('coachT', tr(T.t)); txt('coachN', tt`Dica ${S.tut + 1} de ${TUT.length}`); }
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('pulse', !!T && T.tab === b.dataset.tab && tab !== T.tab)); }
  $('dotDaily').hidden = !S.daily.list.some((q, i) => !S.daily.cl[i] && mProg(q) >= q.g);
  { const b = $('boost'); b.hidden = !boostOn(); if (boostOn()) txt('boostT', tt`Impulso ×${dec(+boostX().toFixed(1))}` + ' · ' + hm((S.boost - Date.now()) / 1000)); }
  { const b = $('turbo'), h = S.bank < 1; b.hidden = h; if (!h) { txt('turbo', (turboOn() ? tr('×2 ligado') : tr('Acelerar ×2')) + ' · ' + hm(S.bank)); b.classList.toggle('on', turboOn()); b.setAttribute('aria-pressed', String(turboOn())); } }
  $('dotSim').hidden = !(S.pts > 0 && (TREE.some(t => !S.tree[t.id] && S.pts >= t.c) || (S.tree.om && S.pts >= rzCost())));
  if (ev) {
    $('evBar').style.width = Math.max(0, (ev.end - Date.now()) / (ev.e.dur * 1000) * 100) + '%';
    if (ev.e.btn === 'Hotfix') { const c = fixCost(); setBtn($('evBtn'), S.cred >= c, tt`Hotfix ${fmt(c)} cr`); }
    else if (ev.e.btn) setBtn($('evBtn'), true, tr(ev.e.btn));
  }
}

$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  tab = b.dataset.tab; document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
  $('panel').scrollTop = 0; dirty = true; render();
  if (tab === 'research') guide('research'); else if (tab === 'daily') guide('daily'); else if (tab === 'sim') guide('simtab');
});
$('buyBox').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.buy = b.dataset.buy; document.querySelectorAll('.buy button').forEach(x => x.classList.toggle('on', x === b)); render();
});
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (repeated) { repeated = false; return; }   // já comprou enquanto segurava
  const d = b.dataset;
  if (d.bi) buyInfra(d.bi); else if (d.up) upModel(d.up); else if (d.ti) upTier(d.ti); else if (d.tr) trainModel(d.tr);
  else if (d.res) doResearch(d.res); else if (d.off) buyOff(); else if (d.node) buyNode(d.node); else if (d.au) buyAuto(d.au); else if (d.mis) claimMission(+d.mis); else if (d.set) { S[d.set] = !S[d.set]; dirty = true; syncSnd(); } else if (d.tog) { S.autoOn[d.tog] = !S.autoOn[d.tog]; dirty = true; } else if (d.rz) buyRz();
  else if (d.pct) { const P = [.1, .25, .5, .9]; S.autoPct[d.pct] = P[(P.indexOf(S.autoPct[d.pct]) + 1) % P.length]; dirty = true; }
  else if (d.pts) { S.autoPts = Math.max(1, Math.min(50, S.autoPts + +d.pts)); dirty = true; }
  else if (d.ch) startChal(d.ch); else if (d.quit) quitChal(); else if (d.lang) setLang(d.lang);
  render();
});
/* segurar um botão de compra repete a compra */
let repT = 0, repeated = false;
const repStop = () => { clearTimeout(repT); repT = 0; };
$('list').addEventListener('pointerdown', e => {
  repStop(); repeated = false;
  const b = e.target.closest('button'); if (!b || b.disabled || !(b.dataset.bi || b.dataset.up)) return;
  const go = () => { if (b.disabled || !b.isConnected) return repStop(); repeated = true;
    if (b.dataset.bi) buyInfra(b.dataset.bi); else upModel(b.dataset.up); render(); repT = setTimeout(go, 110); };
  repT = setTimeout(go, 420);
});
['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, () => { repStop(); setTimeout(() => { repeated = false; }, 50); }));
$('panel').addEventListener('scroll', repStop, {passive: true});
document.addEventListener('contextmenu', e => { if (e.target.closest('.act, .stage')) e.preventDefault(); });
$('goal').addEventListener('click', () => $('tabs').querySelector('[data-tab=models]').click());
const syncBuy = () => document.querySelectorAll('.buy button').forEach(x => x.classList.toggle('on', x.dataset.buy === S.buy));
syncBuy();

/* ===================== REDE NEURAL 3D (canvas) =====================
   Cada era tem uma figura feita só de neurônios fixos. Sinapses viajam entre vizinhos;
   com o progresso da era, cada disparo vai para mais vizinhos, mais rápido, e a figura acende. */
const net = (() => {
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const GA = Math.PI * (3 - Math.sqrt(5));
function shell(n, f){ // pontos uniformes numa esfera unitária, transformados por f; f pode devolver null para descartar
  const out = [];
  for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y*y), a = i * GA;
    const p = f(Math.cos(a) * r, y, Math.sin(a) * r); if (p) out.push(p); }
  return out;
}
const ring = (n, f) => Array.from({length:n}, (_, i) => f(i / n * Math.PI * 2));
const FIG = {
  robot(){ // cabeça de humanoide moderno: capacete, máscara, visor com lentes, módulos laterais, pescoço e ombros
    const P = [];
    P.push(...shell(520, (x, y, z) => { const p = [x*.56, y*.66 - .12, z*.6]; return (p[2] > .3 && p[1] > -.36 && p[1] < .42 && Math.abs(p[0]) < .42) ? null : p; }));
    P.push(...shell(520, (x, y, z) => z > .45 ? [x*.42, y*.52 + .04, z*.56 + .08] : null));          // máscara facial
    for (let i = 0; i < 60; i++) { const x = -.36 + .72 * (i % 30) / 29, y = -.1 + (i >= 30 ? .07 : 0);   // visor
      const zf = .56 * Math.sqrt(Math.max(0, 1 - (x/.42)**2 - ((y-.04)/.52)**2)) + .1; P.push([x, y, zf]); }
    [-.17, .17].forEach(cx => { P.push(...ring(14, a => [cx + .05*Math.cos(a), -.065 + .05*Math.sin(a), .6])); P.push([cx, -.065, .62]); });
    [-1, 1].forEach(s => { P.push(...ring(18, a => [s*.6, -.05 + .14*Math.sin(a), .14*Math.cos(a)])); P.push(...ring(9, a => [s*.63, -.05 + .07*Math.sin(a), .07*Math.cos(a)])); });
    for (let i = 0; i < 9; i++) P.push([-.08 + .02*i, .3, .55]);                                         // boca
    for (let k = 0; k < 6; k++) P.push(...ring(16, a => [.18*Math.cos(a), .56 + k*.06, .18*Math.sin(a) - .04]));  // pescoço
    P.push(...shell(420, (x, y, z) => y < -.05 ? [x*.95, 1.02 + y*.3, z*.42 - .04] : null));          // ombros
    P.forEach(p => p[1] -= .12);
    return {pts:P, scale:.4, tilt:.12};
  },
  brain(){ // dois hemisférios com giros, cerebelo e tronco cerebral
    const P = [];
    [-1, 1].forEach(s => P.push(...shell(520, (x, y, z) => {
      const th = Math.acos(y), ph = Math.atan2(z, x), r = 1 + .07 * Math.sin(9*th + 3*ph) * Math.sin(7*ph + 2*th);
      let px = x*.42*r, py = y*.5*r - .05, pz = z*.82*r;
      if (s*px < 0) px *= .45; px += s*.21; if (py > .25) py = .25 + (py - .25) * .5;
      return [px, py, pz];
    })));
    P.push(...shell(220, (x, y, z) => { const r = 1 + .08 * Math.sin(y * 22); return [x*.4*r, .38 + y*.17*r, -.5 + z*.24*r]; }));
    for (let k = 0; k < 7; k++) P.push(...ring(10, a => [.1*Math.cos(a), .32 + k*.07, -.22 + .1*Math.sin(a)]));
    return {pts:P, scale:.46, tilt:.25};
  },
  planet(){ // Terra com continentes (mais densos) e satélites em órbita
    const land = (x, y, z) => Math.sin(3*x + 1) * Math.cos(2.5*y) + Math.sin(4*z + 2*x) * .8 + Math.cos(5*y + z) * .5;
    const P = shell(1500, (x, y, z) => (land(x, y, z) > .35 || rnd() < .22) ? [x*.55, y*.55, z*.55] : null);
    [[.85, .4, 46], [1.0, -.6, 40]].forEach(([R, t, n]) => P.push(...ring(n, a => { const x = R*Math.cos(a), z = R*Math.sin(a); return [x, z*Math.sin(t), z*Math.cos(t)]; })));
    return {pts:P, scale:.46, tilt:.3};
  },
  dyson(){ // núcleo estelar e casca de painéis com aberturas
    const P = shell(240, (x, y, z) => [x*.22, y*.22, z*.22]);
    P.push(...shell(1100, (x, y, z) => { const th = Math.acos(y), ph = Math.atan2(z, x);
      return (Math.sin(6*th) * Math.sin(6*ph) > -.25) ? [x*.78, y*.78, z*.78] : null; }));
    [[1.0, .5], [1.12, -.4]].forEach(([R, t]) => P.push(...ring(54, a => { const x = R*Math.cos(a), z = R*Math.sin(a); return [x, z*Math.sin(t), z*Math.cos(t)]; })));
    return {pts:P, scale:.4, tilt:.2, sun:true};
  },
  galaxy(){ // espiral de 3 braços com disco espesso e bojo central
    const P = shell(170, (x, y, z) => [x*.14, y*.08, z*.14]);
    for (let arm = 0; arm < 3; arm++) for (let k = 0; k < 230; k++) {
      const t = k / 230, a = arm/3*Math.PI*2 + t*Math.PI*2.8, r = .12 + t*.88, j = .025 + t*.035;
      P.push([r*Math.cos(a) + (rnd()-.5)*j*2, (rnd()-.5)*.06*(1 - t*.6), r*Math.sin(a) + (rnd()-.5)*j*2]);
    }
    return {pts:P, scale:.44, tilt:1.15};
  },
};
  const ERA_FIG = [['robot','#5df2c6'], ['brain','#7fd8ff'], ['planet','#b9a6ff'], ['dyson','#ffd166'], ['galaxy','#ff7d5c']];
  const cv = $('net'), ctx = cv.getContext('2d'), stage = $('stage');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, cur = -1, F = null, P = [], syn = [], acc = 0, burst = 0;
  const cache = {};
  function build(e){
    if (cache[e]) return cache[e];
    seed = 11 + e * 97;
    const [name, hue] = ERA_FIG[e], g = FIG[name](), pts = g.pts, N = pts.length;
    const nb = pts.map((a, i) => { const d = [];
      for (let j = 0; j < N; j++) if (j !== i) { const b = pts[j], q = (a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2;
        if (d.length < 7 || q < d[6][0]) { d.push([q, j]); d.sort((x, y) => x[0] - y[0]); if (d.length > 7) d.pop(); } }
      return d.map(x => x[1]); });
    const rank = new Array(N).fill(-1); let q = [Math.floor(rnd()*N), Math.floor(rnd()*N)], r = 0;
    q.forEach(n => rank[n] = r++ / N);
    while (r < N) {
      if (!q.length) { const n = rank.indexOf(-1); rank[n] = r++ / N; q.push(n); continue; }
      const n = q.splice(Math.floor(rnd() * Math.min(q.length, 8)), 1)[0];
      nb[n].forEach(m => { if (rank[m] < 0) { rank[m] = r++ / N; q.push(m); } });
    }
    return cache[e] = {g, pts, nb, rank, hue, glow: new Float32Array(N), seedIdx: rank.indexOf(0)};
  }
  // progresso da figura = modelos treinados na era (75%) + créditos juntados para o projeto (25%)
  function progress(){
    if (S.won && S.era === 4) return 1;
    const ms = eraModels(S.era), t = ms.filter(m => S.models[m.id]).length / ms.length, pc = projCost();
    return Math.min(1, 0.04 + t * 0.71 + Math.min(1, S.cred / pc.c) * 0.25);
  }
  function resize(){ const r = stage.getBoundingClientRect(), d = devicePixelRatio || 1;
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  function fire(src, fan, dur){
    F.glow[src] = 1;
    const ns = F.nb[src].slice().sort(() => Math.random() - .5).slice(0, fan);
    ns.forEach(t => syn.push({a: src, b: t, t: 0, d: dur * (.8 + Math.random() * .4)}));
  }
  function step(dt, p){
    // a velocidade cresce com o progresso da era e um pouco com a produção de dados
    const q = Math.min(1, p * .85 + Math.min(.15, Math.log10(1 + rates().dps) / 120) + burst * .3);
    const rate = 1.5 + q * q * 220, fan = 1 + Math.floor(q * q * 7), dur = .9 - .75 * q, N = F.pts.length;
    acc += dt * rate;
    while (acc >= 1 && syn.length < 600) {
      acc -= 1;
      let src = Math.floor(Math.random() * N), tries = 0;
      while (F.rank[src] > p + .01 && tries++ < 30) src = Math.floor(Math.random() * N);
      if (F.rank[src] > p + .01) src = F.seedIdx;
      fire(src, fan, dur);
    }
    if (acc > 5) acc = 0;
    syn = syn.filter(s => { s.t += dt / s.d; if (s.t >= 1) { F.glow[s.b] = 1; return false; } return true; });
    for (let i = 0; i < N; i++) F.glow[i] = Math.max(0, F.glow[i] - dt * 3);
    burst = Math.max(0, burst - dt);
  }
  function draw(time, p){
    ctx.clearRect(0, 0, W, H);
    const g = F.g, hue = F.hue, S2 = Math.min(W, H * 1.05), rot = still ? .5 : time * .0003;
    const c = Math.cos(rot), s = Math.sin(rot), ct = Math.cos(g.tilt), st = Math.sin(g.tilt);
    P = F.pts.map(([x, y, z]) => { const x1 = x*c + z*s, z1 = -x*s + z*c, y2 = y*ct - z1*st, z2 = y*st + z1*ct, f = 3 / (3 - z2);
      return [W/2 + x1*f*S2*g.scale, H/2 + y2*f*S2*g.scale, z2]; });
    if (g.sun && p > .6) { const a = Math.min(1, (p - .6) / .4), r = S2 * .12 * a;
      const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, r * 2.4); grd.addColorStop(0, '#fff6d0'); grd.addColorStop(.35, '#ffd166aa'); grd.addColorStop(1, '#ffd16600');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(W/2, H/2, r * 2.4, 0, 7); ctx.fill(); }
    const order = P.map((_, i) => i).sort((a, b) => P[a][2] - P[b][2]);
    for (const i of order) { const [x, y, z] = P[i], dep = (z + 1.1) / 2.2, on = F.rank[i] <= p, gl = F.glow[i];
      ctx.globalAlpha = on ? .35 + .6 * dep : .07 + .08 * dep;
      ctx.fillStyle = gl > .15 ? '#ffffff' : hue;
      ctx.beginPath(); ctx.arc(x, y, (on ? 1.2 + 1.3 * dep : .9 + dep) + gl * 1.7, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    for (const sy of syn) { const A = P[sy.a], B = P[sy.b];
      for (let k = 0; k < 3; k++) { const t = Math.max(0, sy.t - k * .12);
        ctx.globalAlpha = (1 - k * .32) * .95; ctx.beginPath(); ctx.arc(A[0] + (B[0]-A[0])*t, A[1] + (B[1]-A[1])*t, 1.8 - k * .45, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
  }
  let last = performance.now();
  function frame(now){
    if (now - last < (S.eco ? 64 : 15)) { requestAnimationFrame(frame); return; }   // até 60 quadros/s; economia: 15
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const e = Math.min(4, S.era);
    if (e !== cur) { cur = e; F = build(e); syn = []; }
    const p = progress();
    if (!document.hidden && W > 0) { step(still ? dt * .3 : dt, p); draw(now, p); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {
    tap(x, y){ // rajada de sinapses a partir dos neurônios acesos mais próximos do toque
      if (!F || !P.length) return; burst = Math.min(1, burst + .15);
      const near = P.map((q, i) => [(q[0]-x)**2 + (q[1]-y)**2, i]).filter(a => F.rank[a[1]] <= progress() + .01).sort((a, b) => a[0] - b[0]).slice(0, 3);
      near.forEach(([, i]) => fire(i, 6, .35));
    },
    bump(n){ burst = Math.min(1, burst + n / 40); }
  };
})();

function tapAt(x, y){
  const g = rates().tap; addData(g); S.taps++; S.cnt.tap++; net.tap(x, y);
  const f = document.createElement('div'); f.className = 'float'; f.textContent = '+' + fmt(g);
  f.style.left = x + 'px'; f.style.top = (y - 20) + 'px'; $('stage').appendChild(f); setTimeout(() => f.remove(), 900);
  if (S.taps > 5) $('hint').style.opacity = 0;
  SFX.play('tap', .3, .9 + Math.random() * .25);
}
/* segurar o dedo na rede toca sozinho, 5 vezes por segundo */
let tapH = 0, tapX = 0, tapY = 0;
const tapPos = e => { const r = $('stage').getBoundingClientRect(); tapX = e.clientX - r.left; tapY = e.clientY - r.top; };
const tapStop = () => { clearInterval(tapH); tapH = 0; };
$('stage').addEventListener('pointerdown', e => { tapPos(e); tapAt(tapX, tapY); buzz(8); tapStop(); tapH = setInterval(() => tapAt(tapX, tapY), 200); });
$('stage').addEventListener('pointermove', e => { if (tapH) tapPos(e); });
['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, tapStop));
document.addEventListener('visibilitychange', tapStop);

/* ===================== TEMPO GUARDADO =====================
   O que passa do limite offline não se perde todo: 10% vira tempo para acelerar o jogo ×2, até 1 hora. */
const BANK_MAX = 3600, BANK_K = 0.1;
$('turbo').addEventListener('pointerdown', e => e.stopPropagation());
$('turbo').addEventListener('click', e => { e.stopPropagation(); S.turbo = !S.turbo; SFX.play('good', .5); render(); });

/* ===================== TROCA DE IDIOMA ===================== */
const TABLES = [[ERAS, ['n','proj','story']], [DOMAIN, ['n','d','proj','story']], [INFRA, ['n','d']], [MODELS, ['n','d']], [TIERS, ['n']], [RESEARCH, ['n','d']], [TREE, ['n','d']],
  [CHAL, ['n','d','w']], [WEEKLY, ['n','d']], [EVENTS, ['t','d']], [AUTOS, ['n','d']], [ACH, ['n']]].flatMap(([list, fs]) => list.flatMap(o => fs.filter(f => o[f]).map(f => [o, f, o[f]])));
const STATIC = (() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); 
  while (w.nextNode()) { const n = w.currentNode, sp = n.nodeValue.match(/^\s*|\s*$/g); const t = n.nodeValue.trim(); if (t !== 'Neura' && /[a-zà-ú]{2}/i.test(t) && !n.parentNode.closest('script, [data-mascot], #list')) out.push([v => { n.nodeValue = sp[0] + v + (sp[1] || ''); }, t]); }
  document.querySelectorAll('[aria-label]').forEach(e => { if (e.id !== 'sndBtn' && e.id !== 'guide') out.push([v => e.setAttribute('aria-label', v), e.getAttribute('aria-label')]); });
  return out; })();
function applyLang(){
  document.documentElement.lang = LOC();
  TABLES.forEach(([o, f, t]) => { o[f] = tr(t); });
  STATIC.forEach(([set, t]) => set(tr(t)));
}
function setLang(l){ if (!LANGS[l]) return; LG = l; try { localStorage.setItem(LKEY, l); } catch(e) {} applyLang(); syncSnd(); dirty = true; render(true); }
applyLang();

/* ===================== LOOP ===================== */
function offline(){
  const away = (Date.now() - S.last) / 1000; if (away < 30 || !S.last) return;
  const rate = offRate(), sec = Math.min(away, offCap());
  const d0 = S.data, c0 = S.cred, e0 = S.energy, b0 = S.bank; ev = null; $('event').hidden = true;                     // evento de antes da saída não vale para o tempo fora
  const bo = S.boost, bs = Math.max(0, Math.min(sec, (bo - S.last) / 1000)); S.boost = bs > 0 ? Infinity : 0;
  if (bs > 0) tick(bs, rate); S.boost = 0; if (sec > bs) tick(sec - bs, rate); S.boost = bo;   // o Impulso só conta enquanto durou
  S.bank = Math.max(S.bank, Math.min(BANK_MAX, S.bank + (away - sec) * BANK_K)); const got = S.bank - b0;
  if (S.data - d0 + S.cred - c0 > 0)
    modal(tr('Enquanto você estava fora'), tt`Suas IAs trabalharam por ${hm(sec)} (${Math.round(rate * 100)}% da produção).` + '\n' + tt`+${fmt(S.data - d0)} dados` + '\n' + tt`+${fmt(S.cred - c0)} créditos` + (S.energy > e0 ? '\n' + tt`+${fmt(S.energy - e0)} energia` : '') +
      (away > offCap() ? '\n\n' + tt`Limite atingido: você ficou fora ${hm(away)}, mas a memória guarda só ${hm(offCap())}. Melhore a Memória offline na aba Pesquisa.` : '') + (got >= 60 ? '\n\n' + tt`+${hm(got)} de Tempo guardado para acelerar o jogo ×2.` : ''), tr('Coletar'));
}
offline();
if (S.taps > 5) $('hint').style.opacity = 0;
let lastT = Date.now(), uiT = 0;
setInterval(() => {
  const now = Date.now(), dt = Math.max(0, (now - lastT) / 1000); lastT = now;   // relógio atrasado não tira recursos
  if (dt > (document.hidden ? 150 : 60)) { S.last = now - dt * 1000; offline(); } else { tick(dt, 1); if (turboOn()) { tick(dt, 1); S.bank = Math.max(0, S.bank - dt); if (!S.bank) { S.turbo = false; toast(tr('Tempo guardado acabou')); } } if (!document.hidden) S.cnt.play += dt; }
  if (ev && now > ev.end) endEvent();
  if (!ev && now > nextEv && nModels() >= 1) startEvent();
  if (now - (setInterval.a || 0) > 1000) { setInterval.a = now; runAutos(); chalTick(); checkAch(); dailyCheck(); guideCheck(); }
  if (now - uiT > 200) { uiT = now; render(); }
}, 100);
setInterval(save, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);
function syncSnd(){ const b = $('sndBtn'); b.classList.toggle('off', !S.snd); b.setAttribute('aria-label', S.snd ? tr('Desligar sons') : tr('Ligar sons')); b.setAttribute('aria-pressed', String(!S.snd)); }
$('sndBtn').addEventListener('pointerdown', e => e.stopPropagation());
$('sndBtn').addEventListener('click', e => { e.stopPropagation(); S.snd = !S.snd; syncSnd(); if (tab === 'sim') dirty = true; });
syncSnd();
setTimeout(() => { guideCheck(); say('hello'); }, 900);
setInterval(() => { if (Date.now() > nextQuip && !document.hidden && nModels() >= 1) { nextQuip = Date.now() + 240000 + Math.random() * 180000; say(null, QUIPS[Math.floor(Math.random() * QUIPS.length)]); } }, 5000);
$('coachSkip').onclick = () => { S.tut = 99; render(); };
dailyCheck();
render(true);
if (loadMsg) modal(tr('Save recuperado'), loadMsg, tr('Entendi'));
if (S.taps > 50 && navigator.storage && navigator.storage.persist && self === top) navigator.storage.persist().catch(() => {});   // pede ao navegador para não apagar o save
}
