#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const configPath = path.join(root, 'config', 'tts.json');
if (!fs.existsSync(configPath)) {
  console.error('Missing config/tts.json');
  process.exit(1);
}
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const baseUrl = String(config.baseUrl || 'http://127.0.0.1:8787').replace(/\/+$/, '');
const params = new URLSearchParams({
  mode: config.mode || 'standard',
  emotion: config.emotion || 'storytelling',
  api_base: config.apiBase || 'http://localhost:23333/v1',
  model_name: config.modelName || 'pnnbao-ump/VieNeu-TTS-v2',
});

try {
  const response = await fetch(`${baseUrl}/api/voices?${params.toString()}`);
  const data = await response.json();
  if (!response.ok || !data.ok) throw new Error(data.error || `HTTP ${response.status}`);
  if (!Array.isArray(data.voices) || data.voices.length === 0) {
    console.log('VieNeu returned no preset voices. The default voice is still available.');
  } else {
    console.log('Preset voice IDs (copy one ID into config/tts.json -> voiceId):\n');
    for (const voice of data.voices) console.log(`${voice.id}\t${voice.description}`);
  }
} catch (error) {
  console.error(`Could not load VieNeu voices: ${error.message}`);
  console.error('Start the service first: bash scripts/start-vieneu-tts.sh');
  process.exit(1);
}
