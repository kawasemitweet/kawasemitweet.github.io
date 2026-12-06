const menuItems = [
  ['HOME', '{{ROOT}}index.html'],
  ['ブログ', 'https://ameblo.jp/kawasemitweet/'],
  ['詳細', '{{ROOT}}pages/profile.html'],
  ['依頼', '{{ROOT}}pages/request.html'],
  ['予定', '{{ROOT}}pages/schedule.html'],
  ['ﾘﾝｸ', '{{ROOT}}pages/links.html'],
  ['活動(例)', '{{ROOT}}pages/activities.html'],
  ['運営者情報', '{{ROOT}}pages/organizer.html'],
  ['お問合せ', 'https://ws.formzu.net/dist/S811818673/'],
  ['各種様式', '{{ROOT}}pages/forms.html'],
  ['グッズショップ', '{{ROOT}}pages/goods-shop.html'],
];

export function commonNavigation(rootPrefix) {
  const items = menuItems.map(([label, href]) => {
    const target = href.replaceAll('{{ROOT}}', rootPrefix);
    const external = target.startsWith('https://')
      ? ' target="_blank" rel="noopener noreferrer"'
      : '';
    return `<li class="common-header-nav__item js-nav-item"><a class="u-nav-clr" href="${target}"${external}>${label}</a></li>`;
  }).join('\n');
  return `<ul class="common-header__nav common-header-nav">\n${items}\n</ul>`;
}

export function applySharedComponents(html, rootPrefix, siteName = 'カワセミツイート') {
  const nav = commonNavigation(rootPrefix);
  const footer = `<footer role="contentinfo" class="page__footer footer"><div class="footer__inner u-bdr-clr"><div class="footer__item u-bdr-clr"><p class="footer__copyright u-font"><small class="u-txt-clr u-txt-clr--lv2 u-font">Copyright © 2026 ${siteName}.</small></p></div></div></footer>`;
  return html
    .replace('{{COMMON_NAV}}', nav)
    .replace('{{COMMON_FOOTER}}', footer)
    .replace(/<ul class="common-header__nav common-header-nav">[\s\S]*?<\/ul>/, nav)
    .replace(/<footer role="contentinfo"[\s\S]*?<\/footer>/, footer)
    .replace(/<link rel="stylesheet" href="([^"]*)assets\/(?:styles\/)?site\.css">/, (_, prefix) => [
      `<link rel="stylesheet" href="${prefix}assets/styles/vendor/legacy-user.min.css">`,
      `<link rel="stylesheet" href="${prefix}assets/styles/vendor/legacy-layout.min.css">`,
      `<link rel="stylesheet" href="${prefix}assets/styles/site.css">`,
    ].join('\n  '));
}
