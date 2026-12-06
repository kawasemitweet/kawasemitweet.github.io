const pageStatus = document.querySelector('#page-status');
const pageArticle = document.querySelector('#legacy-page');
const pageAllowedTags = new Set(['P','BR','STRONG','B','EM','I','U','S','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','A','IMG','FIGURE','FIGCAPTION','HR','TABLE','THEAD','TBODY','TR','TH','TD','DIV','SPAN','PRE','CODE','IFRAME']);

function pageSafeUrl(value) {
  try {
    const url = new URL(value, location.href);
    return ['https:', 'http:', 'file:'].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function cleanPageContent(source) {
  const parsed = new DOMParser().parseFromString(source, 'text/html');
  const fragment = document.createDocumentFragment();
  const savedLinkImages = new Map([['https://www.pf489.com/machida/img/imagemap_top.gif', '../assets/images/links/machida-facility-reservation.gif']]);
  function copy(sourceNode, targetNode) {
    for (const node of sourceNode.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) { targetNode.append(document.createTextNode(node.nodeValue)); continue; }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      if (!pageAllowedTags.has(node.tagName)) {
        if (!['SCRIPT','STYLE','OBJECT','EMBED','FORM','INPUT','BUTTON'].includes(node.tagName)) copy(node, targetNode);
        continue;
      }
      const element = document.createElement(node.tagName.toLowerCase());
      const textAlign = node.style && node.style.textAlign;
      if (['left', 'center', 'right', 'justify'].includes(textAlign)) element.style.textAlign = textAlign;
      const textDecoration = node.style && node.style.textDecorationLine;
      const decoration = textDecoration || (node.style && node.style.textDecoration);
      if (['underline', 'line-through', 'overline'].includes(decoration)) element.style.textDecorationLine = decoration;
      const letterSpacing = node.style && node.style.letterSpacing;
      if (/^-?\d+(?:\.\d+)?(?:px|em|rem)$/.test(letterSpacing || '')) element.style.letterSpacing = letterSpacing;
      const alignmentClass = (node.getAttribute('class') || '').match(/\bhas-text-align-(left|center|right|justify)\b/);
      if (alignmentClass) {
        element.classList.add(alignmentClass[0]);
        if (!textAlign) element.style.textAlign = alignmentClass[1];
      }
      if (/\bwp-block-columns\b/.test(node.className || '')) element.classList.add('wp-block-columns');
      if (/\bwp-block-column\b/.test(node.className || '')) element.classList.add('wp-block-column');
      if (/\bownd-link-card\b/.test(node.className || '')) element.classList.add('ownd-link-card');
      if (/\bwp-block-buttons\b/.test(node.className || '')) element.classList.add('wp-block-buttons');
      if (/\bwp-block-button\b/.test(node.className || '')) element.classList.add('wp-block-button');
      if (/\bwp-block-button__link\b/.test(node.className || '')) element.classList.add('wp-block-button__link');
      if (/\baligncenter\b/.test(node.className || '')) element.classList.add('aligncenter');
      if (node.tagName === 'A') {
        const href = pageSafeUrl(node.getAttribute('href') || '');
        if (href) {
          element.href = href;
          element.rel = 'noopener noreferrer';
          if (node.getAttribute('target') === '_blank') element.target = '_blank';
        }
      }
      if (node.tagName === 'IMG') {
        const originalSrc = node.getAttribute('src') || '';
        const src = savedLinkImages.get(originalSrc) || pageSafeUrl(originalSrc);
        if (!src) continue;
        element.src = src;
        const suppliedAlt = node.getAttribute('alt') || '';
        const figure = node.closest('figure');
        const caption = figure?.querySelector('figcaption')?.textContent.trim()
          || figure?.nextElementSibling?.textContent.trim()
          || '';
        const title = document.querySelector('#page-title')?.textContent.trim() || '活動';
        element.alt = suppliedAlt || (node.closest('.ownd-link-card') ? '' : caption || `${title}の画像`);
        for (const property of ['width', 'height', 'maxWidth']) {
          const value = node.style && node.style[property];
          if (value && /^(?:\d+(?:\.\d+)?(?:px|%|em|rem)|none)$/.test(value)) element.style[property] = value;
        }
        element.loading = 'lazy';
        element.decoding = 'async';
      }
      if (node.tagName === 'IFRAME') {
        const src = pageSafeUrl(node.getAttribute('src') || '');
        if (!src || !src.startsWith('https:')) continue;
        element.src = src;
        element.title = node.getAttribute('title') || '埋め込みコンテンツ';
        for (const property of ['width', 'height', 'maxWidth', 'border']) {
          const value = node.style?.[property];
          if (value && /^(?:\d+(?:\.\d+)?(?:px|%|em|rem)|none|0)$/.test(value)) element.style[property] = value;
        }
        element.loading = 'lazy';
        element.referrerPolicy = 'strict-origin-when-cross-origin';
        element.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-top-navigation-by-user-activation');
      }
      if (node.tagName === 'TD' || node.tagName === 'TH') {
        const span = Number(node.getAttribute('colspan'));
        if (span > 0 && span < 20) element.colSpan = span;
      }
      copy(node, element);
      if (node.tagName === 'IMG' && node.closest('.ownd-link-card')) {
        const frame = document.createElement('div');
        frame.className = 'ownd-link-card__image';
        element.addEventListener('error', () => frame.classList.add('is-unavailable'), { once: true });
        frame.append(element);
        targetNode.append(frame);
      } else targetNode.append(element);
    }
  }
  copy(parsed.body, fragment);
  const content = [...fragment.childNodes].filter((node) => node.nodeType !== Node.TEXT_NODE || node.nodeValue.trim() !== '');
  const sections = [];
  let section = [];
  let sectionHeadingLevel = null;
  for (const node of content) {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'DIV' && /\bwp-block-columns\b/.test(node.className || '')) {
      if (section.length) sections.push({ type: 'text', nodes: section });
      section = [];
      sectionHeadingLevel = null;
      sections.push({ type: 'columns', node });
      continue;
    }
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'HR') {
      if (section.length) sections.push({ type: 'text', nodes: section });
      section = [];
      sectionHeadingLevel = null;
      sections.push({ type: 'divider' });
      continue;
    }
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'FIGURE' && node.querySelector('img')) {
      if (section.length) sections.push({ type: 'text', nodes: section });
      section = [];
      sectionHeadingLevel = null;
      sections.push({ type: 'image', node });
      continue;
    }
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'IFRAME') {
      if (section.length) sections.push({ type: 'text', nodes: section });
      section = [];
      sectionHeadingLevel = null;
      sections.push({ type: 'html', node });
      continue;
    }
    const headingLevel = node.nodeType === Node.ELEMENT_NODE && /^H[1-3]$/.test(node.tagName)
      ? Number(node.tagName.slice(1))
      : null;
    if (headingLevel !== null) {
      if (section.length && (sectionHeadingLevel === null || headingLevel <= sectionHeadingLevel)) {
        sections.push({ type: 'text', nodes: section });
        section = [];
        sectionHeadingLevel = null;
      }
      if (sectionHeadingLevel === null) sectionHeadingLevel = headingLevel;
    }
    section.push(node);
  }
  if (section.length) sections.push({ type: 'text', nodes: section });

  const rows = document.createDocumentFragment();
  for (const block of sections) {
    const row = document.createElement('div');
    const columnCount = block.type === 'columns' ? Math.max(1, block.node.children.length) : 1;
    row.className = `row grid grid--m js-row grid-type--${block.type === 'columns' ? 'text' : block.type} grid--col${columnCount} grid-mode--undefined`;
    if (block.type === 'columns') {
      for (const sourceColumn of block.node.children) {
        const column = document.createElement('div');
        column.className = `column js-column col1-${columnCount} col1-${columnCount}--gtr-m`;
        const outer = document.createElement('div');
        outer.className = 'block__outer';
        const columnNodes = [...sourceColumn.childNodes].filter((node) => node.nodeType !== Node.ELEMENT_NODE || node.tagName !== 'HR');
        const videoUrl = sourceColumn.textContent.trim().match(/^https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]+)/);
        const linkCard = sourceColumn.querySelector('.ownd-link-card');
        const buttons = sourceColumn.querySelector('.wp-block-buttons');
        if (videoUrl) {
          const type = document.createElement('div');
          type.className = 'block-type--video';
          const mode = document.createElement('div');
          mode.className = 'block-mode--not-main';
          const movie = document.createElement('div');
          movie.className = 'movie u-clr-area';
          const videoId = videoUrl[1];
          const embed = document.createElement('div');
          embed.className = 'kw-youtube-embed';
          const frame = document.createElement('iframe');
          frame.src = `https://www.youtube.com/embed/${videoId}`;
          frame.title = 'YouTube動画プレーヤー';
          frame.loading = 'lazy';
          frame.referrerPolicy = 'strict-origin-when-cross-origin';
          frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
          frame.allowFullscreen = true;
          embed.append(frame);
          movie.append(embed);
          mode.append(movie);
          type.append(mode);
          outer.append(type);
        } else if (linkCard || buttons) {
          outer.append(...columnNodes);
        } else {
          const type = document.createElement('div');
          type.className = 'block-type--text';
          const mode = document.createElement('div');
          mode.className = 'block-mode--not-main';
          const colored = document.createElement('div');
          colored.className = 'block__outer block__outer--base u-clr-area';
          const textBlock = document.createElement('div');
          textBlock.className = 'block';
          const inner = document.createElement('div');
          inner.className = 'block__inner';
          const text = document.createElement('div');
          text.className = 'block-txt txt txt--s u-txt-clr u-bdr-clr';
          text.append(...columnNodes);
          inner.append(text);
          textBlock.append(inner);
          colored.append(textBlock);
          mode.append(colored);
          type.append(mode);
          outer.append(type);
        }
        column.append(outer);
        row.append(column);
      }
      rows.append(row);
      continue;
    }
    const column = document.createElement('div');
    column.className = 'column js-column col1-1 col1-1--gtr-m';
    const outer = document.createElement('div');
    outer.className = 'block__outer';
    if (block.type === 'html') {
      const type = document.createElement('div');
      type.className = 'block-type--html';
      const mode = document.createElement('div');
      mode.className = 'block-mode--not-main';
      const htmlBlock = document.createElement('div');
      htmlBlock.className = 'block u-clr-area';
      htmlBlock.append(block.node);
      mode.append(htmlBlock);
      type.append(mode);
      outer.append(type);
    } else if (block.type === 'image') {
      const type = document.createElement('div');
      type.className = 'block-type--image';
      const mode = document.createElement('div');
      mode.className = 'block-mode--not-main';
      const image = document.createElement('div');
      image.className = 'img img__item--center';
      const imageItem = document.createElement('div');
      const mediumSourceImages = ['fb255a417e4e0f9faeddf1cfd65cf3b6_825a0f420a4e29315a33edf63bc07f9a.png'];
      const imageName = block.node.querySelector('img')?.getAttribute('src')?.split('/').pop();
      imageItem.className = `img__item u-bdr-clr${mediumSourceImages.includes(imageName) ? ' img__item--m' : ''}`;
      const sourceFigure = block.node;
      for (const child of sourceFigure.childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE && child.tagName === 'IMG') imageItem.append(child);
        else if (child.nodeType === Node.ELEMENT_NODE && child.tagName === 'FIGCAPTION') imageItem.append(child);
      }
      image.append(imageItem);
      mode.append(image);
      type.append(mode);
      outer.append(type);
    } else if (block.type === 'divider') {
      const type = document.createElement('div');
      type.className = 'block-type--divider';
      const mode = document.createElement('div');
      mode.className = 'block-mode--not-main';
      const divider = document.createElement('hr');
      divider.className = 'divider u-bdr-clr';
      mode.append(divider);
      type.append(mode);
      outer.append(type);
    } else {
      const type = document.createElement('div');
      type.className = 'block-type--text';
      const mode = document.createElement('div');
      mode.className = 'block-mode--not-main';
      const colored = document.createElement('div');
      colored.className = 'block__outer block__outer--base u-clr-area';
      const textBlock = document.createElement('div');
      textBlock.className = 'block';
      const inner = document.createElement('div');
      inner.className = 'block__inner';
      const text = document.createElement('div');
      text.className = 'block-txt txt txt--s u-txt-clr u-bdr-clr';
      text.append(...block.nodes);
      inner.append(text);
      textBlock.append(inner);
      colored.append(textBlock);
      mode.append(colored);
      type.append(mode);
      outer.append(type);
    }
    column.append(outer);
    row.append(column);
    rows.append(row);
  }
  return rows;
}

const pageData = document.querySelector('#page-data');
try {
  const page = pageData ? JSON.parse(pageData.textContent) : null;
  if (!page) pageStatus.textContent = 'ページが指定されていません。';
  else {
    document.querySelector('#page-title span').textContent = page.title;
    document.querySelector('#page-body').replaceChildren(cleanPageContent(page.contentHtml || ''));
    pageStatus.hidden = true;
    pageArticle.hidden = false;
  }
} catch (error) {
  pageStatus.textContent = 'ページを表示できませんでした。';
  console.error(error);
}
