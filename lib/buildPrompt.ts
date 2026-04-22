export interface StructuredDay {
  behaviors: string[];
  energy: string;
  alignment: string;
  distraction: string;
  avoidance: string;
  context: string[];
  note: string;
}

export function buildPromptFromStructured(data: StructuredDay): string {
  const parts: string[] = [];

  if (data.context.length > 0)
    parts.push(`Today was mainly about: ${data.context.join(", ")}.`);
  if (data.behaviors.length > 0)
    parts.push(`What I did: ${data.behaviors.join(", ")}.`);

  parts.push(`My energy was: ${data.energy}.`);
  parts.push(`Did I do what mattered? ${data.alignment}.`);

  if (data.distraction)
    parts.push(`My main distraction was: ${data.distraction}.`);
  if (data.avoidance)
    parts.push(`What I avoided: ${data.avoidance}.`);
  if (data.note.trim())
    parts.push(`Extra context: ${data.note.trim()}`);

  return parts.join(" ");
}