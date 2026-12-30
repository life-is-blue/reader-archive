/**
 * Incremental Cold-Tier Markdown Archiver for Reader.
 * Pulls newly curated public articles from `GET /api/admin/export-markdown`
 * using exact `(since, afterId)` cursor pagination, writes Obsidian-ready Markdown
 * under `public/YYYY/MM/`, and regenerates monthly README tables + ARCHIVE_INDEX.md.
 */

import fs from 'fs';
import path from 'path';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const STATE_PATH = path.join(REPO_ROOT, 'state/cursor.json');
const PUBLIC_ROOT = path.join(REPO_ROOT, 'public');
const BASE_URL = (process.env.READER_BASE_URL || 'https://pipeline.cloud.run').replace(/\/+$/, '');
const SECRET = String(process.env.READER_ARCHIVE_SECRET || '').trim();
const PAGE_LIMIT = Math.max(10, Math.min(100, Number(process.env.ARCHIVE_PAGE_LIMIT) || 80));

if (!SECRET) {
  console.error('Missing READER_ARCHIVE_SECRET environment variable.');
  process.exit(1);
}

function loadCursor() {
  if (!fs.existsSync(STATE_PATH)) {
    return { cursorTs: 0, cursorId: '', totalArchived: 0, lastSyncedAt: null };
  }
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return { cursorTs: 0, cursorId: '', totalArchived: 0, lastSyncedAt: null };
  }
}

function parseFrontmatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      try { val = JSON.parse(val); } catch {}
    }
    out[key] = val;
  }
  return out;
}

function escapePipe(str) {
  return String(str || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function rebuildMonthIndex(monthDir, ymLabel) {
  const files = fs.readdirSync(monthDir).filter(f => f.endsWith('.md') && f !== 'README.md');
  const rows = [];
  for (const file of files) {
    const content = fs.readFileSync(path.join(monthDir, file), 'utf8');
    const fm = parseFrontmatter(content);
    rows.push({
      file,
      date: String(fm.published_at || '').slice(0, 10) || ymLabel,
      title: fm.title || file.replace(/\.md$/, ''),
      source: fm.source || '',
      category: fm.category || '',
      score: Number(fm.score) || 0,
      url: fm.url || ''
    });
  }
  rows.sort((a, b) => b.date.localeCompare(a.date) || b.score - a.score);

  const lines = [
    `# Reader Archive · ${ymLabel} (${rows.length} 篇)`,
    '',
    '| 日期 | 标题 | 来源 | 评分 | 原文 |',
    '| :--- | :--- | :--- | :---: | :---: |'
  ];
  for (const r of rows) {
    const scoreStr = r.score > 0 ? `★ ${r.score}` : '—';
    const origStr = r.url ? `[↗](${r.url})` : '—';
    lines.push(`| ${r.date} | [${escapePipe(r.title)}](./${r.file}) | ${escapePipe(r.source)} | ${scoreStr} | ${origStr} |`);
  }
  lines.push('');
  fs.writeFileSync(path.join(monthDir, 'README.md'), lines.join('\n'), 'utf8');
  return rows.length;
}

function rebuildRootIndex() {
  if (!fs.existsSync(PUBLIC_ROOT)) return 0;
  const months = [];
  let grandTotal = 0;

  for (const year of fs.readdirSync(PUBLIC_ROOT).filter(d => /^\d{4}$/.test(d)).sort().reverse()) {
    const yearDir = path.join(PUBLIC_ROOT, year);
    if (!fs.statSync(yearDir).isDirectory()) continue;
    for (const month of fs.readdirSync(yearDir).filter(d => /^\d{2}$/.test(d)).sort().reverse()) {
      const monthDir = path.join(yearDir, month);
      if (!fs.statSync(monthDir).isDirectory()) continue;
      const count = fs.readdirSync(monthDir).filter(f => f.endsWith('.md') && f !== 'README.md').length;
      if (count > 0) {
        months.push({ ym: `${year}-${month}`, rel: `public/${year}/${month}/README.md`, count });
        grandTotal += count;
      }
    }
  }

  const lines = [
    `# Reader 冷层归档总目录（共 ${grandTotal} 篇）`,
    '',
    `> 最后同步时间：${new Date().toISOString()}`,
    '',
    '| 月份 | 文章数 | 目录 |',
    '| :--- | :---: | :--- |'
  ];
  for (const m of months) {
    lines.push(`| **${m.ym}** | ${m.count} | [浏览本月文章](./${m.rel}) |`);
  }
  lines.push('');
  fs.writeFileSync(path.join(REPO_ROOT, 'ARCHIVE_INDEX.md'), lines.join('\n'), 'utf8');
  return grandTotal;
}

async function main() {
  const cursor = loadCursor();
  let since = Number(cursor.cursorTs) || 0;
  let afterId = String(cursor.cursorId || '');
  let totalWritten = 0;
  const touchedMonths = new Set();

  for (let page = 1; page <= 30; page++) {
    const url = `${BASE_URL}/api/admin/export-markdown?since=${since}&afterId=${encodeURIComponent(afterId)}&limit=${PAGE_LIMIT}`;
    const resp = await fetch(url, {
      headers: { 'X-Ingest-Secret': SECRET },
      signal: AbortSignal.timeout(30000)
    });

    if (!resp.ok) {
      throw new Error(`Export API failed: HTTP ${resp.status} ${await resp.text()}`);
    }

    const data = await resp.json();
    const files = Array.isArray(data.files) ? data.files : [];
    if (files.length === 0) break;

    for (const f of files) {
      const safeRel = String(f.path || '').replace(/^\/+/, '');
      if (!safeRel.startsWith('public/') || safeRel.includes('..')) continue;
      const dest = path.join(REPO_ROOT, safeRel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, f.markdown, 'utf8');
      touchedMonths.add(path.dirname(dest));
      totalWritten++;
    }

    since = Number(data.nextCursorTs) || since;
    afterId = String(data.nextCursorId || afterId);
    console.log(`Page ${page}: archived ${files.length} files (remaining: ${data.totalRemaining ?? 0})`);

    if (!data.hasMore) break;
  }

  for (const monthDir of touchedMonths) {
    const rel = path.relative(PUBLIC_ROOT, monthDir).replace(/\\/g, '/');
    const ymLabel = rel.replace('/', '-');
    rebuildMonthIndex(monthDir, ymLabel);
  }

  const grandTotal = rebuildRootIndex();

  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(
    STATE_PATH,
    JSON.stringify(
      {
        cursorTs: since,
        cursorId: afterId,
        totalArchived: grandTotal,
        lastWritten: totalWritten,
        lastSyncedAt: new Date().toISOString()
      },
      null,
      2
    ) + '\n',
    'utf8'
  );

  console.log(`Cold archive sync complete: +${totalWritten} written, ${grandTotal} total Markdown articles indexed.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
