import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySharedComponents } from './site-components.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, '_site');
const siteConfig = JSON.parse(fs.readFileSync(path.join(root, 'data/site.json'), 'utf8'));
const publicBase = new URL(siteConfig.publicUrl || 'https://kawasemitweet.github.io/').href;
const contentRoot = path.join(root, 'content');
function loadContentRecords(records) {
  return records.map(({ contentFile, ...record }) => {
    if (typeof contentFile !== 'string' || !contentFile) throw new Error(`Missing contentFile for ${record.title || record.filename || 'content record'}`);
    const filePath = path.resolve(contentRoot, contentFile);
    const relativePath = path.relative(contentRoot, filePath);
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) throw new Error(`Invalid contentFile path: ${contentFile}`);
    return { ...record, contentHtml: fs.readFileSync(filePath, 'utf8') };
  });
}
const posts = loadContentRecords(JSON.parse(fs.readFileSync(path.join(root, 'data/posts.json'), 'utf8')));
const pages = loadContentRecords(JSON.parse(fs.readFileSync(path.join(root, 'data/pages.json'), 'utf8')));

fs.rmSync(site, { recursive: true, force: true });
for (const folder of ['archive', 'pages']) fs.mkdirSync(path.join(site, folder), { recursive: true });
fs.cpSync(path.join(root, 'assets'), path.join(site, 'assets'), { recursive: true });

