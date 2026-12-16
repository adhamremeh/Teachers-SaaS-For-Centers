// Arabic-Indic / Persian digits -> ASCII, collapse spaces, ignore case, so "١٢" matches "12".
const normalizeAnswer = (s) =>
  String(s ?? "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

module.exports = { normalizeAnswer };
