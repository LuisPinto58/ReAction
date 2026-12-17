// Storylets da ReAction (GDD, secções 9.2 e 10.3 — narrativa da Lara; textos e layout do Figma).
// Cada storylet é um objeto que diz QUEM o vê, QUANDO aparece e O QUE faz cada escolha.
// A Re apresenta a situação e o utilizador escolhe entre duas opções.
//
// Campos:
//   audience   'collaborator' | 'manager' | 'all'
//   frequency  regra de repetição (ver src/stores/storylets.js)
//   medallion  'warning' (! laranja) | 'star' (estrela lima) | 'spots' (ex.: "5/20")
//   layout     'dialog' (pop-up centrado) | 'banner' (cartão largo, S05)
//   eyebrow, title, message, details  — textos; podem ser funções que recebem o contexto (ctx)
//   choices    [{ id, label, primary, action }]
//
// Ações das escolhas (action):
//   { type: 'navigate', to: 'nome-da-rota', query? }  — se a rota ainda não existir, só fecha o pop-up
//     (Add a bin = perfil com ?zoneId=, igual ao botão do Mapa de Calor)
//   { type: 'broadcast', storylet: 'S04_broadcast' }  — a Re leva a mensagem a todos os colaboradores
//   { type: 'handler', name: 'joinMission' }           — chama uma função registada por outra feature
//   { type: 'close' }

