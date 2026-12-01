// Render a batch of Remotion shots with one bundle. Usage: node remotion_render.mjs jobs.json
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const {publicDir, jobs} = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const exe = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(here, '../remotion/src/index.ts'), publicDir});
for (const j of jobs) {
  const composition = await selectComposition({serveUrl, id: j.comp, inputProps: j.props, browserExecutable: exe});
  await renderMedia({serveUrl, composition, inputProps: j.props, codec: 'h264', crf: 18, outputLocation: j.out, browserExecutable: exe, concurrency: 4, muted: true, logLevel: 'error'});
  console.log('rendered', j.id);
}
