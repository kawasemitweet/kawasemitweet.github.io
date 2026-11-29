import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const base = process.env.BASE_SHA;
if (!base) {
  console.error('BASE_SHA is required.');
  process.exit(2);
}

const files = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACDMRT', `${base}...HEAD`], {
  encoding: 'utf8',
}).trim().split(/\r?\n/).filter(Boolean);
const protectedPath = /^(?:content\/(?:pages|articles)\/.*\.html\.txt|templates\/home\.html)$/;
const violations = [];

function structure(source) {
  const tokens = source.match(/<!--[\s\S]*?-->|<![^>]*>|<\?[^>]*>|<[^>]*>|[^<]+|</g) ?? [];
  return tokens.filter((token) => {
    if (!token.startsWith('<')) return false; // Text may be edited freely.
    if (/^<br\s*\/?>$/i.test(token)) return false; // Screen line breaks may be added or removed.
    return true;
  }).join('');
}

for (const file of files.filter((path) => protectedPath.test(path))) {
  let original;
  let updated;
  try {
    original = execFileSync('git', ['show', `${base}:${file}`], { encoding: 'utf8' });
    updated = readFileSync(file, 'utf8');
  } catch {
    violations.push(`${file}: ファイルの追加・削除は許可されていません`);
    continue;
  }
  if (structure(original) !== structure(updated)) {
    violations.push(`${file}: 文章または <br> 以外の部分に変更があります`);
  }
}

if (violations.length) {
  console.error('文章と <br> タグ以外の変更を検出しました。変更を戻してください:');
  for (const violation of violations) console.error(`- ${violation}`);
  process.exit(1);
}

console.log('編集可能ファイルは文章と <br> タグ以外変更されていません。');
