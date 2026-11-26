// Generates the animated profile header (assets/header-{dark,light}.svg).
// Usage: node scripts/build-header.mjs
import { writeFileSync } from 'node:fs'

const W = 1200
const H = 300
const CHAR = 14.4 // monospace advance at 24px (textLength keeps it exact)
const SLOT = 4 // seconds each typed line stays on screen

const lines = {
  pt: [
    'Desenvolvedor Front-end',
    'Angular · React · TypeScript',
    'Referência técnica no setor financeiro',
    '6+ anos criando interfaces rápidas e acessíveis',
  ],
  en: [
    'Front-end Developer',
    'Angular · React · TypeScript',
    'Technical lead in the financial sector',
    '6+ years building fast, accessible interfaces',
  ],
}

// Same paper and ink as portfolio.brunoisaac.dev (src/styles/tokens.css).
const themes = {
  dark: {
    bg: '#141311',
    border: '#2f2c28',
    text: '#ecebe6',
    muted: '#aaa398',
    subtle: '#8f897e',
    angular: '#ff6b8a',
    react: '#5fd3f3',
    positive: '#4cc38a',
  },
  light: {
    bg: '#f6f5f1',
    border: '#dedad0',
    text: '#17181c',
    muted: '#55565e',
    subtle: '#63646b',
    angular: '#c3002f',
    react: '#0a6f8f',
    positive: '#16a34a',
  },
}

// A few of the live demos, as listed in the portfolio hero.
const demos = [
  ['angular', '/angular-nx-enterprise/'],
  ['angular', '/angular-microfrontends/'],
  ['react', '/next-ecommerce-store/'],
  ['angular', '/angular-kanban-board/'],
  ['react', '/react-realtime-chat/'],
]

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function typing(texts, c) {
  const total = SLOT * texts.length
  const nodes = []
  texts.forEach((text, i) => {
    const width = Math.round(text.length * CHAR)
    const s = i * SLOT
    // Points in seconds: hidden, typed, hold, erased, hidden until the cycle ends.
    const points = [
      [0, 0],
      [s, 0],
      [s + 1.6, width],
      [s + 3.2, width],
      [s + 3.8, 0],
      [total, 0],
    ].filter(([t], idx, all) => idx === 0 || t > all[idx - 1][0])
    const keyTimes = points.map(([t]) => (t / total).toFixed(4)).join(';')
    const widths = points.map(([, w]) => w).join(';')
    const shifts = points.map(([, w]) => `${w} 0`).join(';')
    const on = (s / total).toFixed(4)
    const off = ((s + 3.8) / total).toFixed(4)
    const visible = s === 0 ? { values: '1;0', keyTimes: `0;${off}` } : { values: '0;1;0', keyTimes: `0;${on};${off}` }
    nodes.push(`
      <clipPath id="clip${i}"><rect x="0" y="-30" width="0" height="40">
        <animate attributeName="width" values="${widths}" keyTimes="${keyTimes}" dur="${total}s" repeatCount="indefinite"/>
      </rect></clipPath>
      <text clip-path="url(#clip${i})" class="mono" textLength="${width}" lengthAdjust="spacingAndGlyphs">${escape(text)}</text>
      <g opacity="0">
        <animate attributeName="opacity" values="${visible.values}" keyTimes="${visible.keyTimes}" calcMode="discrete" dur="${total}s" repeatCount="indefinite"/>
        <animateTransform attributeName="transform" type="translate" values="${shifts}" keyTimes="${keyTimes}" dur="${total}s" repeatCount="indefinite"/>
        <rect x="4" y="-22" width="2" height="28" fill="${c.text}">
          <animate attributeName="opacity" values="1;0;1" keyTimes="0;0.5;1" calcMode="discrete" dur="1s" repeatCount="indefinite"/>
        </rect>
      </g>`)
  })
  return nodes.join('')
}

function index(c, lang) {
  const label = lang === 'pt' ? 'Demos ao vivo' : 'Live demos'
  const rows = demos
    .map(
      ([kind, path], i) => `
    <g transform="translate(0 ${56 + i * 32})">
      <circle cx="4" cy="-5" r="4" fill="${c[kind]}"/>
      <text x="20" y="0" class="mono-sm">${path}</text>
    </g>`,
    )
    .join('')
  return `<g transform="translate(796 64)">
    <text x="0" y="0" class="label">${label}</text>
    <text x="340" y="0" text-anchor="end" class="label">portfolio.brunoisaac.dev</text>
    <line x1="0" y1="16" x2="340" y2="16" stroke="${c.border}"/>${rows}
  </g>`
}

function svg(theme, lang) {
  const c = themes[theme]
  const title = lang === 'pt' ? 'Bruno Vinicius Isaac Costa, desenvolvedor front-end' : 'Bruno Vinicius Isaac Costa, front-end developer'
  const open = lang === 'pt' ? 'Aberto a novas oportunidades' : 'Open to new opportunities'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="title">
  <title id="title">${title}</title>
  <style>
    .sans { font-family: 'Instrument Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, Ubuntu, 'Helvetica Neue', Arial, sans-serif; }
    .mono { font-family: 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, 'Courier New', monospace; font-size: 24px; fill: ${c.text}; }
    .mono-sm { font-family: 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, monospace; font-size: 16px; fill: ${c.muted}; }
    .label { font-family: 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, monospace; font-size: 13px; fill: ${c.subtle}; }
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="${c.bg}" stroke="${c.border}"/>

  <g transform="translate(64 72)">
    <circle cx="4" cy="-5" r="4" fill="${c.positive}"/>
    <text x="18" y="0" class="sans" font-size="15" fill="${c.muted}">${open}</text>
  </g>
  <text x="64" y="156" class="sans" font-size="48" font-weight="500" fill="${c.text}" letter-spacing="-1.4">Bruno Vinicius Isaac Costa</text>
  <g transform="translate(64 228)">
    <text x="0" y="0" class="mono" style="fill:${c.subtle}">&gt;</text>
    <g transform="translate(26 0)">${typing(lines[lang], c)}
    </g>
  </g>

  ${index(c, lang)}
</svg>
`
}

for (const theme of Object.keys(themes)) {
  for (const lang of Object.keys(lines)) {
    const file = `assets/header-${lang}-${theme}.svg`
    writeFileSync(file, svg(theme, lang))
    console.log('wrote', file)
  }
}
