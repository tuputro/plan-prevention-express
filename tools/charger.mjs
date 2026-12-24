/* Charge les fichiers de données et de document dans Node (pour les pages générées et les contrôles). */
import fs from 'node:fs'; import vm from 'node:vm';
export function charger(...fichiers) {
  const x = { console, Intl, Date, Math, JSON, CompressionStream: globalThis.CompressionStream, Response: globalThis.Response, Blob: globalThis.Blob, atob, btoa }; x.window = x; x.globalThis = x; vm.createContext(x);
  for (const f of fichiers) vm.runInContext(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), x, { filename: f });
  return x;
}