export const STORYLETS = {
  // ---------- S01 · Zona crítica (dispara no Mapa de Calor — Luís) ----------
  S01: {
    id: 'S01',
    name: 'Zone critical',
    audience: 'collaborator',
    trigger: 'Taxa de triagem de uma zona abaixo de 40% (zona a vermelho no Mapa de Calor)',
    frequency: 'oncePerDayPerZone',
    medallion: 'warning',
    eyebrow: 'ZONE ALERT',
    title: (ctx) => `Zone ${ctx.zoneId} needs help`,
    message: (ctx) =>
      `Only ${ctx.sortingRate}% of the waste in Zone ${ctx.zoneId} was sorted this month. Can you give it a hand?`,
    details: (ctx) => ({
      label: `ZONE ${ctx.zoneId} · ${String(ctx.zoneName).toUpperCase()}`,
      title: `Sorting rate ${ctx.sortingRate}% · red on the heat map`,
    }),
    choices: [
      {
        id: 'S01_A',
        label: (ctx) => `Log a bin in Zone ${ctx.zoneId}`,
        primary: true,
        action: { type: 'navigate', to: 'profile', query: (ctx) => ({ zoneId: ctx.zoneId }) },
      },
      { id: 'S01_B', label: 'See this week’s missions', action: { type: 'navigate', to: 'missions' } },
    ],
  },

  // ---------- S02 · Missão a precisar de equipa (dispara nas Missões) ----------
  S02: {
    id: 'S02',
    name: 'Mission needs a team',
    audience: 'collaborator',
    trigger: 'Missão do top 3 começa dentro de 24 h e tem menos de metade das vagas preenchidas',
    frequency: 'oncePerMission',
    medallion: 'spots',
    medallionText: (ctx) => `${ctx.filled}/${ctx.max}`,
    eyebrow: 'MISSION ALERT',
    title: 'This mission needs a team',
    message: (ctx) =>
      `${ctx.missionTitle} starts ${ctx.startsLabel} and only ${ctx.filled} of ${ctx.max} spots are taken. Want to join?`,
    details: (ctx) => ({
      label: String(ctx.whenLabel).toUpperCase(),
      title: `${ctx.missionTitle} · ${ctx.filled}/${ctx.max} spots`,
    }),
    choices: [
      { id: 'S02_A', label: 'Sign me up', primary: true, action: { type: 'handler', name: 'joinMission' } },
      { id: 'S02_B', label: 'See other missions', action: { type: 'navigate', to: 'missions' } },
    ],
  },

  // ---------- S03 · Mission Enthusiast (dispara ao concluir a 3.ª missão) ----------
  S03: {
    id: 'S03',
    name: 'Mission Enthusiast',
    audience: 'collaborator',
    trigger: 'O colaborador conclui 3 missões',
    frequency: 'oncePerUser',
    medallion: 'star',
    eyebrow: 'NEW BADGE',
    title: 'Mission Enthusiast!',
    message: '3 missions completed! You can now propose your own missions to the hub.',
    details: { label: 'UNLOCKED', title: 'Propose 1 mission per week' },
    choices: [
      { id: 'S03_A', label: 'Propose a mission', primary: true, action: { type: 'navigate', to: 'missions' } },
      { id: 'S03_B', label: 'Later', action: { type: 'close' } },
    ],
  },

  // ---------- S04 · Meta de desvio atingida (gestor) ----------
  S04: {
    id: 'S04',
    name: 'Milestone unlocked',
    audience: 'manager',
    trigger: 'Taxa de desvio do mês ≥ meta mensal definida pelo gestor',
    frequency: 'oncePerMonth',
    medallion: 'star',
    eyebrow: 'HUB ACHIEVEMENT',
    title: 'Milestone unlocked!',
    message: 'The hub reached this month’s diversion goal! Do you want to share it with everyone?',
    details: { title: 'Landfill Guardians', text: 'Your hub reached its monthly diversion goal.' },
    choices: [
      {
        id: 'S04_A',
        label: 'Share with the whole hub',
        primary: true,
        action: { type: 'broadcast', storylet: 'S04_broadcast' },
      },
      { id: 'S04_B', label: 'Don’t share', action: { type: 'close' } },
    ],
  },

  // Mensagem que os colaboradores veem quando o gestor escolhe partilhar (S04 · Opção 1)
  S04_broadcast: {
    id: 'S04_broadcast',
    name: 'Celebration shared',
    audience: 'collaborator',
    frequency: 'oncePerBroadcast',
    medallion: 'star',
    eyebrow: 'HUB CELEBRATION',
    title: 'We did it!',
    message: (ctx) =>
      `We reached this month’s goal: ${ctx.diversionRate}% of our waste was kept out of the landfill. Amazing teamwork!`,
    details: { title: 'Landfill Guardians', text: 'Badge earned by the whole hub this month.' },
    choices: [{ id: 'S04_broadcast_A', label: 'Celebrate!', primary: true, action: { type: 'close' } }],
  },

  // ---------- S05 · Boas-vindas (primeiro acesso de um colaborador) ----------
  S05: {
    id: 'S05',
    name: 'Welcome to the hub',
    audience: 'collaborator',
    trigger: 'Primeiro acesso de um colaborador que ainda não concluiu nenhuma missão',
    frequency: 'oncePerUser',
    layout: 'banner',
    title: 'Welcome to the hub',
    message: 'Hi, I’m Re, your hub mascot! I’ll show up when there’s a choice to make or something to celebrate.',
    details: {
      label: 'WELCOME MISSION',
      title: 'Log your first bin',
      text: 'About 2 min · no schedule · earns the First Step badge',
    },
    choices: [
      // TODO (Lara · Add a bin): ao registar o 1.º contentor, atribuir o badge "First Step"
      { id: 'S05_A', label: 'Log a bin', primary: true, action: { type: 'navigate', to: 'profile' } },
      { id: 'S05_B', label: 'See this week’s missions', action: { type: 'navigate', to: 'missions' } },
    ],
  },

  // ---------- S06 · Risco de coima (gestor) ----------
  S06: {
    id: 'S06',
    name: 'Fine risk',
    audience: 'manager',
    trigger: 'Ocupação do aterro chega aos 75% da capacidade mensal',
    frequency: 'oncePerMonth',
    medallion: 'warning',
    eyebrow: 'LANDFILL WARNING',
    title: 'Risk of a fine',
    message: 'The landfill is filling up fast this month. How do you want to respond?',
    details: (ctx) => ({
      title: `Landfill occupancy at ${ctx.occupancy}%`,
      text: `${ctx.landfillKgLabel} kg of ${ctx.capacityLabel} kg this month. Above 75%, the hub risks a fine for overfilling the landfill. Encourage sorting to keep unsorted waste out of it.`,
    }),
    choices: [
      {
        id: 'S06_A',
        label: 'Ask the whole hub for help',
        primary: true,
        action: { type: 'broadcast', storylet: 'S06_broadcast' },
      },
      { id: 'S06_B', label: 'See the red zones on the heat map', action: { type: 'navigate', to: 'heat-map' } },
    ],
  },

  // Aviso que os colaboradores recebem quando o gestor pede ajuda (S06 · Opção 1)
  S06_broadcast: {
    id: 'S06_broadcast',
    name: 'Help request',
    audience: 'collaborator',
    frequency: 'oncePerBroadcast',
    medallion: 'warning',
    eyebrow: 'HUB NEEDS YOU',
    title: 'The landfill is almost full',
    message: (ctx) =>
      `We’re at ${ctx.occupancy}% of this month’s landfill capacity. Every bin you sort helps keep us below the limit.`,
    details: {
      // TODO (Luís · Mapa de Calor): indicar a zona com menor taxa de triagem
      title: 'Every sorted bin counts',
      text: 'Log the waste you sort in this month’s Sorting mission, starting with the red zones on the heat map.',
    },
    choices: [
      { id: 'S06_broadcast_A', label: 'Log a sorted bin', primary: true, action: { type: 'navigate', to: 'profile' } },
      { id: 'S06_broadcast_B', label: 'See the heat map', action: { type: 'navigate', to: 'heat-map' } },
    ],
  },

  // ---------- S07 · Novo mês no hub (gestor) — sem frame no Figma, segue o estilo dos outros ----------
  // O texto não promete o reset dos dados: os getters do hub ainda não filtram pelo mês (Guia, módulo 11).
  S07: {
    id: 'S07',
    name: 'New month in the hub',
    audience: 'manager',
    trigger: 'Primeiro acesso do gestor a partir do dia 1 de cada mês',
    frequency: 'oncePerMonth',
    medallion: 'star',
    eyebrow: 'NEW MONTH',
    title: (ctx) => `Welcome to ${ctx.monthName}`,
    message: 'A new month has started! Do you want to review the hub settings?',
    details: {
      title: 'Your settings carry over',
      text: 'Your budget, landfill capacity, diversion goal and ranking reward stay the same unless you change them.',
    },
    choices: [
      { id: 'S07_A', label: 'Review settings', primary: true, action: { type: 'navigate', to: 'hub-setup' } },
      { id: 'S07_B', label: 'Keep last month’s settings', action: { type: 'close' } },
    ],
  },
}

/** Resolve um texto que pode ser uma string ou uma função do contexto */
export function resolveText(value, ctx = {}) {
  return typeof value === 'function' ? value(ctx) : value
}