function escapeHtml(value = '') {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function embedJson(value) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function youtubeVideoId(html) {
  const match = String(html || '').match(/(?:youtube\.com\/(?:watch\?[^\s"'<>]*\bv=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i);
  return match?.[1] || '';
}

const articleSequenceByDate = new Map();
const publicPosts = posts.map((post) => {
  const date = String(post.date).slice(0, 10).replaceAll('-', '');
  const sequence = (articleSequenceByDate.get(date) || 0) + 1;
  articleSequenceByDate.set(date, sequence);
  const filename = `${date}_${String(sequence).padStart(2, '0')}.html`;
  const thumbnail = [...String(post.contentHtml || '').matchAll(/<img\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/gi)]
    .map((match) => match[2])
    .find((src) => src.startsWith('../assets/') && fs.existsSync(path.resolve(root, src.slice(3)))) || '';
  if (!thumbnail) {
    const videoId = youtubeVideoId(post.contentHtml);
    if (videoId) return { ...post, filename, canonicalUrl: new URL(`archive/${filename}`, publicBase).href, thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` };
  }
  return { ...post, filename, canonicalUrl: new URL(`archive/${filename}`, publicBase).href, thumbnail };
});

const archiveTemplate = fs.readFileSync(path.join(root, 'templates/archive/index.html'), 'utf8');
const rows = publicPosts.map((post, index) => {
  const date = String(post.date).slice(0, 10);
  const year = date.slice(0, 4);
  const shownDate = `${date.replaceAll('-', '.')} ${String(post.date).slice(11, 16)}`;
  const postHref = encodeURIComponent(post.filename);
  const image = post.thumbnail ? `<div class="blog-item__img u-acnt-bdr-clr"><a class="blog-item__img-inner blog-item__img-inner--action" href="${postHref}"><img src="${escapeHtml(post.thumbnail)}" alt="" loading="lazy" decoding="async"></a></div>` : '';
  return `<li data-year="${escapeHtml(year)}"><article class="blog-item--index${index} blog-list__item blog-item u-bdr-clr"><div class="blog-item__inner">${image}<div class="blog-item__main blog-item--img-show"><div class="blog-item__body"><a class="blog-item__body-inner u-txt-clr" href="${postHref}"><time class="blog-item__date u-txt-clr u-txt-clr--lv2 u-font" datetime="${escapeHtml(post.date)}">${escapeHtml(shownDate)}</time><div><p class="blog-item__text">${escapeHtml(post.title)}</p></div></a></div></div></div></article></li>`;
}).join('\n');
const archiveHtml = archiveTemplate.replace(/(<ol id="post-list"[^>]*>)[\s\S]*?(<\/ol>)/, `$1\n${rows}\n$2`);
fs.writeFileSync(path.join(site, 'archive/index.html'), applySharedComponents(archiveHtml, '../'), 'utf8');

const postTemplate = fs.readFileSync(path.join(root, 'templates/archive/post.html'), 'utf8');
const pagerItem = (post, direction) => {
  if (!post) return '';
  const date = String(post.date).replace(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})[T\s]+(\d{1,2}:\d{2}).*$/, (_, y, m, d, time) => `${y}.${m.padStart(2, '0')}.${d.padStart(2, '0')} ${time}`);
  const icon = direction === 'next' ? 'r4' : 'l4';
  const background = post.thumbnail ? ` style="background-image:url('${escapeHtml(post.thumbnail)}')"` : '';
  return `<li class="pager__item pager__item--${direction} pager__item--bg"><a class="pager__item-inner"${background} href="${encodeURIComponent(post.filename)}"><time class="pager__date" datetime="${escapeHtml(post.date)}">${escapeHtml(date)}</time><div><span class="pager__description">${escapeHtml(post.title)}</span></div><span aria-hidden="true" class="pager__icon icon icon--disclosure-${icon}"></span></a></li>`;
};
const stripHtml = (html) => String(html || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, ' ').trim();
const descriptionFor = (html, fallback) => {
  const text = stripHtml(html) || fallback;
  return text.length > 155 ? `${text.slice(0, 152).trimEnd()}…` : text;
};
const plainTextHtml = (html, fallbackAlt = '活動の写真') => {
  const allowedTags = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'span', 'pre', 'code']);
  const voidTags = new Set(['br', 'img', 'hr']);
  const safeUrl = (value) => /^(https?:|mailto:|\/|\.|#)/i.test(value) && !/^\/\//.test(value);
  const source = String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|object|iframe|form)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  let output = '';
  let cursor = 0;
  for (const match of source.matchAll(/<\/?[a-z][^>]*>/gi)) {
    output += escapeHtml(source.slice(cursor, match.index));
    cursor = match.index + match[0].length;
    const tagMatch = match[0].match(/^<(\/)?([a-z][\w-]*)\b([^>]*)>$/i);
    if (!tagMatch) continue;
    const [, closing, rawName, rawAttributes] = tagMatch;
    const tag = rawName.toLowerCase();
    if (!allowedTags.has(tag)) continue;
    if (closing) {
      if (!voidTags.has(tag)) output += `</${tag}>`;
      continue;
    }
    const attributes = [];
    for (const attr of rawAttributes.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      const name = attr[1].toLowerCase();
      const value = attr[2] ?? attr[3] ?? attr[4] ?? '';
      if (name === 'href' && tag === 'a' && safeUrl(value)) attributes.push(`href="${escapeHtml(value)}"`);
      if (name === 'src' && tag === 'img' && safeUrl(value)) attributes.push(`src="${escapeHtml(value)}"`);
      if (name === 'alt' && tag === 'img') attributes.push(`alt="${escapeHtml(value || fallbackAlt)}"`);
      if (['width', 'height', 'colspan', 'rowspan'].includes(name) && /^\d{1,4}$/.test(value)) attributes.push(`${name}="${value}"`);
      if (name === 'class') {
        const classes = value.split(/\s+/).filter((item) => /^(wp-block-(?:columns|column|heading|image|embed|buttons|button)|has-text-align-(?:left|center|right|justify)|aligncenter|alignleft|alignright)$/.test(item));
        if (classes.length) attributes.push(`class="${escapeHtml(classes.join(' '))}"`);
      }
      if (name === 'style') {
        const declarations = value.split(';').map((rule) => rule.trim()).filter((rule) => /^(?:text-align:\s*(?:left|center|right|justify)|text-decoration:\s*(?:underline|line-through)|width:\s*\d+(?:\.\d+)?(?:px|%|em|rem))$/i.test(rule));
        if (declarations.length) attributes.push(`style="${escapeHtml(declarations.join('; '))}"`);
      }
    }
    if (tag === 'img' && !attributes.some((attribute) => attribute.startsWith('alt='))) {
      attributes.push(`alt="${escapeHtml(fallbackAlt)}"`);
    }
    output += `<${tag}${attributes.length ? ` ${attributes.join(' ')}` : ''}${voidTags.has(tag) ? '>' : '>'}`;
  }
  output += escapeHtml(source.slice(cursor));
  return output;
};
const injectSeo = (html, { title, description, canonical, image, type = 'website', noindex = false }) => {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const absoluteImage = image ? new URL(image.replace(/^\.\.\//, ''), publicBase).href : '';
  const tags = [
    `<meta name="description" content="${safeDescription}">`,
    ...(noindex ? ['<meta name="robots" content="noindex,follow">'] : []),
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:site_name" content="${escapeHtml(siteConfig.name)}">`,
    `<meta property="og:title" content="${safeTitle}">`,
    `<meta property="og:description" content="${safeDescription}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    ...(absoluteImage ? [`<meta property="og:image" content="${escapeHtml(absoluteImage)}">`] : []),
    `<meta name="twitter:card" content="${absoluteImage ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${safeTitle}">`,
    `<meta name="twitter:description" content="${safeDescription}">`,
    ...(absoluteImage ? [`<meta name="twitter:image" content="${escapeHtml(absoluteImage)}">`] : []),
  ].join('\n  ');
  const prepared = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  const withDescription = prepared.replace(/\s*<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/i, '');
  return withDescription.replace(/<\/head>/i, `  ${tags}\n</head>`);
};
for (const [index, post] of publicPosts.entries()) {
  const pager = [pagerItem(publicPosts[index - 1], 'prev'), pagerItem(publicPosts[index + 1], 'next')].join('');
  const postDate = String(post.date);
  const shownDate = `${postDate.slice(0, 10).replaceAll('-', '.')} ${postDate.slice(11, 16)}`;
  let html = postTemplate
    .replace('{{POST_PAGER}}', () => pager)
    .replace('{{POST_TITLE}}', () => escapeHtml(post.title))
    .replace('{{POST_DATE}}', () => escapeHtml(shownDate))
    .replace('{{POST_DATE_ISO}}', () => escapeHtml(postDate))
    .replace('{{POST_CONTENT}}', () => plainTextHtml(post.contentHtml, `${post.title}の活動写真`))
    .replace('<script id="post-data" type="application/json">null</script>', () => `<script id="post-data" type="application/json">${embedJson(post)}</script>`);
  html = applySharedComponents(html, '../');
  html = injectSeo(html, { title: `${post.title} | ${siteConfig.name}`, description: descriptionFor(post.contentHtml, post.title), canonical: post.canonicalUrl, image: post.thumbnail, type: 'article' });
  const filename = post.filename;
  fs.writeFileSync(path.join(site, 'archive', filename), html, 'utf8');
}

const publicPages = pages;
const pageDescriptions = {
  'goods-shop.html': 'カワセミツイートのイメージキャラクター「カワセミン」のグッズ販売ページです。SUZURIのショップをご案内します。',
  'forms.html': 'カワセミツイートの見学申込書、入会申込書、退会届、休会届をダウンロードできます。',
  'links.html': 'カワセミツイートの登録先や関連団体、活動紹介、SNS・外部サイトへのリンクを掲載しています。',
  'organizer.html': '町田市近隣で活動する口笛ボランティアサークル、カワセミツイートの運営者とメンバーをご紹介します。',
  'request.html': '町田市近隣の施設・地域イベントでの口笛演奏ボランティア依頼と、サークルメンバー募集についてご案内します。',
  'schedule.html': 'カワセミツイートのイベント予定と、町田市民フォーラムなどで行う口笛練習会についてご案内します。',
  'activities.html': 'カワセミツイートが行う口笛演奏やボランティア活動の例を画像でご紹介します。',
  'profile.html': 'カワセミツイートの沿革、活動地域、活動内容、依頼方法など、口笛ボランティアサークルの詳細をご案内します。',
};

const pageTemplate = fs.readFileSync(path.join(root, 'templates/pages/page.html'), 'utf8');
for (const page of publicPages) {
  let html = pageTemplate
    .replace('{{PAGE_TITLE}}', () => escapeHtml(page.title))
    .replace('{{PAGE_CONTENT}}', () => plainTextHtml(page.contentHtml, `${page.title}の画像`))
    .replace('<script id="page-data" type="application/json">null</script>', () => `<script id="page-data" type="application/json">${embedJson(page)}</script>`);
  const filename = page.filename;
  html = applySharedComponents(html, '../');
  if (page.filename === 'links.html') {
    html = html.replace(/<body\b([^>]*?)class="([^"]*)"/, (_, prefix, classes) => `<body${prefix}class="${classes} kw-page-links"`);
  }
  const pagePath = new URL(`pages/${filename}`, publicBase).href;
  html = injectSeo(html, { title: `${page.title} | ${siteConfig.name}`, description: pageDescriptions[page.filename] || descriptionFor(page.contentHtml, page.title), canonical: pagePath, noindex: page.noindex });
  fs.writeFileSync(path.join(site, 'pages', filename), html, 'utf8');
}

const homePath = publicBase;
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteConfig.name,
  url: publicBase,
  description: siteConfig.description,
  sameAs: [
    'https://twitter.com/kawasemitweet',
    'https://www.instagram.com/kawasemitweet/',
    'https://www.facebook.com/kawasemitweet',
  ],
};
const homeTemplate = fs.readFileSync(path.join(root, 'templates/home.html'), 'utf8')
  .replace('{{ORGANIZATION_SCHEMA}}', () => `<script type="application/ld+json">${embedJson(organizationSchema)}</script>`);
const homeHtml = injectSeo(applySharedComponents(homeTemplate, '', siteConfig.name), {
  title: siteConfig.name, description: siteConfig.description, canonical: homePath,
});
fs.writeFileSync(path.join(site, 'index.html'), homeHtml, 'utf8');
const finalArchiveHtml = injectSeo(applySharedComponents(archiveHtml, '../'), {
  title: `活動記録（～2026/10） | ${siteConfig.name}`, description: `${siteConfig.name}の活動記録（～2026年10月）をご覧いただけます。`, canonical: new URL('archive/', publicBase).href,
});
fs.writeFileSync(path.join(site, 'archive/index.html'), finalArchiveHtml, 'utf8');
const sitemapUrls = [homePath, new URL('archive/', publicBase).href, ...publicPages.filter((page) => !page.noindex).map((page) => new URL(`pages/${page.filename}`, publicBase).href), ...publicPosts.map((post) => post.canonicalUrl)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(site, 'sitemap.xml'), sitemap, 'utf8');
fs.writeFileSync(path.join(site, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', publicBase).href}\n`, 'utf8');

console.log(`Built Pages-ready HTML for ${publicPosts.length} posts and ${publicPages.length} pages.`);
