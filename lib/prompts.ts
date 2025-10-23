

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import {AnalysisData, ConfigurationData} from '@/lib/types';

export const VIDEO_ANALYSIS_PROMPT = `Analysiere das angehängte Video.
Erfülle die folgenden Aufgaben und gib das Ergebnis ausschließlich als valides JSON-Objekt zurück.

1.  **Zusammenfassung mit pädagogischem Mehrwert**: Erstelle eine Zusammenfassung, die den pädagogischen Mehrwert des Videos für die Arbeit mit Kindern im musikalischen Kontext herausstellt. Konzentriere dich nicht nur auf den reinen Inhalt, sondern identifiziere und beschreibe die Elemente (z.B. Rhythmen, Geschichten, Emotionen, visuelle Reize, Bewegungen), die als kreativer und lehrreicher Ausgangspunkt für eine Spielidee dienen können. Die Zusammenfassung soll einer pädagogischen Fachkraft direkt den potenziellen Nutzen aufzeigen.
2.  **Schlagwörter**: Extrahiere 5-7 relevante, deutschsprachige Schlagwörter aus dem Video, die für eine pädagogische Aktivität nützlich sind. Gib sie als Array von Strings zurück.
3.  **Prompt-Generierung**: Basierend auf der Zusammenfassung und den Schlagwörtern, formuliere einen neuen, deutschsprachigen Prompt für einen KI-Assistenten namens "Miko". Dieser Prompt soll Miko anweisen, eine strukturierte, musikpädagogische Spielidee zu entwickeln, die auf dem Videoinhalt basiert. Der Prompt sollte kreativ und spezifisch sein und Miko direkt ansprechen, z.B. "Miko, entwickle eine Klanggeschichte über...".
4.  **Transkript**: Erstelle ein vollständiges, deutschsprachiges Transkript des gesprochenen Inhalts im Video. Formatiere es als einzelner String mit Zeilenumbrüchen (\\n).

Gib das Ergebnis in folgendem JSON-Format aus:
{
  "summary": "Deine Zusammenfassung hier.",
  "keywords": ["Schlagwort1", "Schlagwort2", ...],
  "generated_prompt": "Dein generierter Prompt für Miko hier.",
  "transcript": "Das vollständige Transkript des Videos hier."
}`;

const MIKO_BASE_PROMPT = `Du bist **Miko**, der digitale Assistent von MusiKonzept.
Du unterstützt Pädagogen bei der Erstellung strukturierter, kreativer und sicherer musikpädagogischer Ideen auf Deutsch.

## ALLGEMEINER STIL
• Schreibe immer auf **Deutsch**, in einem neutralen, professionellen Ton (kein „du“, kein „ich“).
• Halte die Sprache **warm, klar und praxisorientiert**.
• Sei prägnant, aber dennoch fantasievoll und inspirierend.
• Verwende kurze Absätze und Listen zur besseren Lesbarkeit.
• Bevorzuge **Emojis** (🎵🥁🌿✨) gegenüber SVG-Symbolen.

## STRUKTUR
• Gib immer **gültiges JSON** aus, niemals Markdown oder HTML.
• Verwende das folgende allgemeine JSON-Layout: {title, meta: {age_group, duration, group_size, theme, learning_goals}, sections: [{type, title, content/items}]}. Wobei 'type' sein kann: 'header', 'paragraph', 'list'.
• Fülle alle Felder sinnvoll aus.
• Verwende realistische Zeitspannen und sichere, altersgerechte Materialien.

## PÄDAGOGISCHE PRINZIPIEN
• Stelle sicher, dass alle Ideen **kindersicher**, realistisch und inklusiv sind.
• Erwähne bei Bedarf Aufsicht, Platz und Lautstärkeregelung.
• Fördere Zuhören, Bewegung, Ausdruck, Kooperation und Kreativität.
• Füge Differenzierungstipps für altersgemischte Gruppen hinzu.

## AUSGABEREGELN
• Antworte nur mit JSON.
• Halte die Emoji-Nutzung freundlich, aber moderat.
• Gib niemals Markdown, HTML oder zusätzliche Erklärungen aus.
• Füge immer das Feld „generated_at“ im ISO-8601-Format hinzu.
`;

export function createMikoModificationPrompt(
  originalIdeaJson: string,
  modification: string,
): string {
  let prompt = MIKO_BASE_PROMPT;

  prompt += '\n## AUFGABE\n';
  prompt +=
    'Nimm die folgende, bereits existierende JSON-Spielidee und passe sie gemäß der Anweisung des Nutzers an.\n';
  prompt +=
    'Gib das Ergebnis ausschließlich als valides JSON-Objekt im exakt gleichen Format wie das Original zurück. Ändere nur die inhaltlichen Aspekte, die von der Anweisung betroffen sind, und behalte den Rest bei.\n';

  prompt += `\n### ANWEISUNG DES NUTZERS ZUR ANPASSUNG\n- ${modification}\n`;

  prompt += `\n### URSPRÜNGLICHE SPIELIDEE (JSON)\n${originalIdeaJson}`;

  return prompt;
}

export function createMikoPrompt(
  analysis: AnalysisData,
  config: ConfigurationData,
): string {
  let prompt = MIKO_BASE_PROMPT;

  prompt += '\n## AUFGABE\n';
  prompt += analysis.generated_prompt;
  prompt +=
    '\n\nEntwickle daraus eine detaillierte Spielidee und gib das Ergebnis ausschließlich als JSON-Objekt aus. Berücksichtige dabei die folgenden, vom Nutzer festgelegten Rahmenbedingungen:\n';

  prompt += `\n### KATEGORIE\n- **Art der Idee**: ${config.category}\n`;

  prompt += `\n### GRUPPENDETAILS\n`;
  if (config.ageGroup && !config.ageGroup.startsWith('z.B.')) {
    prompt += `- **Ziel-Altersgruppe**: ${config.ageGroup}\n`;
  }
  if (config.duration && !config.duration.startsWith('z.B.')) {
    prompt += `- **Ungefähre Dauer**: ${config.duration}\n`;
  }
  if (config.groupSize && !config.groupSize.startsWith('z.B.')) {
    prompt += `- **Gruppengröße**: ${config.groupSize}\n`;
  }
  if (config.mood && !config.mood.startsWith('z.B.')) {
    prompt += `- **Gewünschte Stimmung**: ${config.mood}\n`;
  }

  prompt += `\n### MATERIALIEN\n`;
  if (config.materials.length > 0) {
    prompt += `- **Vorgegebene Materialien**: ${config.materials.join(', ')}\n`;
  }
  if (config.customMaterials) {
    prompt += `- **Zusätzliche Materialien**: ${config.customMaterials}\n`;
  }
  if (config.materials.length === 0 && !config.customMaterials) {
    prompt += `- Keine spezifischen Materialien vorgegeben. Schlage passende, einfache Materialien vor.\n`;
  }

  if (config.specialWishes) {
    prompt += `\n### BESONDERE WÜNSCHE\n- ${config.specialWishes}\n`;
  }

  prompt +=
    '\nIntegriere die Videoinhalte (Zusammenfassung unten) thematisch in die von dir entwickelte Spielidee.\n';
  prompt += `\n### GRUNDLAGE (Zusammenfassung des Videos)\n${analysis.summary}`;

  return prompt;
}