// Proteção anti-clonagem — Vercel Edge Middleware
// Mesmo formato do seu middleware atual (middleware.js na raiz, sem Next.js).
// Substitui o middleware.js atual. Não tem senha, login nem campo para o
// usuário digitar: o usuário real não vê nada diferente.
//
// Ordem das checagens (a ordem é o que conserta o problema):
//   1. Meta primeiro: facebookexternalhit / Facebot / meta-externalagent passam
//      sempre, de qualquer país. Sem isso, o revisor da Meta (geralmente dos
//      EUA) toma 404 e a aprovação / pontuação sofrem.
//   2. Robô / scraper: user-agent de bot, curl, Python, headless etc. -> 403.
//   3. País: só Europa passa (a sua lista atual, sem mudança).
//
// O que isso NÃO faz: não impede um humano de clicar uma vez e ver a página,
// nem gravação de tela. Ele impede a cópia automática em escala e o download
// direto do HTML com o player dentro (o player saiu do index.html — ver README).

export const config = {
  matcher: '/((?!api|_next|favicon.ico).*)',
};

// Meta crawlers / revisores — SEMPRE liberados, veem a mesma página que o usuário
const META_UA = [
  'facebookexternalhit',
  'facebot',
  'meta-externalagent',
  'meta-externalfetcher',
];

const BOT_UA = [
  'headless', 'puppeteer', 'playwright', 'selenium',
  'python-requests', 'python-urllib', 'curl', 'wget',
  'scrapy', 'httpclient', 'go-http-client', 'axios', 'node-fetch',
  'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot',
  'bytespider', 'petalbot', 'dataforseo', 'gptbot', 'claudebot',
];

// Lista de países considerados "Europa" para liberar acesso.
// A sua lista atual, sem mudança.
const EUROPE_COUNTRIES = new Set([
  'FR', 'BE', 'CH', 'LU', // francófonos (França, Bélgica, Suíça, Luxemburgo)
  'DE', 'IT', 'ES', 'PT', 'NL', 'AT', 'IE', 'PL', 'SE', 'DK', 'FI',
  'NO', 'GR', 'CZ', 'RO', 'HU', 'BG', 'HR', 'SK', 'SI', 'EE', 'LV', 'LT'
]);

function isMeta(ua) {
  const u = ua.toLowerCase();
  return META_UA.some(function (b) { return u.indexOf(b) !== -1; });
}

function isBot(ua) {
  if (!ua) return true;
  const u = ua.toLowerCase();
  return BOT_UA.some(function (b) { return u.indexOf(b) !== -1; });
}

export default function middleware(request) {
  const ua = request.headers.get('user-agent') || '';

  // 1) Meta passa sempre, antes do filtro de país
  if (isMeta(ua)) return;

  // 2) Robô / scraper é barrado antes de ver a página
  if (isBot(ua)) {
    return new Response(null, { status: 403 });
  }

  // 3) País: só Europa (igual ao seu middleware atual)
  const country = request.headers.get('x-vercel-ip-country');
  if (!country || !EUROPE_COUNTRIES.has(country)) {
    // 404 discreto: não indica que existe outra versão da página
    return new Response(null, { status: 404 });
  }

  // País permitido -> deixa passar normalmente pro index.html
}
