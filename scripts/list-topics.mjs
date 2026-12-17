#!/usr/bin/env node
// Lists produced jobs with their series, hook and takeaway so a new topic does not repeat
// an earlier topic, angle or main message (docs/facebook-reels-content-rule.md §5.4).
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const formatIndex = args.indexOf('--format');
const wantedFormat = formatIndex >= 0 ? args[formatIndex + 1] : null;
const jobsDir = path.join(process.cwd(), 'jobs');
const field = (brief, label) => {
  const match = brief.match(new RegExp(`\\*\\*${label}[^*]*:\\*\\*\\s*(.+)`));
  return match && !/^\[/.test(match[1].trim()) ? match[1].trim() : '—';
};

const rows = [];
for (const slug of fs.readdirSync(jobsDir).sort()) {
  if (slug.startsWith('_')) continue;
  const storyboardFile = path.join(jobsDir, slug, 'storyboard', 'video.json');
  if (!fs.existsSync(storyboardFile)) continue;
  let project = {};
  try { project = JSON.parse(fs.readFileSync(storyboardFile, 'utf8')).project || {}; } catch { continue; }
  const format = project.format || 'youtube-long';
  if (wantedFormat && format !== wantedFormat) continue;
  const briefFile = path.join(jobsDir, slug, '01-brief.md');
  const brief = fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '';
  rows.push({ slug, format, title: project.title || slug, series: field(brief, 'Series'), hook: field(brief, 'Hook \\(0'), takeaway: field(brief, 'Thông điệp') !== '—' ? field(brief, 'Thông điệp') : field(brief, 'Desired takeaway') });
}

if (!rows.length) { console.log(`Chưa có job nào${wantedFormat ? ` ở định dạng ${wantedFormat}` : ''}.`); process.exit(0); }
for (const row of rows) {
  console.log(`- ${row.slug} [${row.format}]\n  Tiêu đề: ${row.title}\n  Series: ${row.series}\n  Hook: ${row.hook}\n  Thông điệp: ${row.takeaway}`);
}
