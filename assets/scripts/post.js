const status = document.querySelector('#post-status');
const article = document.querySelector('#post');
const allowedTags = new Set(['P','BR','STRONG','B','EM','I','U','S','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','A','IMG','FIGURE','FIGCAPTION','HR','TABLE','THEAD','TBODY','TR','TH','TD','DIV','SPAN','PRE','CODE','IFRAME']);

function safeUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return ['https:', 'http:', 'file:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function youtubeVideoId(value) {
  try {
    const url = new URL(value, window.location.href);
    if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com', 'youtu.be'].includes(url.hostname)) return null;
    const id = url.hostname === 'youtu.be' ? url.pathname.split('/').filter(Boolean)[0] : url.searchParams.get('v') || url.pathname.match(/\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}

function safeContent(source) {
  const parsed = new DOMParser().parseFromString(source, 'text/html');
  const clean = document.createDocumentFragment();
  function copyChildren(sourceNode, targetNode) {
    for (const node of sourceNode.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        targetNode.append(document.createTextNode(node.nodeValue));
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (!allowedTags.has(node.tagName)) {
        if (!['SCRIPT','STYLE','OBJECT','EMBED','FORM','INPUT','BUTTON'].includes(node.tagName)) copyChildren(node, targetNode);
        continue;
      }
      if (node.tagName === 'FIGURE' && /(?:wp-block-embed-youtube|is-provider-youtube)/.test(node.className || '')) {
        const source = node.querySelector('iframe')?.getAttribute('src') || node.querySelector('.wp-block-embed__wrapper')?.textContent.trim() || '';
        const videoId = youtubeVideoId(source);
        if (videoId) {
          const wrapper = document.createElement('div');
          wrapper.className = 'kw-youtube-embed';
          const frame = document.createElement('iframe');
          frame.src = `https://www.youtube.com/embed/${videoId}`;
          frame.title = 'YouTube動画プレーヤー';
          frame.loading = 'lazy';
          frame.referrerPolicy = 'strict-origin-when-cross-origin';
          frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          frame.allowFullscreen = true;
          wrapper.append(frame);
          targetNode.append(wrapper);
          continue;
        }
      }
      const element = document.createElement(node.tagName.toLowerCase());
      const textAlign = node.style && node.style.textAlign;
      if (['left', 'center', 'right', 'justify'].includes(textAlign)) element.style.textAlign = textAlign;
      const decoration = (node.style && node.style.textDecorationLine) || (node.style && node.style.textDecoration);
      if (['underline', 'line-through', 'overline'].includes(decoration)) element.style.textDecorationLine = decoration;
      const letterSpacing = node.style && node.style.letterSpacing;
      if (/^-?\d+(?:\.\d+)?(?:px|em|rem)$/.test(letterSpacing || '')) element.style.letterSpacing = letterSpacing;
      const alignmentClass = (node.getAttribute('class') || '').match(/\bhas-text-align-(left|center|right|justify)\b/);
      if (alignmentClass) {
        element.classList.add(alignmentClass[0]);
        if (!textAlign) element.style.textAlign = alignmentClass[1];
      }
      if (node.tagName === 'DIV' && /\bownd-link-card\b/.test(node.className || '')) element.classList.add('ownd-link-card');
      if (node.tagName === 'FIGURE') {
        for (const className of (node.className || '').match(/\blegacy-image-(?:size-(?:fit|l|m)|align-(?:left|center|right))\b/g) || []) element.classList.add(className);
      }
      if (node.tagName === 'HR' && /\bu-bdr-clr\b/.test(node.className || '')) element.classList.add('u-bdr-clr');
      if (node.tagName === 'A') {
        const href = safeUrl(node.getAttribute('href') || '');
        if (href) {
          element.href = href;
          element.rel = 'noopener noreferrer';
          if (node.getAttribute('target') === '_blank') element.target = '_blank';
        }
      }
      if (node.tagName === 'IMG') {
        const src = safeUrl(node.getAttribute('src') || '');
        if (!src) continue;
        element.src = src;
        const suppliedAlt = node.getAttribute('alt') || '';
        const figure = node.closest('figure');
        const caption = figure?.querySelector('figcaption')?.textContent.trim()
          || figure?.nextElementSibling?.textContent.trim()
          || '';
        const title = document.querySelector('#post-title')?.textContent.trim() || '活動';
        element.alt = suppliedAlt || (node.closest('.ownd-link-card') ? '' : caption || `${title}の活動写真`);
        for (const property of ['width', 'height', 'maxWidth']) {
          const value = node.style && node.style[property];
          if (value && /^(?:\d+(?:\.\d+)?(?:px|%|em|rem)|none)$/.test(value)) element.style[property] = value;
        }
        element.loading = 'lazy';
        element.decoding = 'async';
      }
      if (node.tagName === 'IFRAME') {
        const src = safeUrl(node.getAttribute('src') || '');
        if (!src || !src.startsWith('https:')) continue;
        const host = new URL(src).hostname;
        element.src = src;
        element.title = node.getAttribute('title') || '埋め込みコンテンツ';
        element.loading = 'lazy';
        element.referrerPolicy = 'no-referrer';
        if (['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
          element.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          element.allowFullscreen = true;
        } else element.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation-by-user-activation');
      }
      if (node.tagName === 'TD' || node.tagName === 'TH') {
        const span = Number(node.getAttribute('colspan'));
        if (span > 0 && span < 20) element.colSpan = span;
      }
      copyChildren(node, element);
      if (node.tagName === 'IMG' && node.closest('.ownd-link-card')) {
        const frame = document.createElement('div');
        frame.className = 'ownd-link-card__image';
        element.addEventListener('error', () => frame.classList.add('is-unavailable'), { once: true });
        frame.append(element);
        targetNode.append(frame);
      } else targetNode.append(element);
    }
  }
  copyChildren(parsed.body, clean);
  return clean;
}

function postContentItems(source) {
  const content = safeContent(source);
  const items = document.createDocumentFragment();
  let textItem = null;
  const flushTextItem = () => {
    if (textItem) items.append(textItem);
    textItem = null;
  };
  for (const node of [...content.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE && !node.nodeValue.trim()) continue;
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'P') {
      if (!textItem) {
        textItem = document.createElement('div');
        textItem.className = 'blog-body__item blog-body__text u-txt-clr u-clr-area';
      }
      textItem.append(node);
      continue;
    }
    flushTextItem();
    const item = document.createElement('div');
    item.className = 'blog-body__item';
    item.append(node);
    items.append(item);
  }
  flushTextItem();
  return items;
}

function prettyDate(value) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${get('year')}.${get('month')}.${get('day')} ${get('hour')}:${get('minute')}`;
}

const postData = document.querySelector('#post-data');
try {
  const post = postData ? JSON.parse(postData.textContent) : null;
  if (!post) status.textContent = '記事が指定されていません。';
  else {
    document.querySelector('#post-title').textContent = post.title;
    const date = document.querySelector('#post-date');
    date.textContent = prettyDate(post.date);
    date.dateTime = post.date;
    document.querySelector('#post-body').replaceChildren(postContentItems(post.contentHtml || ''));
    status.hidden = true;
    article.hidden = false;
  }
} catch (error) {
  status.textContent = '記事を表示できませんでした。';
  console.error(error);
}
