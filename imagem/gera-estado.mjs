// Liga o Linux uma vez (sem tela), espera o prompt do aluno e salva o estado da memória.
// Uso: node gera-estado.mjs <pasta-site>
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { createRequire } from "node:module";

const SITE = path.resolve(process.argv[2]);
const require = createRequire(import.meta.url);
const { V86 } = require(path.join(SITE, "lib/libv86.js"));

const emu = new V86({
  wasm_path: path.join(SITE, "lib/v86.wasm"),
  bios: { url: path.join(SITE, "lib/seabios.bin") },
  vga_bios: { url: path.join(SITE, "lib/vgabios.bin") },
  autostart: true,
  memory_size: 256 * 1024 * 1024,
  vga_memory_size: 2 * 1024 * 1024,
  bzimage_initrd_from_filesystem: true,
  uart1: true,
  cmdline: "rw init=/bin/systemd root=host9p console=ttyS0 spectre_v2=off pti=off init_on_free=on quiet loglevel=3",
  filesystem: {
    basefs: { url: path.join(SITE, "img/fs.json") },
    baseurl: path.join(SITE, "img/fs/"),
  },
  screen_dummy: true,
});

const t0 = Date.now();
let txt = "", fase = 0;
emu.add_listener("serial0-output-byte", b => {
  const c = String.fromCharCode(b); process.stdout.write(c); txt += c;
  if (fase === 0 && /aluno@srv-novabyte:~\$ $/.test(txt.slice(-300).replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, ""))) {
    fase = 1;
    console.error(`\n[boot em ${((Date.now() - t0) / 1000).toFixed(0)} s]`);
    setTimeout(() => emu.serial0_send("sync; clear\n"), 4000);
    setTimeout(() => {
      emu.save_state().then(s => {
        const buf = Buffer.from(new Uint8Array(s));
        const out = path.join(SITE, "img/estado.bin.zst");
        fs.writeFileSync(out, zlib.zstdCompressSync(buf, { params: { [zlib.constants.ZSTD_c_compressionLevel]: 19 } }));
        console.error(`[estado salvo: ${(buf.length / 1e6).toFixed(0)} MB -> ${(fs.statSync(out).size / 1e6).toFixed(1)} MB]`);
        emu.stop(); process.exit(0);
      });
    }, 12000);
  }
});
setTimeout(() => { console.error("\n[tempo esgotado]"); process.exit(1); }, 15 * 60 * 1000);
