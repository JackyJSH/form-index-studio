import { constants, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cliFilePath = fileURLToPath(import.meta.url);
function detectBrowser() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = process.platform === 'win32'
    ? [
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
      ]
    : process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
          '/Applications/Chromium.app/Contents/MacOS/Chromium'
        ]
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  return candidates.find(p => existsSync(p)) || candidates[0];
}
const distHtmlUrl = existsSync(fileURLToPath(new URL('../dist/form-index-studio-a36.html', import.meta.url)))
  ? new URL('../dist/form-index-studio-a36.html', import.meta.url)
  : new URL('./form-index-studio-a36.html', import.meta.url);
const distCatalogUrl = existsSync(fileURLToPath(new URL('../dist/form-index-catalog-a36.json', import.meta.url)))
  ? new URL('../dist/form-index-catalog-a36.json', import.meta.url)
  : new URL('./form-index-catalog-a36.json', import.meta.url);
const studioHtmlPath = fileURLToPath(distHtmlUrl);
const studioURL = distHtmlUrl.href;
const catalogPath = fileURLToPath(distCatalogUrl);
const chromePath = detectBrowser();
const timeout = 180000;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const copy = value => JSON.parse(JSON.stringify(value));

let cachedStaticCatalog = undefined;
let cachedRawGuide = undefined;

function toCatalogInfo(item) {
  return {
    key: item.key,
    name: item.name,
    english: item.english,
    category: item.category,
    rating: item.rating,
    defaultMode: item.defaultMode,
    dict: item.dict ?? null,
    ...(item.aliases?.length ? { aliases: item.aliases } : {})
  };
}

function scoreCatalogEntry(entry, description, aliases, tokens) {
  if (!tokens.length) return 1;
  const key = String(entry.key || '').toLowerCase();
  const name = String(entry.name || '').toLowerCase();
  const english = String(entry.english || '').toLowerCase();
  const category = String(entry.category || '').toLowerCase();
  const rating = String(entry.rating || '').toLowerCase();
  const defaultMode = String(entry.defaultMode || '').toLowerCase();
  const dict = String(entry.dict || '').toLowerCase();
  const desc = String(description || '').toLowerCase();
  const aliasList = (aliases || []).map(a => String(a).toLowerCase());
  const aliasJoined = aliasList.join(' ');
  const full = [key, name, english, category, rating, defaultMode, dict, aliasJoined, desc].join(' ');

  let score = 0;
  for (const token of tokens) {
    if (!full.includes(token)) return 0;
    if (key === token || name === token || aliasList.includes(token)) score += 30;
    else if (key.includes(token) || name.includes(token) || english.includes(token)) score += 18;
    else if (aliasJoined.includes(token) || dict.includes(token)) score += 12;
    else if (category === token || rating === token || defaultMode === token) score += 8;
    else score += 4;
  }
  return score;
}

