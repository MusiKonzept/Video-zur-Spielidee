/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import React from 'react';

import IdeaRenderer from '@/components/IdeaRenderer';
import {parseJSON} from '@/lib/parse';

interface ContentContainerProps {
  ideaJson: string;
}

export default function ContentContainer({ideaJson}: ContentContainerProps) {
  let parsedIdea = null;

  try {
    parsedIdea = parseJSON(ideaJson);
  } catch (e) {
    console.error('Failed to parse idea JSON for renderer:', e);
  }

  return (
    <div className="results-container">
      {parsedIdea ? (
        <IdeaRenderer data={parsedIdea} />
      ) : (
        <div className="error-box">
          <h3>Vorschau nicht möglich</h3>
          <p>
            Die Antwort der KI konnte nicht als Vorschau angezeigt werden, da sie
            kein gültiges JSON-Format hat. Die Rohdaten konnten nicht
            verarbeitet werden.
          </p>
        </div>
      )}
    </div>
  );
}