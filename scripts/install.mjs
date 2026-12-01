#!/usr/bin/env node
import { accessSync, constants as fsConstants, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createInterface, emitKeypressEvents } from 'node:readline';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ── Constants ────────────────────────────────────────────────────────────────

const VERSION = '0.1.0';
const REPO = 'MohamedAlsayed334/skillsbase';
const BRANCH = process.env.SKILLSBASE_BRANCH || 'main';
const RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}`;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Agent IDs accepted by `npx skills add -a` (skills CLI 1.9.x).
const VALID_AGENTS = [
  'aider-desk', 'amp', 'antigravity', 'antigravity-cli', 'astrbot', 'autohand-code',
  'augment', 'bob', 'claude-code', 'openclaw', 'cline', 'codearts-agent',
  'codebuddy', 'codemaker', 'codestudio', 'codex', 'command-code', 'continue',
  'cortex', 'crush', 'cursor', 'deepagents', 'devin', 'dexto', 'droid', 'eve',
  'firebender', 'forgecode', 'fx', 'gemini-cli', 'github-copilot', 'goose', 'grok',
  'hermes-agent', 'inference-sh', 'jazz', 'junie', 'iflow-cli', 'kilo', 'kimchi',
  'kimi-code-cli', 'kiro-cli', 'kode', 'lingma', 'loaf', 'mcpjam', 'minimax-code',
  'mistral-vibe', 'moxby', 'mux', 'opencode', 'openhands', 'ona', 'pi',
  'posit-assistant', 'qoder', 'qoder-cn', 'qwen-code', 'replit', 'reasonix',
  'rovodev', 'roo', 'sarvam-code', 'tabnine-cli', 'terramind', 'tinycloud',
  'trae', 'trae-cn', 'warp', 'windsurf', 'zed', 'zcode', 'zencoder', 'zenflow',
  'neovate', 'pochi', 'promptscript', 'adal', 'universal',
];

// Menu entries: binary on PATH OR known config directory => detected on this machine.
const AGENTS = [
  { id: 'claude-code', label: 'Claude Code', bins: ['claude'], dirs: ['$CLAUDE/'] },
  { id: 'opencode', label: 'OpenCode', bins: ['opencode'], dirs: ['$XDG/opencode'] },
  { id: 'codex', label: 'Codex', bins: ['codex'], dirs: ['$CODEX/'] },
  { id: 'pi', label: 'Pi', bins: ['pi'], dirs: ['~/.pi/agent'] },
  { id: 'gemini-cli', label: 'Gemini CLI', bins: ['gemini'], dirs: ['~/.gemini'] },
  { id: 'cline', label: 'Cline', bins: ['cline'], dirs: ['~/.cline'] },
  { id: 'cursor', label: 'Cursor', bins: ['cursor-agent', 'cursor'], dirs: ['~/.cursor'] },
  { id: 'github-copilot', label: 'GitHub Copilot', bins: ['copilot'], dirs: ['~/.copilot'] },
  { id: 'antigravity-cli', label: 'Antigravity CLI', bins: ['agy'], dirs: ['~/.gemini/antigravity-cli'] },
  { id: 'antigravity', label: 'Antigravity', bins: [], dirs: ['~/.gemini/antigravity'] },
  { id: 'grok', label: 'Grok Build', bins: ['grok'], dirs: ['~/.grok'] },
  { id: 'kimi-code-cli', label: 'Kimi Code CLI', bins: ['kimi'], dirs: ['~/.kimi-code', '~/.kimi'] },
  { id: 'qoder', label: 'Qoder', bins: ['qodercli'], dirs: ['~/.qoder'] },
  { id: 'warp', label: 'Warp', bins: ['oz'], dirs: ['~/.warp'] },
  { id: 'zed', label: 'Zed', bins: ['zed'], dirs: ['$XDG/zed'] },
  { id: 'windsurf', label: 'Windsurf', bins: [], dirs: ['~/.codeium/windsurf'] },
  { id: 'droid', label: 'Droid', bins: ['droid'], dirs: ['~/.factory'] },
  { id: 'kilo', label: 'Kilo Code', bins: ['kilo'], dirs: ['~/.kilo'] },
  { id: 'command-code', label: 'Command Code', bins: ['cmdc'], dirs: ['~/.commandcode'] },
  { id: 'minimax-code', label: 'MiniMax Code', bins: ['mcode'], dirs: ['~/.minimax'] },
  { id: 'mistral-vibe', label: 'Mistral Vibe', bins: ['vibe'], dirs: ['$XDG/vibe'] },
  { id: 'aider-desk', label: 'AiderDesk', bins: ['aider'], dirs: ['~/.aider-desk'] },
  { id: 'augment', label: 'Augment', bins: [], dirs: ['~/.augment'] },
  { id: 'continue', label: 'Continue', bins: [], dirs: ['~/.continue'] },
  { id: 'amp', label: 'Amp', bins: ['amp'], dirs: ['$XDG/amp'] },
  { id: 'fx', label: 'fx', bins: ['fx'], dirs: ['~/.fx'] },
  { id: 'roo', label: 'Roo Code', bins: [], dirs: ['~/.roo'] },
  { id: 'zcode', label: 'ZCode', bins: ['zcode'], dirs: ['~/.zcode'] },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const dim = (s) => `\x1b[2m${s}\x1b[22m`;
const bold = (s) => `\x1b[1m${s}\x1b[22m`;
const green = (s) => `\x1b[32m${s}\x1b[39m`;
const cyan = (s) => `\x1b[36m${s}\x1b[39m`;
const yellow = (s) => `\x1b[33m${s}\x1b[39m`;
const red = (s) => `\x1b[31m${s}\x1b[39m`;

function expand(p) {
  if (p.startsWith('~/')) return join(homedir(), p.slice(2));
  if (p === '~') return homedir();
  if (p.startsWith('$XDG')) return join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), p.slice(4).replace(/^\//, ''));
  if (p.startsWith('$CLAUDE')) return process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
  if (p.startsWith('$CODEX')) return process.env.CODEX_HOME || join(homedir(), '.codex');
  return p;
}

function findBinary(name) {
  const pathValue = process.env.PATH || process.env.Path || '';
  const separator = process.platform === 'win32' ? ';' : ':';
  const extensions = process.platform === 'win32' ? ['', '.exe', '.cmd', '.bat'] : [''];
  for (const entry of pathValue.split(separator)) {
    if (!entry) continue;
    for (const ext of extensions) {
      const candidate = resolve(entry.replace(/^"(.*)"$/, '$1'), name + ext);
      try {
        accessSync(candidate, fsConstants.X_OK);
        if (statSync(candidate).isFile()) return candidate;
      } catch { /* not this entry */ }
    }
  }
  return null;
}

function detectAgents() {
  return AGENTS.filter((a) => a.bins.some((b) => findBinary(b)) || a.dirs.some((d) => existsSync(expand(d))));
}

// ── Manifest & Workflow loading ──────────────────────────────────────────────

async function loadRemoteText(path) {
  try {
    const response = await fetch(`${RAW}/${path}`, { signal: AbortSignal.timeout(6000) });
    if (response.ok) return await response.text();
  } catch { /* fall through */ }
  return null;
}

async function loadManifest(name, offline) {
  if (!offline) {
    const remote = await loadRemoteText(`manifests/${name}`);
    if (remote) return remote;
  }
  const local = join(ROOT, 'manifests', name);
  if (existsSync(local)) return readFileSync(local, 'utf8');
  throw new Error(`Could not load ${name}: remote fetch failed and no local copy at ${local}`);
}

function parseManifest(text, name) {
  const entries = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('cmd:')) {
      const command = line.slice(4).trim();
      if (command) entries.push({ kind: 'cmd', command, label: command, from: name });
      continue;
    }
    const [source, filter] = line.split('#').map((s) => s.trim());
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(source)) {
      console.error(`Skipping invalid line in ${name}: ${line}`);
      continue;
    }
    entries.push({ kind: 'skills', source, filter: filter || null, label: source, from: name });
  }
  return entries;
}

function loadLocalSkills() {
  const skillsDir = join(ROOT, 'skills');
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(skillsDir, d.name, 'SKILL.md')))
    .map((d) => {
      const content = readFileSync(join(skillsDir, d.name, 'SKILL.md'), 'utf8');
      const descMatch = content.match(/^description:\s*["']?(.+?)["']?\s*$/m);
      return { name: d.name, description: descMatch ? descMatch[1] : '', path: join(skillsDir, d.name) };
    });
}

function loadWorkflows() {
  const workflowsDir = join(ROOT, 'workflows');
  if (!existsSync(workflowsDir)) return [];
  return readdirSync(workflowsDir, { withFileTypes: true })
    .filter((f) => f.isFile() && (f.name.endsWith('.yml') || f.name.endsWith('.yaml')))
    .map((f) => {
      const content = readFileSync(join(workflowsDir, f.name), 'utf8');
      const nameMatch = content.match(/^name:\s*(.+)$/m);
      const descMatch = content.match(/^description:\s*(.+)$/m);
      const sources = [];
      let inSources = false;
      for (const line of content.split(/\r?\n/)) {
        if (/^sources:\s*$/.test(line.trim())) { inSources = true; continue; }
        if (inSources) {
          const m = line.match(/^\s*-\s+(.+)$/);
          if (m) sources.push(m[1].trim());
          else if (line.trim() && !line.trim().startsWith('#')) inSources = false;
        }
      }
      return {
        file: f.name,
        name: nameMatch ? nameMatch[1].trim() : f.name.replace(/\.ya?ml$/, ''),
        description: descMatch ? descMatch[1].trim() : '',
        sources,
      };
    })
    .filter((w) => w.sources.length > 0);
}

function loadSnippets() {
  const snippetsDir = join(ROOT, 'snippets');
  if (!existsSync(snippetsDir)) return [];
  return readdirSync(snippetsDir, { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith('.md'))
    .map((f) => {
      const raw = readFileSync(join(snippetsDir, f.name), 'utf8');
      const titleMatch = raw.match(/^#\s+(.+)$/m);
      const sepIndex = raw.indexOf('\n---');
      const body = (sepIndex !== -1 ? raw.slice(sepIndex + 4) : raw).trim();
      return {
        file: f.name,
        name: f.name.replace(/\.md$/, ''),
        title: titleMatch ? titleMatch[1].trim() : f.name,
        body,
      };
    })
    .filter((s) => s.body.length > 0);
}

// ── Interactive UI components ────────────────────────────────────────────────

function truncate(text, maxLen) {
  if (maxLen <= 0) return '';
  if (text.length <= maxLen) return text;
  return maxLen <= 1 ? text.slice(0, maxLen) : `${text.slice(0, maxLen - 1)}…`;
}

function interactiveMenu({ title, hint, items, multi = false }) {
  return new Promise((done) => {
    if (!items.length) { done(multi ? [] : null); return; }
    let cursor = 0;
    let scrollOffset = 0;
    let lastLines = 0;
    const write = (text) => process.stdout.write(text);

    const render = (first) => {
      const cols = Math.max(30, (process.stdout.columns || 80) - 1);
      const rows = process.stdout.rows || 24;
      const maxVisible = Math.max(4, Math.min(items.length, rows - 5));

      if (cursor < scrollOffset) scrollOffset = cursor;
      else if (cursor >= scrollOffset + maxVisible) scrollOffset = cursor - maxVisible + 1;

      const visible = items.slice(scrollOffset, scrollOffset + maxVisible);
      const hasAbove = scrollOffset > 0;
      const hasBelow = scrollOffset + maxVisible < items.length;

      if (!first && lastLines > 0) write(`\x1b[${lastLines}A\r`);
      write('\x1b[?25l');

      const lines = [];
      const countText = multi ? ` (${items.filter((i) => i.selected).length} selected)` : '';
      const titleWithCount = `${title}${countText}`;
      const headerText = truncate(`${titleWithCount} ${hint}`, cols);
      const titlePart = titleWithCount.slice(0, cols);
      const hintPart = headerText.slice(titlePart.length);
      lines.push('');
      lines.push(`${bold(titlePart)}${dim(hintPart)}`);

      if (hasAbove) lines.push(dim(`  ↑ ${scrollOffset} more above`));

      visible.forEach((item, idx) => {
        const i = scrollOffset + idx;
        const isCurrent = i === cursor;
        const pointer = isCurrent ? cyan('❯') : ' ';
        const mark = multi
          ? (item.selected ? green('●') : dim('○'))
          : (isCurrent ? green('●') : dim('○'));
        // Prefix is "❯ ● " = 4 visible columns
        const remaining = cols - 4;
        const rawLabel = String(item.label ?? '');
        const rawExtra = multi
          ? (item.tag ? ` ${item.tag}` : '')
          : (item.description ? ` — ${item.description}` : '');
        const labelPart = truncate(rawLabel, remaining);
        const extraPart = truncate(rawExtra, Math.max(0, remaining - labelPart.length));
        lines.push(`${pointer} ${mark} ${labelPart}${dim(extraPart)}`);
      });

      if (hasBelow) lines.push(dim(`  ↓ ${items.length - scrollOffset - maxVisible} more below`));

      for (const line of lines) write(`\x1b[2K${line}\n`);
      write('\x1b[J\x1b[?25h');
      lastLines = lines.length;
    };

    const cleanup = () => {
      process.stdin.removeListener('keypress', onKey);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      process.stdin.pause();
    };

    const onKey = (_str, key) => {
      if (!key) return;
      if (key.name === 'up') cursor = (cursor - 1 + items.length) % items.length;
      else if (key.name === 'down') cursor = (cursor + 1) % items.length;
      else if (multi && key.name === 'space') items[cursor].selected = !items[cursor].selected;
      else if (multi && key.name === 'a') {
        const selectAll = items.some((item) => !item.selected);
        items.forEach((item) => { item.selected = selectAll; });
      } else if (key.name === 'return' || key.name === 'enter') {
        cleanup();
        done(multi ? items.filter((item) => item.selected) : items[cursor]);
        return;
      } else if (key.name === 'escape' || (key.ctrl && key.name === 'c')) {
        cleanup();
        process.exit(130);
      }
      render(false);
    };

    emitKeypressEvents(process.stdin);
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('keypress', onKey);
    render(true);
  });
}

function checkboxMenu(title, items) {
  return interactiveMenu({
    title,
    hint: '(↑↓ move, space toggle, a toggle all, enter confirm)',
    items,
    multi: true,
  });
}

function radioMenu(title, items) {
  return interactiveMenu({
    title,
    hint: '(↑↓ move, enter select)',
    items,
    multi: false,
  });
}

// ── Agent selection ──────────────────────────────────────────────────────────

async function chooseAgents(detected) {
  const detectedIds = new Set(detected.map((a) => a.id));
  const items = AGENTS.map((a) => ({
    id: a.id,
    label: a.label.padEnd(20),
    tag: detectedIds.has(a.id) ? 'detected' : '',
    selected: detectedIds.has(a.id),
  }));
  const selected = await checkboxMenu('Select agents to install to:', items);
  return selected.map((item) => item.id);
}

async function chooseScope() {
  const choice = await radioMenu('Install scope:', [
    { label: 'Global', description: '~/.agents/skills — available everywhere', value: 'global' },
    { label: 'Local', description: 'current project only', value: 'local' },
  ]);
  return choice.value;
}

// ── Build & run install commands ─────────────────────────────────────────────

function buildInstallCommands(sources, agents, scope) {
  return sources.map((entry) => {
    if (entry.kind === 'cmd') {
      return { label: entry.command, command: entry.command, args: [], shell: true };
    }
    const args = ['--yes', 'skills@latest', 'add', entry.source];
    if (scope === 'global') args.push('-g');
    if (entry.filter) {
      for (const skill of entry.filter.split(',').map((s) => s.trim()).filter(Boolean)) args.push('-s', skill);
    } else {
      args.push('--skill', '*');
    }
    for (const agent of agents) args.push('-a', agent);
    args.push('-y');
    return {
      label: `${entry.source}${entry.filter ? ` (${entry.filter})` : ''}`,
      command: 'npx',
      args,
      shell: false,
    };
  });
}

function runCommands(commands, dryRun) {
  if (dryRun) {
    for (const item of commands) console.log(dim(item.shell ? item.command : [item.command, ...item.args].join(' ')));
    return { ok: commands.length, failed: 0 };
  }
  let ok = 0;
  let failed = 0;
  for (const item of commands) {
    console.log(`\n${cyan('→')} ${item.label}`);
    const result = spawnSync(item.command, item.args, { stdio: 'inherit', shell: item.shell });
    if (result.error || result.status !== 0) {
      failed++;
      console.error(red(`  ✗ failed: ${result.error ? result.error.message : `exit ${result.status}`}`));
    } else {
      ok++;
      console.log(green(`  ✓ done`));
    }
  }
  return { ok, failed };
}

// ── The 4 flows ──────────────────────────────────────────────────────────────

async function flowMySkills(detected, dryRun) {
  const skills = loadLocalSkills();
  if (!skills.length) {
    console.log(yellow('\nNo custom skills found in skills/ folder.'));
    return;
  }

  const items = skills.map((s) => ({
    label: s.name.padEnd(30),
    tag: s.description,
    selected: true,
    source: REPO,
    filter: s.name,
  }));

  const selected = await checkboxMenu('Select your custom skills to install:', items);
  if (!selected.length) { console.log(dim('Nothing selected.')); return; }

  const agents = await chooseAgents(detected);
  if (!agents.length) { console.log(red('No agents selected.')); return; }

  const scope = await chooseScope();

  const entries = selected.map((s) => ({ kind: 'skills', source: s.source, filter: s.filter, label: s.filter }));
  const commands = buildInstallCommands(entries, agents, scope);
  const { ok, failed } = runCommands(commands, dryRun);
  console.log(`\n${ok ? green(`✓ ${ok} installed`) : ''}${failed ? red(` ✗ ${failed} failed`) : ''}`);
  if (failed) process.exitCode = 1;
}

async function flowCuratedCollections(detected, offline, dryRun) {
  let entries;
  try {
    const text = await loadManifest('skills.txt', offline);
    entries = parseManifest(text, 'skills.txt');
  } catch (error) {
    console.error(red(error.message));
    process.exitCode = 1;
    return;
  }

  if (!entries.length) {
    console.log(yellow('\nNo entries in manifests/skills.txt.'));
    return;
  }

  const items = entries.map((e) => ({
    label: e.label,
    tag: e.filter ? `only: ${e.filter}` : e.kind === 'cmd' ? 'shell command' : 'all skills',
    selected: true,
    entry: e,
  }));

  const selected = await checkboxMenu('Select curated skill sources to install:', items);
  if (!selected.length) { console.log(dim('Nothing selected.')); return; }

  const agents = await chooseAgents(detected);
  if (!agents.length) { console.log(red('No agents selected.')); return; }

  const scope = await chooseScope();

  const commands = buildInstallCommands(selected.map((s) => s.entry), agents, scope);
  const { ok, failed } = runCommands(commands, dryRun);
  console.log(`\n${ok ? green(`✓ ${ok} installed`) : ''}${failed ? red(` ✗ ${failed} failed`) : ''}`);
  if (failed) process.exitCode = 1;
}

async function flowWorkflowBundles(detected, dryRun) {
  const workflows = loadWorkflows();
  if (!workflows.length) {
    console.log(yellow('\nNo workflow bundles found in workflows/ folder.'));
    return;
  }

  const items = workflows.map((w) => ({
    label: w.name,
    description: `${w.sources.length} sources — ${w.description}`,
    value: w,
  }));

  const selected = await radioMenu('Select a workflow bundle to install:', items);
  if (!selected) return;

  const workflow = selected.value;
  console.log(`\n${bold(workflow.name)}`);
  console.log(dim(`Sources: ${workflow.sources.join(', ')}`));

  const agents = await chooseAgents(detected);
  if (!agents.length) { console.log(red('No agents selected.')); return; }

  const scope = await chooseScope();

  const entries = workflow.sources.map((s) => ({ kind: 'skills', source: s, filter: null, label: s }));
  const commands = buildInstallCommands(entries, agents, scope);
  const { ok, failed } = runCommands(commands, dryRun);
  console.log(`\n${ok ? green(`✓ ${ok} installed`) : ''}${failed ? red(` ✗ ${failed} failed`) : ''}`);
  if (failed) process.exitCode = 1;
}

async function flowTrySkills(detected, offline, dryRun) {
  let entries;
  try {
    const text = await loadManifest('try-skills.txt', offline);
    entries = parseManifest(text, 'try-skills.txt');
  } catch (error) {
    console.error(red(error.message));
    process.exitCode = 1;
    return;
  }

  if (!entries.length) {
    console.log(yellow('\nNo entries in manifests/try-skills.txt.'));
    return;
  }

  // Enrich labels with comments from the original file for better descriptions
  const items = entries.map((e) => ({
    label: e.label,
    tag: e.kind === 'cmd' ? 'shell command' : 'skill source',
    selected: false,
    entry: e,
  }));

  const selected = await checkboxMenu('Select experimental skills to try:', items);
  if (!selected.length) { console.log(dim('Nothing selected.')); return; }

  const agents = await chooseAgents(detected);
  if (!agents.length) { console.log(red('No agents selected.')); return; }

  const scope = await chooseScope();

  const commands = buildInstallCommands(selected.map((s) => s.entry), agents, scope);
  const { ok, failed } = runCommands(commands, dryRun);
  console.log(`\n${ok ? green(`✓ ${ok} installed`) : ''}${failed ? red(` ✗ ${failed} failed`) : ''}`);
  if (failed) process.exitCode = 1;
}

async function flowSnippets(dryRun) {
  const snippets = loadSnippets();
  if (!snippets.length) {
    console.log(yellow('\nNo snippets found in snippets/ folder.'));
    return;
  }

  const items = snippets.map((s) => ({
    label: s.name.padEnd(26),
    tag: s.title,
    selected: true,
    snippet: s,
  }));

  const selected = await checkboxMenu('Select snippets:', items);
  if (!selected.length) { console.log(dim('Nothing selected.')); return; }

  const target = await radioMenu('How would you like to use them?', [
    { label: 'Append to ./AGENTS.md', description: 'in current directory', value: 'append' },
    { label: 'Print to terminal', description: 'for copy-paste', value: 'print' },
  ]);

  if (target.value === 'print') {
    for (const { snippet } of selected) {
      console.log(`\n${bold(`── ${snippet.file} ──`)}\n\n${snippet.body}`);
    }
    return;
  }

  const agentsPath = resolve(process.cwd(), 'AGENTS.md');
  const existing = existsSync(agentsPath) ? readFileSync(agentsPath, 'utf8') : '';
  const toAppend = [];

  for (const { snippet } of selected) {
    const firstHeading = snippet.body.match(/^#{1,3}\s+.+$/m)?.[0];
    if (firstHeading && existing.includes(firstHeading)) {
      console.log(yellow(`  ↷ Skipped ${snippet.file} (already in AGENTS.md)`));
      continue;
    }
    toAppend.push(snippet);
  }

  if (!toAppend.length) return;

  if (dryRun) {
    console.log(dim(`\n[dry-run] Would append ${toAppend.map((s) => s.file).join(', ')} to ${agentsPath}`));
    return;
  }

  const separator = existing && !existing.endsWith('\n\n') ? (existing.endsWith('\n') ? '\n' : '\n\n') : '';
  const addition = toAppend.map((s) => s.body).join('\n\n') + '\n';
  writeFileSync(agentsPath, existing + separator + addition, 'utf8');
  console.log(green(`\n✓ Added ${toAppend.length} snippet(s) to ${agentsPath}`));
}

// ── CLI args (kept for scripting / CI use) ───────────────────────────────────

function parseArgs(argv) {
  const opts = { help: false, version: false, list: false, dryRun: false, offline: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--list') opts.list = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--offline') opts.offline = true;
    else {
      console.error(red(`Unknown option: ${arg}`));
      return null;
    }
  }
  return opts;
}

function printHelp() {
  console.log(`${bold('skillsbase')} v${VERSION} — your portable skill collection

${bold('Usage:')}
  npx skillsbase                        Interactive menu
  npx skillsbase --dry-run              Preview commands without running
  npx skillsbase --list                 Show all manifest entries
  npx skillsbase --offline              Use local manifests (no network)

  curl -fsSL ${RAW}/install.sh | bash   One-liner install
  npx github:${REPO}                    Run from GitHub directly

${bold('Options:')}
  --list        Show all manifest and workflow entries, then exit
  --dry-run     Print commands without running them
  --offline     Read local manifests instead of fetching from GitHub
  --version     Show version
  --help, -h    Show this help
`);
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major < 18) {
    console.error(red('Node.js 18 or newer is required (this installer uses fetch).'));
    process.exit(1);
  }

  const opts = parseArgs(process.argv.slice(2));
  if (!opts) { process.exitCode = 2; return; }
  if (opts.version) { console.log(VERSION); return; }
  if (opts.help) { printHelp(); return; }

  if (opts.list) {
    console.log(bold('\n── manifests/skills.txt ──'));
    try {
      const text = await loadManifest('skills.txt', opts.offline);
      const entries = parseManifest(text, 'skills.txt');
      for (const e of entries) console.log(e.kind === 'cmd' ? `  cmd: ${e.command}` : `  ${e.source}${e.filter ? ` # ${e.filter}` : ''}`);
      console.log(dim(`  ${entries.length} entries`));
    } catch (err) { console.error(red(err.message)); }

    console.log(bold('\n── manifests/try-skills.txt ──'));
    try {
      const text = await loadManifest('try-skills.txt', opts.offline);
      const entries = parseManifest(text, 'try-skills.txt');
      for (const e of entries) console.log(e.kind === 'cmd' ? `  cmd: ${e.command}` : `  ${e.source}${e.filter ? ` # ${e.filter}` : ''}`);
      console.log(dim(`  ${entries.length} entries`));
    } catch (err) { console.error(red(err.message)); }

    console.log(bold('\n── skills/ ──'));
    const skills = loadLocalSkills();
    for (const s of skills) console.log(`  ${s.name}${s.description ? dim(` — ${s.description}`) : ''}`);
    console.log(dim(`  ${skills.length} custom skills`));

    console.log(bold('\n── workflows/ ──'));
    const workflows = loadWorkflows();
    for (const w of workflows) console.log(`  ${w.name} ${dim(`(${w.sources.length} sources)`)}`);
    console.log(dim(`  ${workflows.length} workflow bundles`));

    console.log(bold('\n── snippets/ ──'));
    const snippets = loadSnippets();
    for (const s of snippets) console.log(`  ${s.name}${s.title ? dim(` — ${s.title}`) : ''}`);
    console.log(dim(`  ${snippets.length} snippets`));
    return;
  }

  // Interactive mode
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error(red('Interactive mode requires a terminal. Use --help to see scripting options.'));
    process.exitCode = 1;
    return;
  }

  const titleLine = `skillsbase v${VERSION}`;
  const subLine = 'Your portable skill collection';
  const boxWidth = Math.max(titleLine.length, subLine.length) + 4;
  console.log(`
${bold(`╭${'─'.repeat(boxWidth)}╮`)}
${bold('│')}  ${cyan('skillsbase')} v${VERSION}${' '.repeat(boxWidth - 2 - titleLine.length)}${bold('│')}
${bold('│')}  ${dim(subLine)}${' '.repeat(boxWidth - 2 - subLine.length)}${bold('│')}
${bold(`╰${'─'.repeat(boxWidth)}╯`)}
`);

  const detected = detectAgents();
  console.log(`${dim('Detected agents:')} ${detected.length ? detected.map((a) => a.id).join(', ') : 'none'}\n`);

  const mainChoice = await radioMenu('What would you like to do?', [
    { label: 'Install my custom skills', description: 'from skills/ folder', value: 'my-skills' },
    { label: 'Install curated collections', description: 'from manifests/skills.txt', value: 'curated' },
    { label: 'Install a workflow bundle', description: 'preset combos from workflows/', value: 'workflows' },
    { label: 'Try experimental skills', description: 'from manifests/try-skills.txt', value: 'try' },
    { label: 'Install AGENTS.md snippets', description: 'from snippets/ folder', value: 'snippets' },
  ]);

  switch (mainChoice.value) {
    case 'my-skills':
      await flowMySkills(detected, opts.dryRun);
      break;
    case 'curated':
      await flowCuratedCollections(detected, opts.offline, opts.dryRun);
      break;
    case 'workflows':
      await flowWorkflowBundles(detected, opts.dryRun);
      break;
    case 'try':
      await flowTrySkills(detected, opts.offline, opts.dryRun);
      break;
    case 'snippets':
      await flowSnippets(opts.dryRun);
      break;
  }
}

main().catch((error) => {
  console.error(red(error.message));
  process.exitCode = 1;
});
