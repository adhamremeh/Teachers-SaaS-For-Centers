/**
 * Generates small sample files for the seed (no committed binaries).
 * Each helper returns { body: Buffer, contentType }.
 */

const esc = (s) => String(s).replace(/[()\\]/g, "\\$&");

/** Minimal valid one-page PDF (Helvetica text only, ASCII). */
function makePdf(title, lines) {
  const text = [title, "", ...lines].map((l) => String(l).replace(/[^\x20-\x7e]/g, "?"));
  const content =
    "BT /F1 16 Tf 56 780 Td 22 TL\n" +
    text.map((l, i) => `${i === 0 ? "" : "T* "}(${esc(l)}) Tj\n`).join("") +
    "ET";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => (out += `${String(o).padStart(10, "0")} 00000 n \n`));
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return { body: Buffer.from(out, "latin1"), contentType: "application/pdf" };
}

const svgWrap = (title, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">` +
  `<rect width="400" height="300" fill="#f8fafc"/><text x="200" y="24" text-anchor="middle" font-family="Arial" font-size="16" fill="#0f172a">${title}</text>` +
  `<g stroke="#94a3b8" stroke-width="1"><line x1="20" y1="160" x2="380" y2="160"/><line x1="200" y1="40" x2="200" y2="285"/></g>${inner}</svg>`;

/** SVG diagrams by kind. */
function makeSvg(kind) {
  const diagrams = {
    unitCircle: svgWrap(
      "Unit circle",
      `<circle cx="200" cy="160" r="100" fill="none" stroke="#2563eb" stroke-width="2"/>` +
        `<line x1="200" y1="160" x2="271" y2="89" stroke="#dc2626" stroke-width="2"/>` +
        `<line x1="271" y1="160" x2="271" y2="89" stroke="#16a34a" stroke-width="2"/>` +
        `<text x="278" y="130" font-family="Arial" font-size="12">sin</text><text x="225" y="176" font-family="Arial" font-size="12">cos</text>`
    ),
    parabola: svgWrap(
      "Parabola and its roots",
      `<path d="M 90 60 Q 200 300 310 60" fill="none" stroke="#2563eb" stroke-width="2"/>` +
        `<circle cx="142" cy="160" r="4" fill="#dc2626"/><circle cx="258" cy="160" r="4" fill="#dc2626"/>`
    ),
    complexPlane: svgWrap(
      "Argand diagram",
      `<line x1="200" y1="160" x2="290" y2="90" stroke="#2563eb" stroke-width="2"/><circle cx="290" cy="90" r="4" fill="#dc2626"/>` +
        `<text x="296" y="88" font-family="Arial" font-size="12">z = a + bi</text>`
    ),
    areaUnderCurve: svgWrap(
      "Area under a curve",
      `<path d="M 120 160 L 120 110 Q 200 40 280 90 L 280 160 Z" fill="#bfdbfe" stroke="none"/>` +
        `<path d="M 100 130 Q 200 20 300 100" fill="none" stroke="#2563eb" stroke-width="2"/>`
    ),
    tangent: svgWrap(
      "Tangent line (derivative)",
      `<path d="M 80 250 Q 200 20 320 250" fill="none" stroke="#2563eb" stroke-width="2"/>` +
        `<line x1="140" y1="220" x2="260" y2="100" stroke="#dc2626" stroke-width="2"/>`
    ),
    solidOfRevolution: svgWrap(
      "Solid of revolution",
      `<ellipse cx="200" cy="160" rx="25" ry="70" fill="none" stroke="#2563eb" stroke-width="2"/>` +
        `<path d="M 200 90 Q 280 100 320 130 L 320 190 Q 280 220 200 230" fill="none" stroke="#2563eb" stroke-width="2"/>`
    ),
  };
  return { body: Buffer.from(diagrams[kind] || titleCard(kind), "utf8"), contentType: "image/svg+xml" };
}

const xml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Plain card with the given text, for subjects without a drawn diagram. Arabic text renders right-to-left. */
function titleCard(text) {
  const dir = /[؀-ۿ]/.test(text) ? ` direction="rtl"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">` +
    `<rect width="400" height="300" fill="#f8fafc"/><rect x="20" y="20" width="360" height="260" rx="16" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>` +
    `<text x="200" y="158" text-anchor="middle"${dir} font-family="Arial, Tahoma" font-size="22" fill="#0f172a">${xml(text)}</text></svg>`
  );
}

/** ~2 s mono 16-bit PCM WAV (soft 440 Hz tone, faded in/out). */
function makeWav() {
  const rate = 8000;
  const samples = rate * 2;
  const data = Buffer.alloc(samples * 2);
  for (let i = 0; i < samples; i++) {
    const fade = Math.min(1, i / 400, (samples - i) / 400);
    data.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 6000 * fade), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return { body: Buffer.concat([header, data]), contentType: "audio/wav" };
}

module.exports = { makePdf, makeSvg, makeWav };
