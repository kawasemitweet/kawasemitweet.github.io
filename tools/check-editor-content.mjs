import { execFileSync } from 'node:child_process';
const base = process.env.BASE_SHA;
const head = process.env.HEAD_SHA;
if (!base || !head) {
  console.error('BASE_SHA and HEAD_SHA are required.');
  process.exit(2);
}

const files = execFileSync('git', ['diff', '--name-only', '-z', '--no-renames', base, head], {
  encoding: 'utf8',
}).split('\0').filter(Boolean);
const editablePath = /^(?:content\/(?:pages|articles)\/.*\.html\.txt|templates\/home\.html)$/;
const violations = [];

function structure(source) {
  // Script and style contents are raw text in HTML. Treat each entire block as
  // structure so edits to executable code or CSS cannot pass as prose edits.
  // An unclosed block protects the remainder of the file as well.
  const tokens = source.match(/<!--[\s\S]*?-->|<![^>]*>|<\?[^>]*>|<(script|style)\b[^>]*>(?:[\s\S]*?<\/\1\s*>|[\s\S]*$)|<[^>]*>|[^<]+|</gi) ?? [];
  return tokens.filter((token) => {
    if (!token.startsWith('<')) return false; // Text may be edited freely.
    if (/^<(?:script|style)\b/i.test(token)) return true;
    if (/^<br\s*\/?>$/i.test(token)) return false; // Screen line breaks may be added or removed.
    return true;
  }).join('');
}

for (const file of files) {
  if (!editablePath.test(file)) {
    violations.push(`${file}: 本文編集用の許可対象外です`);
    continue;
  }

  let original;
  let updated;
  try {
    original = execFileSync('git', ['show', `${base}:${file}`], { encoding: 'utf8' });
    updated = execFileSync('git', ['show', `${head}:${file}`], { encoding: 'utf8' });
  } catch {
    violations.push(`${file}: ファイルの追加・削除は許可されていません`);
    continue;
  }
  if (structure(original) !== structure(updated)) {
    violations.push(`${file}: 文章または <br> 以外の部分に変更があります`);
  }
}

if (violations.length) {
  console.error('許可されていないファイル変更、または文章と <br> タグ以外の変更を検出しました:');
  for (const violation of violations) console.error(`- ${violation}`);
  process.exit(1);
}

console.log('許可対象ファイルだけが変更され、文章と <br> タグ以外の構造は維持されています。');
