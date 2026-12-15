// Installs the WebAssembly build of the Astro compiler for Windows machines where
// Smart App Control / Application Control blocks the native .node binary.
//
// A plain `npm install` skips this package because it declares `cpu: wasm32`, so we
// fetch the tarball with `npm pack` and unpack it into node_modules ourselves.
// Run it again after any `npm install` / `npm ci`, which removes it.
import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const PKG = '@astrojs/compiler-binding-wasm32-wasi@0.6.0';
const dest = resolve('node_modules', '@astrojs', 'compiler-binding-wasm32-wasi');

console.log('Installing @napi-rs/wasm-runtime …');
execSync('npm install --no-save --force @napi-rs/wasm-runtime', { stdio: 'inherit' });

const tmp = mkdtempSync(join(tmpdir(), 'astro-wasm-'));
try {
  console.log(`Fetching ${PKG} …`);
  const out = execSync(`npm pack ${PKG} --silent`, { cwd: tmp, encoding: 'utf8' });
  const tarball = out.trim().split(/\r?\n/).pop();
  // Relative file name + cwd: Windows tar reads "C:" in a path as a remote host.
  execSync(`tar -xzf "${tarball}"`, { cwd: tmp });
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(tmp, 'package'), dest, { recursive: true });
  console.log(`Done: ${dest}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
