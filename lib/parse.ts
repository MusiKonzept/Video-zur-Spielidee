/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

export const parseJSON = (str: string) => {
  // Handle markdown code blocks for JSON
  const match = str.match(/```(json)?\s*([\s\S]*?)\s*```/);
  let jsonString = str;
  if (match && match[2]) {
    jsonString = match[2];
  }

  // Trim whitespace and find the start and end of the JSON content
  jsonString = jsonString.trim();

  let startBracket, endBracket;
  if (jsonString.startsWith('{') && jsonString.endsWith('}')) {
    startBracket = '{';
    endBracket = '}';
  } else if (jsonString.startsWith('[') && jsonString.endsWith(']')) {
    startBracket = '[';
    endBracket = ']';
  } else {
    // Fallback for dirty strings
    const firstBrace = jsonString.indexOf('{');
    const firstBracket = jsonString.indexOf('[');
    if (firstBrace === -1 && firstBracket === -1) {
      throw new Error('String does not appear to be a JSON object or array.');
    }
    if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
        startBracket = '{';
        endBracket = '}';
    } else {
        startBracket = '[';
        endBracket = ']';
    }
  }

  // This simple check is usually sufficient if the model adheres to the prompt
  try {
    return JSON.parse(jsonString);
  } catch (e) {
    console.error('Initial JSON parsing failed, attempting to find valid substring...', e);
    // As a fallback, find the first and last brackets if the string is dirty
    const first = jsonString.indexOf(startBracket);
    const last = jsonString.lastIndexOf(endBracket);
    if (first !== -1 && last !== -1) {
      const potentialJson = jsonString.substring(first, last + 1);
      try {
        return JSON.parse(potentialJson);
      } catch (finalError) {
        console.error('Fallback JSON parsing also failed.', finalError);
        throw new Error('No valid JSON object or array could be parsed from the string.');
      }
    }
    throw new Error('No valid JSON object or array found in the string.');
  }
};
