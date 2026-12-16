#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const slug = `asset-gate-test-${process.pid}`;
const job = path.join(root, 'jobs', slug);
const publicRoot = path.join(root, 'public', 'jobs', slug, 'assets');
const publicPath = `jobs/${slug}/assets/cutouts/test-asset.png`;
const assetPath = path.join(job, 'assets', 'cutouts', 'test-asset.png');
function run(extra=[]) { return spawnSync(process.execPath, ['scripts/validate-assets.mjs', slug, ...extra], { cwd: root, encoding: 'utf8' }); }
try {
  fs.rmSync(job, { recursive: true, force: true });
  fs.rmSync(path.join(root, 'public', 'jobs', slug), { recursive: true, force: true });
  fs.mkdirSync(path.dirname(assetPath), { recursive: true });
  fs.mkdirSync(path.join(job, 'storyboard'), { recursive: true });
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pZkAAAAASUVORK5CYII=';
  fs.writeFileSync(assetPath, Buffer.from(png, 'base64'));
  fs.writeFileSync(path.join(job, 'storyboard', 'video.json'), JSON.stringify({ project: {}, scenes: [{ id: 'SC01', layers: [{ id: 'image-1', kind: 'image', src: publicPath }] }] }));
  const csv = [
    'asset_id,filename,public_path,scene_ids,layer_ids,source_type,source_url,creator_or_provider,license_or_usage_status,attribution_required,quality_score,review_status,status',
    `A001,test-asset.png,${publicPath},SC01,image-1,ai-generated-illustration,,Test provider,pending,,,,pending,pending`
  ].join('\n')+'\n';
  fs.writeFileSync(path.join(job, 'assets', 'asset-manifest.csv'), csv);

  const preview = run(['--sync']);
  if (preview.status !== 0) throw new Error(`Pending metadata should not block preview.\n${preview.stdout}\n${preview.stderr}`);
  if (!fs.existsSync(path.join(publicRoot, 'cutouts', 'test-asset.png'))) throw new Error('Referenced asset was not synced.');

  const strict = run(['--strict']);
  if (strict.status === 0) throw new Error('Strict audit should reject pending asset metadata.');

  fs.rmSync(assetPath, { force: true });
  const missing = run();
  if (missing.status === 0 || !`${missing.stdout}\n${missing.stderr}`.includes('asset file is missing')) throw new Error('A missing asset file must block render.');

  console.log('Asset gate tests passed: pending metadata allowed in preview; strict mode checks approvals; missing files block.');
} finally {
  fs.rmSync(job, { recursive: true, force: true });
  fs.rmSync(path.join(root, 'public', 'jobs', slug), { recursive: true, force: true });
}
