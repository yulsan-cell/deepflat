// Cloudflare Pages Functions middleware (2026-11-25). The old address deepflat.pages.dev answers with a 301 to the
// main address https://deepflat.kr, keeping the path and the query string, so visitors, links and search engines
// all land on one address (owner 2026-11-25: "올려줘" for the new address and the old address's redirect).
// Why here: the account-level Bulk Redirect for pages.dev (list pagesdev_to_deepflat_kr, rule "pages.dev to
// deepflat.kr") was set up as Cloudflare's guide says but never took effect (still 200 after 45 minutes).
// Only the exact host deepflat.pages.dev is redirected: https://deepflat.kr itself and preview deployments
// (<hash>.deepflat.pages.dev) pass through to the static files. Copied to the repository's functions/ folder by
// drafts/tools/sync-deepflat-site.mjs. site-root/_routes.json keeps images and icons out of this Function.
// Also (2026-11-25 SEO/GEO/AEO review wf_31cb2c66-10a): the old comparison address /mixed (mixed.html, 2026-10-30)
// answers with one real 301 to the main page, and preview deployments carry X-Robots-Tag: noindex.
// 2026-11-30 (owner: "짧은 주소 만들어줘", then "플랫폼별 프로필 링크에 게시할 대표 하나씩만"): one short address per
// video platform, for its profile link, each a 302 (temporary, so the tags can change later without touching the
// profile) to the home page with its UTM tags, as listed in OneDrive Desktop/DEEPFLAT/UTM_링크.txt. A #anchor after
// a short address is carried over by the browser
// utm_source is the platform; utm_campaign says whose channel it is: brand_page = DEEPFLAT's own channels,
// ijibeun_igeo = the store-promotion channel 이집은 이거
const UTM = (source, campaign = 'brand_page') =>
  `https://deepflat.kr/?utm_source=${source}&utm_medium=social&utm_campaign=${campaign}&utm_content=profile`;
// later the same day (owner: "블로그 전용 주소도 구분하자"; then "홍보 채널도 유튜브,인스타그램,틱톡,블로그 나눠져있는데"):
// the Naver blog gets its own, and 이집은 이거 one per platform under /ij/, so each is counted apart
const SHORT = {
  '/yt': UTM('youtube'),
  '/ig': UTM('instagram'),
  '/tt': UTM('tiktok'),
  '/blog': UTM('naver_blog'),
  // 당근 비즈프로필 (owner: "당근마켓도 추가해주는데 이건 딥플랫 채널만 운영할거야"): DEEPFLAT only
  '/dg': UTM('daangn'),
  '/ij/yt': UTM('youtube', 'ijibeun_igeo'),
  '/ij/ig': UTM('instagram', 'ijibeun_igeo'),
  '/ij/tt': UTM('tiktok', 'ijibeun_igeo'),
  '/ij/blog': UTM('naver_blog', 'ijibeun_igeo'),
};
const go = (to) => new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'deepflat.pages.dev') {
    url.protocol = 'https:';
    url.hostname = 'deepflat.kr';
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }
  if (url.pathname === '/mixed' || url.pathname === '/mixed.html') return Response.redirect('https://deepflat.kr/', 301);
  const path = url.pathname.toLowerCase().replace(/\/+$/, '');
  if (SHORT[path]) return go(SHORT[path]);
  const res = await context.next();
  if (url.hostname.endsWith('.deepflat.pages.dev')) {
    const out = new Response(res.body, res);
    out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  }
  return res;
}
