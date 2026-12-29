import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const home = os.homedir();

const targetArg = process.argv[2] || '--all';

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

// 1. Install into Antigravity (~/.gemini/config/plugins/motion-director)
if (targetArg === '--all' || targetArg === '--antigravity') {
  const agyPluginDir = path.join(home, '.gemini', 'config', 'plugins', 'motion-director');
  fs.mkdirSync(agyPluginDir, { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'plugin.json'),
    path.join(agyPluginDir, 'plugin.json')
  );
  copyDirRecursive(path.join(REPO_ROOT, 'assets'), path.join(agyPluginDir, 'assets'));
  copyDirRecursive(path.join(REPO_ROOT, 'rules'), path.join(agyPluginDir, 'rules'));
  copyDirRecursive(path.join(REPO_ROOT, 'skills'), path.join(agyPluginDir, 'skills'));

  // Write lightweight engine pointer so scripts resolve Remotion engine & node_modules without duplicating 200MB
  fs.writeFileSync(
    path.join(agyPluginDir, 'skills', 'motion-director', '.engine-root'),
    REPO_ROOT,
    'utf-8'
  );
  console.log(`✓ Installed Antigravity plugin -> ${agyPluginDir}`);
}

// 2. Optional: Install into Claude Code (~/.claude/skills/motion-director)
if (targetArg === '--claude' || (targetArg === '--all' && fs.existsSync(path.join(home, '.claude')))) {
  const claudeSkillDir = path.join(home, '.claude', 'skills', 'motion-director');
  copyDirRecursive(path.join(REPO_ROOT, 'skills', 'motion-director'), claudeSkillDir);
  fs.writeFileSync(path.join(claudeSkillDir, '.engine-root'), REPO_ROOT, 'utf-8');
  console.log(`✓ Installed Claude Code skill -> ${claudeSkillDir}`);
}

// 3. Optional: Install into Cursor (~/.cursor/skills/motion-director)
if (targetArg === '--cursor' || (targetArg === '--all' && fs.existsSync(path.join(home, '.cursor')))) {
  const cursorSkillDir = path.join(home, '.cursor', 'skills', 'motion-director');
  copyDirRecursive(path.join(REPO_ROOT, 'skills', 'motion-director'), cursorSkillDir);
  fs.writeFileSync(path.join(cursorSkillDir, '.engine-root'), REPO_ROOT, 'utf-8');
  console.log(`✓ Installed Cursor skill -> ${cursorSkillDir}`);
}
