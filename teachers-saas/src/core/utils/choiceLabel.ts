/** True/False answers are stored in English; show them in the UI language. */
export function choiceLabel(c: string, t: { choiceTrue: string; choiceFalse: string }) {
  return c === "True" ? t.choiceTrue : c === "False" ? t.choiceFalse : c;
}
