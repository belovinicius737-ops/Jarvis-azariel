/* FASE 5 · TTS com edge-tts (voz AntonioNeural pt-BR).
   Chama: node tts.mjs --texto "..." --voz "pt-BR-AntonioNeural" --output arquivo.mp3 */
import { ttsSave } from './node_modules/edge-tts/out/index.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => { const [k, v] = a.split('='); return [k.replace(/^--/, ''), v]; })
);

const texto = args.texto || '';
const voz = args.voz || 'pt-BR-AntonioNeural';
const output = args.output || '/tmp/tts_output.mp3';

if (!texto) {
  console.error('Uso: node tts.mjs --texto="..." [--voz=pt-BR-AntonioNeural] [--output=arquivo.mp3]');
  process.exit(1);
}

try {
  await ttsSave(texto, output, { voice: voz });
  console.log(output);
} catch (e) {
  console.error('ERRO_TTS:', e.message);
  process.exit(1);
}
