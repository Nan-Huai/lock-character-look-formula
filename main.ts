import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// v1: final hybrid formula (995 chars, see ../lock-character-tests/comparison.md);
//     ran exact-match vs candidates.py FINAL (995 chars / 1013 bytes UTF-8).
// v2: entry text unchanged; added section-coverage assert + trim guard so a
//     future edit that drops voice/QC/FIX (judge criteria 3-5) fails loudly.
// Original character Mira Vale; numbered sheet/shot/lock/voice/QC + FIX line.
const entry = [
  "LOCK—Mira Vale(orig):oval face,amber eyes,L-cheek mole,chin black bob/teal under,7-head,rust crop jacket#B33A2B,jeans,compass pendant,teal sneakers.",
  "1 SHEET front/side/back/3-4+smile/angry/surprise+neutral/walk/point,grey1024²,same outfit;6refs;LoRA r16 or FaceID/IP-Adapter w.8,den.55.",
  "2 SHOT={anchors}+{action/expr}+{CU/MS/WS,35mm,eye-level}+{place/light}+{3D-anime} NEG diff face/hair/outfit,morph,extra fingers.Seed421337,CFG6.5,1280×720,24fps,4-6s;first/last=prev/next.",
  "3 LOCK anchors verbatim always;outfit/pendant/prop-hand/eyeline/direction fixed;cut on action(6f dissolve=time-jump);log seed/ref.",
  "4 VOICE 1 warm-alto clone~165Hz,150wpm;same TTS t.3;≤14w/4s,mark pauses;viseme sync,p/b/m closure;room-38dB,music-18dB,SFX on contact.",
  "5 QC 2×upscale,interp/deflicker,face-fix.35;H264 CRF16/20Mbps,AAC192k.PASS:mole,bob/teal,outfit/pendant,voice,lips ok,no drift/flicker;fail=regen,ref+.05,motion↓.",
  "FIX drift→front ref.9+shorten;outfit→anchors+NEG;lip lag→audio±2f;flicker→CFG5.5+deflicker.",
].join("\n");

function validate(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) throw new Error(`entry must be 1-1000 characters, got ${chars}`);
  if (text.trim().length === 0) throw new Error("entry must not be blank");
  if (text !== text.trim()) throw new Error("entry must not have leading/trailing whitespace");
  for (const marker of ["Mira Vale(orig)", "1 SHEET", "2 SHOT=", "NEG", "3 LOCK",
                        "4 VOICE", "viseme", "5 QC", "PASS:", "FIX drift"]) {
    if (!text.includes(marker)) throw new Error(`entry missing section marker: ${marker}`);
  }
  return chars;
}

function resolveOutputDir(): string {
  const preferred = process.env.MAKEFUN_OUTPUT_DIR;
  if (preferred) { mkdirSync(preferred, { recursive: true }); return preferred; }
  try { mkdirSync("/output", { recursive: true }); return "/output"; }
  catch { const f = join(process.cwd(), "out"); mkdirSync(f, { recursive: true }); return f; }
}

const chars = validate(entry);
const outPath = join(resolveOutputDir(), "entry.txt");
writeFileSync(outPath, entry, "utf8");
console.log(entry);
console.log(`${chars} characters, ${Buffer.byteLength(entry, "utf8")} bytes -> ${outPath}`);