function loadStaticCatalog() {
  if (cachedStaticCatalog !== undefined) return cachedStaticCatalog;
  try {
    const raw = readFileSync(catalogPath, 'utf8');
    const parsed = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
    if (parsed && Array.isArray(parsed.effects) && Array.isArray(parsed.blends)) {
      cachedStaticCatalog = parsed;
      return parsed;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  cachedStaticCatalog = null;
  return null;
}

function loadStaticAiGuide() {
  if (cachedRawGuide !== undefined) return cachedRawGuide;
  const meta = loadStaticCatalog();
  if (meta?.aiGuide && Array.isArray(meta.aiGuide.playbooks)) {
    cachedRawGuide = meta.aiGuide;
    return cachedRawGuide;
  }
  const html = readFileSync(studioHtmlPath, 'utf8');
  const match = html.match(/<script\s[^>]*id=["']fi-ai-guide["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!match) throw Error('缺少内嵌 AI 设计指引 (#fi-ai-guide)');
  cachedRawGuide = JSON.parse(match[1]);
  return cachedRawGuide;
}

function summarizePlaybook(pb) {
  return {
    id: pb.id,
    title: pb.title,
    whenToUse: pb.whenToUse,
    targetLayers: pb.targetLayers,
    recommendedSources: pb.recommendedSources,
    canvasStrategy: pb.canvasStrategy,
    groupsOverview: (pb.groupsSkeleton || []).map(g => ({
      group: copy(g.group),
      layerBudget: g.layerBudget,
      recommendedKeys: [...(g.recommendedKeys || [])]
    })),
    stoppingRule: pb.stoppingRule
  };
}

export function fastGuide() {
  const raw = loadStaticAiGuide();
  return copy({
    schema: raw.schema,
    edition: raw.edition,
    antiTemplatePledge: raw.antiTemplatePledge,
    discovery: raw.discovery,
    workflow: raw.workflow,
    diagnostics: raw.diagnostics,
    hardRules: raw.hardRules,
    playbooks: (raw.playbooks || []).map(summarizePlaybook)
  });
}

export function fastPlaybooks(id) {
  const raw = loadStaticAiGuide();
  const list = raw.playbooks || [];
  if (id === undefined || id === null || (typeof id === 'string' && !id.trim())) {
    return copy(list.map(summarizePlaybook));
  }
  if (typeof id !== 'string') throw Error('路数 id 需要字符串');
  const key = id.trim();
  const found = list.find(item => item.id === key);
  if (!found) {
    throw Error('未知预设路数 ' + key + '（可选：' + list.map(item => item.id).join(', ') + '）');
  }
  return copy({
    antiTemplatePledge: raw.antiTemplatePledge,
    ...found
  });
}

export function formatGuideMarkdown(g = fastGuide()) {
  const lines = [
    '# FORM INDEX STUDIO · ' + g.edition + ' AI 设计路数与施工规范 (' + g.schema + ')',
    '',
    '> ' + g.antiTemplatePledge,
    '',
    '## 一、标准 4 步工作流 (workflow)',
    ...g.workflow.map(w => w.step + '. **' + w.title + '** (`' + w.id + '`)：' + w.action),
    '',
    '## 二、动刀前 4 步视觉诊断 (diagnostics)',
    ...g.diagnostics.map(d => '- **' + d.title + '**：' + d.rule),
    '',
    '## 三、6 条防踩坑与审美收手硬规 (hardRules)',
    ...g.hardRules.map(r => '- **' + r.title + '**：' + r.rule),
    '',
    '## 四、' + g.playbooks.length + ' 套高完成度多图层设计预设路数概览 (playbooks)',
    ...g.playbooks.flatMap((pb, idx) => [
      '### ' + (idx + 1) + '. `' + pb.id + '` · ' + pb.title + '（' + pb.targetLayers + '）',
      '- **适用原图**：' + pb.whenToUse,
      '- **画布策略**：' + pb.canvasStrategy,
      '- **分组骨架**：' + pb.groupsOverview.map(grp => grp.group.name + ' [' + grp.layerBudget + ': ' + grp.recommendedKeys.join('/') + ']').join(' → '),
      '- **收手判据**：' + pb.stoppingRule
    ]),
    '',
    '## 五、深入钻取命令（纯 Node 毫秒直出，零 Chrome 启动）',
    '- 查单套路数完整分组与参数配方：`node form-index-render-a36.mjs playbooks <id>`（或加 `--json`）',
    '- 查 200 项手法目录 / 口语检索：`node form-index-render-a36.mjs catalog [关键词]`',
    '- 查单项效果精确参数 Schema：`node form-index-render-a36.mjs describe <key...>`',
    '- 跑四视图明度均衡与图层体检：`node form-index-render-a36.mjs audit <原图> <配方.json> [--font <字体.ttf>]`'
  ];
  return lines.join('\n');
}

export function formatPlaybooksMarkdown(id) {
  if (id === undefined || id === null || (typeof id === 'string' && !id.trim())) {
    const raw = loadStaticAiGuide();
    const list = fastPlaybooks();
    const lines = [
      '# FORM INDEX STUDIO · ' + raw.edition + ' ' + list.length + ' 套多图层设计预设路数摘要',
      '',
      '> ' + raw.antiTemplatePledge,
      '',
      ...list.flatMap((pb, idx) => [
        '## ' + (idx + 1) + '. `' + pb.id + '` · ' + pb.title,
        '- **推荐层数与素材**：' + pb.targetLayers + ' ｜ ' + pb.recommendedSources,
        '- **适用场景**：' + pb.whenToUse,
        '- **画布策略**：' + pb.canvasStrategy,
        '- **分组层序**：',
        ...pb.groupsOverview.map(grp => '  - `' + grp.group.id + '` **' + grp.group.name + '**（' + grp.layerBudget + '）：`' + grp.recommendedKeys.join('`, `') + '`'),
        '- **收手红线**：' + pb.stoppingRule,
        ''
      ]),
      '提示：运行 `node form-index-render-a36.mjs playbooks <id>` 查看该路数逐组参数与防翻车细节（加 `--json` 输出 JSON）。'
    ];
    return lines.join('\n');
  }
  const pb = fastPlaybooks(id);
  const lines = [
    '# 预设路数 · `' + pb.id + '` · ' + pb.title,
    '',
    '> ' + pb.antiTemplatePledge,
    '',
    '- **适用原图诊断**：' + pb.whenToUse,
    '- **目标层数规模**：' + pb.targetLayers,
    '- **推荐输入素材**：' + pb.recommendedSources,
    '- **画布与底板策略**：' + pb.canvasStrategy,
    '',
    '## 分组层序骨架（从底到顶合成）',
    ...pb.groupsSkeleton.flatMap(grp => [
      '### `' + grp.group.id + '` · ' + grp.group.name + '（' + grp.layerBudget + '）',
      '- **推荐手法 key**：`' + grp.recommendedKeys.join('`, `') + '`',
      '- **组内施工与混合要点**：' + grp.guidance,
      ''
    ]),
    '## 收手判据 (stoppingRule)',
    '- ' + pb.stoppingRule,
    '',
    '## 常见翻车陷阱 (pitfalls)',
    ...pb.pitfalls.map(p => '- ⚠️ ' + p)
  ];
  return lines.join('\n');
}

export async function fastCatalog(query = '') {
  const meta = loadStaticCatalog();
  if (!meta) {
    return runStudio(({ evaluate }) => evaluate('FI.automation.catalog(' + JSON.stringify(query) + ')'));
  }
  const tokens = String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = meta.effects.map(toCatalogInfo);
  if (!tokens.length) return items;
  const scored = [];
  for (let i = 0; i < meta.effects.length; i++) {
    const raw = meta.effects[i];
    const entry = items[i];
    const score = scoreCatalogEntry(entry, raw.description || '', entry.aliases || [], tokens);
    if (score > 0) scored.push({ entry, score, index: i });
  }
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map(item => item.entry);
}

export async function fastDescribe(key) {
  const meta = loadStaticCatalog();
  if (!meta) {
    return runStudio(({ evaluate }) => evaluate('FI.automation.describe(' + JSON.stringify(key) + ')'));
  }
  const found = meta.effects.find(item => item.key === key);
  if (!found) throw Error('未知效果 ' + String(key));
  return {
    ...toCatalogInfo(found),
    description: found.description,
    modes: found.modes,
    input: found.input,
    blends: meta.blends,
    params: found.params
  };
}

async function until(read, limit, message) {
  const deadline = Date.now() + limit;
  while (Date.now() < deadline) {
    const value = await read();
    if (value) return value;
    await delay(80);
  }
  throw Error(message);
}

async function connect(url) {
  const socket = new WebSocket(url), pending = new Map(), listeners = new Map();
  let sequence = 0;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { socket.close(); reject(Error('Chrome 调试连接超时')); }, 5000);
    socket.addEventListener('open', () => { clearTimeout(timer); resolve(); }, { once: true });
    socket.addEventListener('error', () => { clearTimeout(timer); reject(Error('无法连接 Chrome 调试端口')); }, { once: true });
  });
  socket.addEventListener('message', event => {
    const data = JSON.parse(event.data);
    if (data.id !== undefined) {
      const request = pending.get(data.id);
      if (!request) return;
      clearTimeout(request.timer);
      pending.delete(data.id);
      if (data.error) request.reject(Error(data.error.message));
      else request.resolve(data.result);
    } else listeners.get(data.method)?.(data.params);
  });
  socket.addEventListener('close', () => {
    for (const { timer, reject } of pending.values()) {
      clearTimeout(timer);
      reject(Error('Chrome 调试连接已关闭'));
    }
    pending.clear();
  });
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      if (socket.readyState !== WebSocket.OPEN) return reject(Error('Chrome 调试连接未就绪'));
      const id = ++sequence;
      const timer = setTimeout(() => { pending.delete(id); reject(Error(method + ' 超时')); }, timeout);
      pending.set(id, { timer, resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }
  return { send, on: (method, listener) => listeners.set(method, listener), close: () => socket.close() };
}

async function runStudio(action) {
  const [{ spawn }, { default: os }, { mkdtemp, mkdir, readFile, rm }] = await Promise.all([
    import('node:child_process'),
    import('node:os'),
    import('node:fs/promises')
  ]);
  const temp = await mkdtemp(path.join(os.tmpdir(), 'form-index-a36-'));
  const downloads = path.join(temp, 'downloads');
  const profile = path.join(temp, 'chrome');
  let chrome, browser, page, exited, chromeError;
  try {
    await mkdir(downloads);
    chrome = spawn(chromePath, [
      '--headless=new',
      '--remote-allow-origins=*',
      '--disable-background-networking',
      '--disable-component-update',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-address=127.0.0.1',
      '--remote-debugging-port=0',
      '--user-data-dir=' + profile,
      'about:blank'
    ], { windowsHide: true, stdio: 'ignore' });
    exited = new Promise(resolve => chrome.once('close', resolve));
    chrome.once('error', error => { chromeError = error; });
    const port = await until(async () => {
      if (chromeError) throw chromeError;
      if (chrome.exitCode !== null) throw Error('Chrome 提前退出');
      return readFile(path.join(profile, 'DevToolsActivePort'), 'utf8').then(
        data => {
          const line = data.split(/\r?\n/)[0]?.trim();
          return /^\d+$/.test(line) ? line : null;
        },
        error => {
          if (['ENOENT', 'EBUSY', 'EPERM', 'EACCES'].includes(error.code)) return null;
          throw error;
        }
      );
    }, 12000, 'Chrome 启动超时');
    const query = endpoint => fetch('http://127.0.0.1:' + port + endpoint, { signal: AbortSignal.timeout(5000) }).then(res => res.json());
    const [version, targets] = await Promise.all([query('/json/version'), query('/json/list')]);
    browser = await connect(version.webSocketDebuggerUrl);
    page = await connect(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    const evaluate = async expression => {
      const response = await page.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      const error = response.exceptionDetails;
      if (error) throw Error(error.exception?.description || error.text);
      return response.result?.value;
    };
    const navigation = await page.send('Page.navigate', { url: studioURL });
    if (navigation.errorText) throw Error(navigation.errorText);
    await until(() => evaluate('window.FI?.automation?.version===1 && typeof window.FI?.automation?.exportEditableHTML==="function" && typeof window.FI?.automation?.audit==="function"').catch(() => false), 15000, 'A36 工具未就绪');
    return await action({ browser, page, evaluate, downloads });
  } finally {
    if (browser) await Promise.race([browser.send('Browser.close').catch(() => {}), delay(2000)]);
    page?.close();
    browser?.close();
    if (chrome) {
      await Promise.race([exited, delay(2000)]);
      if (chrome.exitCode === null) { chrome.kill(); await exited; }
    }
    await rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

async function verifyPngHeader(filePath) {
  const { open, stat } = await import('node:fs/promises');
  const header = Buffer.alloc(24), file = await open(filePath, 'r');
  try { await file.read(header, 0, header.length, 0); }
  finally { await file.close(); }
  if (header.toString('hex', 0, 8) !== '89504e470d0a1a0a' || header.toString('ascii', 12, 16) !== 'IHDR') {
    throw Error('导出文件缺少 PNG 文件头 ' + filePath);
  }
  const info = await stat(filePath);
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20), bytes: info.size };
}

async function ensureNotExists(targetPath, overwrite = false) {
  if (overwrite) return;
  const { access } = await import('node:fs/promises');
  try {
    await access(targetPath);
    throw Error('输出文件已存在 ' + targetPath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function parseFontArg(rawArg) {
  const raw = String(rawArg || '').trim();
  if (!raw) throw Error('--font 参数不能为空');
  // Support "FamilyName=/path/to/font.ttf" while preserving Windows drive letters
  const eqIdx = raw.indexOf('=');
  if (eqIdx > 1 && !/^[a-zA-Z]:[\\/]/.test(raw.slice(0, eqIdx + 2))) {
    const family = raw.slice(0, eqIdx).trim();
    const filePath = path.resolve(raw.slice(eqIdx + 1).trim());
    return { family, filePath };
  }
  const filePath = path.resolve(raw);
  const family = path.basename(filePath, path.extname(filePath)).replace(/["\\]/g, '').trim();
  return { family, filePath };
}

async function prepareFontEntries(fontSpecs = []) {
  const { access, readFile } = await import('node:fs/promises');
  const entries = [];
  for (const item of fontSpecs) {
    const parsed = typeof item === 'string' ? parseFontArg(item) : {
      family: String(item.family || path.basename(item.filePath, path.extname(item.filePath))).trim(),
      filePath: path.resolve(item.filePath)
    };
    await access(parsed.filePath, constants.R_OK);
    const ext = path.extname(parsed.filePath).toLowerCase();
    const mime = ext === '.otf' ? 'font/otf'
      : ext === '.woff2' ? 'font/woff2'
      : ext === '.woff' ? 'font/woff'
      : 'font/ttf';
    const buf = await readFile(parsed.filePath);
    entries.push({
      family: parsed.family,
      fileName: path.basename(parsed.filePath),
      dataUrl: 'data:' + mime + ';base64,' + buf.toString('base64')
    });
  }
  return entries;
}

async function loadCustomFontsInPage(evaluate, fontEntries) {
  const registered = [];
  for (const entry of fontEntries) {
    const res = await evaluate(`FI.automation.registerFont(${JSON.stringify(entry.family)}, ${JSON.stringify(entry.dataUrl)}, ${JSON.stringify(entry.fileName)})`);
    registered.push(res);
  }
  if (registered.length) {
    await evaluate('document.fonts.ready.then(() => true)');
  }
  return registered;
}

async function loadInputs(page, evaluate, inputs) {
  await evaluate("(()=>{const file=document.createElement('input');file.id='a36-agent-input';file.type='file';file.multiple=true;file.hidden=true;document.body.append(file);return true})()");
  const { root } = await page.send('DOM.getDocument');
  const { nodeId } = await page.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#a36-agent-input' });
  await page.send('DOM.setFileInputFiles', { nodeId, files: inputs });
  const loaded = await evaluate(`(async()=>{
    const control=document.getElementById('a36-agent-input');
    await FI.loadFiles(control.files);
    control.remove();
    return FI.automation.state().sources;
  })()`);
  if (!Array.isArray(loaded) || loaded.length !== inputs.length) {
    throw Error('无法读取全部输入图片');
  }
  return loaded;
}

async function downloadFromPage(downloads, downloadsMap, triggerExpression, label) {
  const seen = new Set(downloadsMap.keys());
  const meta = await triggerExpression();
  const completed = await until(() => {
    for (const [guid, ev] of downloadsMap.entries()) {
      if (seen.has(guid)) continue;
      if (ev.state === 'canceled') throw Error(label + ' 下载被取消');
      if (ev.state === 'completed') return ev;
    }
    return null;
  }, 90000, label + ' 下载未完成');
  return { path: path.join(downloads, completed.guid), meta };
}

export async function render(inputs, recipeFile, output, maxEdge, options = {}) {
  const { access, copyFile, readFile } = await import('node:fs/promises');
  const { fonts = [], overwrite = false } = options;
  if (path.extname(output).toLowerCase() !== '.png') throw Error('输出文件需要 .png 扩展名');
  for (const input of inputs) await access(input, constants.R_OK);
  await access(path.dirname(output), constants.W_OK);
  await ensureNotExists(output, overwrite);
  const fontEntries = await prepareFontEntries(fonts);
  const recipe = JSON.parse((await readFile(recipeFile, 'utf8')).replace(/^\uFEFF/, ''));
  return runStudio(async ({ browser, page, evaluate, downloads }) => {
    const downloadsMap = new Map();
    browser.on('Browser.downloadProgress', event => { downloadsMap.set(event.guid, event); });
    await browser.send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: downloads, eventsEnabled: true });
    await loadInputs(page, evaluate, inputs);
    const loadedFonts = await loadCustomFontsInPage(evaluate, fontEntries);
    const { path: rendered, meta: info } = await downloadFromPage(downloads, downloadsMap, () => evaluate(`(async()=>{
      const result=await FI.automation.apply(JSON.parse(${JSON.stringify(JSON.stringify(recipe))}));
      const blob=await FI.automation.renderPNG(${JSON.stringify(maxEdge ? { maxEdge } : {})});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='render.png';document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      return {layerIds:result.layerIds,layers:result.state.layers.length,bytes:blob.size};
    })()`), 'PNG');
    const pngInfo = await verifyPngHeader(rendered);
    await copyFile(rendered, output, overwrite ? 0 : constants.COPYFILE_EXCL);
    return {
      output,
      width: pngInfo.width,
      height: pngInfo.height,
      ...(loadedFonts.length ? { fonts: loadedFonts.map(f => f.family) } : {}),
      ...info
    };
  });
}

export async function audit(inputs, recipeFile, options = {}) {
  const { access, readFile } = await import('node:fs/promises');
  const { fonts = [] } = options;
  for (const input of inputs) await access(input, constants.R_OK);
  const fontEntries = await prepareFontEntries(fonts);
  const recipe = JSON.parse((await readFile(recipeFile, 'utf8')).replace(/^\uFEFF/, ''));
  return runStudio(async ({ page, evaluate }) => {
    await loadInputs(page, evaluate, inputs);
    await loadCustomFontsInPage(evaluate, fontEntries);
    return evaluate(`(async()=>{
      await FI.automation.apply(JSON.parse(${JSON.stringify(JSON.stringify(recipe))}));
      return FI.automation.audit();
    })()`);
  });
}

export async function deliver(inputs, recipeFile, outDir, options = {}) {
  const { access, copyFile, mkdir, readFile, stat, writeFile } = await import('node:fs/promises');
  const { name, compareMaxEdge = 2400, overwrite = false, fonts = [] } = options;
  for (const input of inputs) await access(input, constants.R_OK);
  await mkdir(outDir, { recursive: true });
  await access(outDir, constants.W_OK);
  const prefix = (name || path.basename(inputs[0], path.extname(inputs[0]))).trim();
  if (!prefix || /[<>:"/\\|?*]/.test(prefix)) throw Error('无效的输出前缀名 ' + prefix);

  const pngOut = path.join(outDir, prefix + '.png');
  const htmlOut = path.join(outDir, prefix + '.editable.html');
  const compareOut = path.join(outDir, prefix + '.compare.png');
  const recipeOut = path.join(outDir, prefix + '.recipe.json');
  for (const target of [pngOut, htmlOut, compareOut, recipeOut]) {
    await ensureNotExists(target, overwrite);
  }

  const fontEntries = await prepareFontEntries(fonts);
  const recipe = JSON.parse((await readFile(recipeFile, 'utf8')).replace(/^\uFEFF/, ''));
  const copyFlags = overwrite ? 0 : constants.COPYFILE_EXCL;

  return runStudio(async ({ browser, page, evaluate, downloads }) => {
    const downloadsMap = new Map();
    browser.on('Browser.downloadProgress', event => { downloadsMap.set(event.guid, event); });
    await browser.send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: downloads, eventsEnabled: true });

    const sources = await loadInputs(page, evaluate, inputs);
    const loadedFonts = await loadCustomFontsInPage(evaluate, fontEntries);
    const applied = await evaluate(`(async()=>{
      const res=await FI.automation.apply(JSON.parse(${JSON.stringify(JSON.stringify(recipe))}));
      return {
        layerIds:res.layerIds,
        state:res.state,
        exportedRecipe:FI.automation.exportRecipe(),
        audit:FI.automation.audit()
      };
    })()`);

    // 1. Original-resolution finished PNG
    const { path: rawPng } = await downloadFromPage(downloads, downloadsMap, () => evaluate(`(async()=>{
      const blob=await FI.automation.renderPNG();
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='final.png';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      return blob.size;
    })()`), '原尺寸成品 PNG');
    const finalPngMeta = await verifyPngHeader(rawPng);
    const canvasDims = applied.state.canvas;
    if (finalPngMeta.width !== canvasDims.w || finalPngMeta.height !== canvasDims.h) {
      throw Error('成品 PNG 尺寸不匹配文档尺寸：' + finalPngMeta.width + '×' + finalPngMeta.height + ' !== ' + canvasDims.w + '×' + canvasDims.h);
    }

    // 2. Offline double-click editable multi-layer HTML (slim bundle without demo assets, preserving #fi-ai-guide & embedded fonts)
    const { path: rawHtml } = await downloadFromPage(downloads, downloadsMap, () => evaluate(`(async()=>{
      const blob=await FI.automation.exportEditableHTML({title:${JSON.stringify(prefix)}});
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='editable.html';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      return blob.size;
    })()`), '可编辑单文件 HTML');
    const htmlContent = await readFile(rawHtml, 'utf8');
    if (!htmlContent.includes('id="fi-embedded-project"') || !htmlContent.includes('EDITORIAL A36')) {
      throw Error('可编辑 HTML 缺少内嵌工程或版本标识');
    }
    if (htmlContent.includes('data-fi-demo-assets')) {
      throw Error('可编辑 HTML 未剥离内置辞典演示缩略图区块');
    }
    if (!htmlContent.includes('id="fi-ai-guide"')) {
      throw Error('可编辑 HTML 缺少内嵌 AI 设计指引 (#fi-ai-guide)');
    }
    const htmlStat = await stat(rawHtml);

    // 3. Same-scale / aligned-framing Before-vs-After comparison PNG
    const { path: rawCompare } = await downloadFromPage(downloads, downloadsMap, () => evaluate(`(async()=>{
      const blob=await FI.automation.renderComparisonPNG({maxEdge:${JSON.stringify(compareMaxEdge)},title:${JSON.stringify(prefix)}});
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='compare.png';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      return blob.size;
    })()`), '前后对比图 PNG');
    const compareMeta = await verifyPngHeader(rawCompare);

    // 4. Re-runnable normalized Recipe JSON
    const recipeText = JSON.stringify(applied.exportedRecipe, null, 2) + '\n';

    await copyFile(rawPng, pngOut, copyFlags);
    await copyFile(rawHtml, htmlOut, copyFlags);
    await copyFile(rawCompare, compareOut, copyFlags);
    await writeFile(recipeOut, recipeText, { encoding: 'utf8', flag: overwrite ? 'w' : 'wx' });
    const recipeStat = await stat(recipeOut);

    const src0 = sources[0];
    const expanded = canvasDims.w !== src0.width || canvasDims.h !== src0.height;
    return {
      edition: 'A36',
      prefix,
      source: { path: inputs[0], width: src0.width, height: src0.height, totalSources: sources.length },
      ...(loadedFonts.length ? { fonts: loadedFonts.map(f => f.family) } : {}),
      canvas: {
        width: canvasDims.w,
        height: canvasDims.h,
        expanded,
        deltaWidth: canvasDims.w - src0.width,
        deltaHeight: canvasDims.h - src0.height
      },
      layers: applied.state.layers.length,
      activeLayers: applied.state.layers.filter(l => l.on).length,
      layerIds: applied.layerIds,
      audit: {
        lumaBalance: applied.audit.lumaBalance,
        thumbnail300: applied.audit.thumbnail300,
        verdictHints: applied.audit.verdictHints
      },
      files: {
        png: { path: pngOut, ...finalPngMeta },
        editableHtml: { path: htmlOut, bytes: htmlStat.size },
        comparePng: { path: compareOut, ...compareMeta },
        recipeJson: { path: recipeOut, bytes: recipeStat.size }
      }
    };
  });
}

const usage = [
  '用法',
  '  form-index-render-a36.mjs guide [--json]',
  '  form-index-render-a36.mjs playbooks [id] [--json]',
  '  form-index-render-a36.mjs catalog [关键词...]',
  '  form-index-render-a36.mjs describe <效果 key...>',
  '  form-index-render-a36.mjs audit <图片> <配方 JSON> [--source <附加图片>] [--font <[名称=]字体路径>]',
  '  form-index-render-a36.mjs render <图片> <配方 JSON> <输出 PNG> [--max-edge <整数>] [--source <附加图片>] [--font <[名称=]字体路径>] [--overwrite]',
  '  form-index-render-a36.mjs deliver <图片> <配方 JSON> <输出目录> [--name <前缀>] [--source <附加图片>] [--font <[名称=]字体路径>] [--compare-max-edge <整数>] [--overwrite]'
].join('\n');

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(cliFilePath);
if (isMain) {
  const [command, ...args] = process.argv.slice(2);
  try {
    if (!command || command === '--help' || command === '-h') {
      console.log(usage);
    } else if (command === 'guide') {
      const asJson = args.includes('--json');
      const unknown = args.filter(a => a !== '--json' && a !== '--md' && a !== '--markdown');
      if (unknown.length) throw Error(usage);
      if (asJson) console.log(JSON.stringify(fastGuide(), null, 2));
      else console.log(formatGuideMarkdown());
    } else if (command === 'playbooks' || command === 'playbook') {
      const asJson = args.includes('--json');
      const positional = args.filter(a => a !== '--json' && a !== '--md' && a !== '--markdown');
      if (positional.length > 1) throw Error(usage);
      const id = positional[0];
      if (asJson) console.log(JSON.stringify(fastPlaybooks(id), null, 2));
      else console.log(formatPlaybooksMarkdown(id));
    } else {
      let result;
      if (command === 'catalog') {
        result = await fastCatalog(args.join(' '));
      } else if (command === 'describe' && args.length >= 1) {
        result = args.length === 1
          ? await fastDescribe(args[0])
          : await Promise.all(args.map(k => fastDescribe(k)));
      } else if (command === 'audit' && args.length >= 2) {
        const inputs = [path.resolve(args[0])];
        const recipeFile = path.resolve(args[1]);
        const fonts = [];
        for (let i = 2; i < args.length; i++) {
          const flag = args[i];
          if (flag === '--source' && args[i + 1]) inputs.push(path.resolve(args[++i]));
          else if (flag === '--font' && args[i + 1]) fonts.push(args[++i]);
          else throw Error(usage);
        }
        result = await audit(inputs, recipeFile, { fonts });
      } else if (command === 'render' && args.length >= 3) {
        const inputs = [path.resolve(args[0])];
        const recipeFile = path.resolve(args[1]);
        const output = path.resolve(args[2]);
        let maxEdge;
        let overwrite = false;
        const fonts = [];
        for (let i = 3; i < args.length; i++) {
          const flag = args[i];
          if (flag === '--max-edge' && args[i + 1]) {
            maxEdge = Number(args[++i]);
            if (!Number.isInteger(maxEdge) || maxEdge < 1 || maxEdge > 12000) {
              throw Error('--max-edge 需要 1～12000 的整数');
            }
          } else if (flag === '--source' && args[i + 1]) {
            inputs.push(path.resolve(args[++i]));
          } else if (flag === '--font' && args[i + 1]) {
            fonts.push(args[++i]);
          } else if (flag === '--overwrite') {
            overwrite = true;
          } else throw Error(usage);
        }
        result = await render(inputs, recipeFile, output, maxEdge, { fonts, overwrite });
      } else if (command === 'deliver' && args.length >= 3) {
        const inputs = [path.resolve(args[0])];
        const recipeFile = path.resolve(args[1]);
        const outDir = path.resolve(args[2]);
        let name;
        let compareMaxEdge = 2400;
        let overwrite = false;
        const fonts = [];
        for (let i = 3; i < args.length; i++) {
          const flag = args[i];
          if (flag === '--name' && args[i + 1]) { name = args[++i]; }
          else if (flag === '--source' && args[i + 1]) { inputs.push(path.resolve(args[++i])); }
          else if (flag === '--font' && args[i + 1]) { fonts.push(args[++i]); }
          else if (flag === '--compare-max-edge' && args[i + 1]) {
            compareMaxEdge = Number(args[++i]);
            if (!Number.isInteger(compareMaxEdge) || compareMaxEdge < 480 || compareMaxEdge > 8192) {
              throw Error('--compare-max-edge 需要 480～8192 的整数');
            }
          } else if (flag === '--overwrite') { overwrite = true; }
          else throw Error(usage);
        }
        result = await deliver(inputs, recipeFile, outDir, { name, compareMaxEdge, overwrite, fonts });
      } else throw Error(usage);
      console.log(JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
