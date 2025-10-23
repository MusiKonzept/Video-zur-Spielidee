/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import {AnalysisData} from '@/lib/types';
import React, {useEffect, useState} from 'react';

interface AnalysisViewProps {
  data: AnalysisData;
  onConfirm: (editedData: AnalysisData) => void;
  onBack: () => void;
}

export default function AnalysisView({
  data,
  onConfirm,
  onBack,
}: AnalysisViewProps) {
  const [summary, setSummary] = useState(data.summary);
  const [keywords, setKeywords] = useState<string[]>(data.keywords);
  const [generatedPrompt, setGeneratedPrompt] = useState(data.generated_prompt);
  const [newKeyword, setNewKeyword] = useState('');

  useEffect(() => {
    setSummary(data.summary);
    setKeywords(data.keywords);
    setGeneratedPrompt(data.generated_prompt);
  }, [data]);

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keywordToRemove: string) => {
    setKeywords(keywords.filter((keyword) => keyword !== keywordToRemove));
  };

  const handleSubmit = () => {
    onConfirm({
      summary,
      keywords,
      generated_prompt: generatedPrompt,
      transcript: data.transcript, // Pass the original transcript along
    });
  };

  return (
    <div className="summary-card">
      <h3>Analyse & Verfeinerung</h3>
      <div className="summary-text">
        <label htmlFor="summary-textarea">
          Zusammenfassung für die Spielidee 📝
        </label>
        <textarea
          id="summary-textarea"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          rows={5}></textarea>
      </div>
      <div className="tags-section">
        <h4>Wichtige Schlagwörter für die Spielidee 🏷️</h4>
        <div className="tags-container">
          {keywords.map((keyword, index) => (
            <span key={index} className="tag-pill">
              {keyword}
              <button onClick={() => handleRemoveKeyword(keyword)}>
                &times;
              </button>
            </span>
          ))}
        </div>
        <div className="add-tag-form">
          <input
            type="text"
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="Eigenes Schlagwort..."
            onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword()}
          />
          <button onClick={handleAddKeyword}>Hinzufügen</button>
        </div>
      </div>

      {data.transcript && (
        <div className="transcript-section">
          <details>
            <summary>Video-Transkript anzeigen 📜</summary>
            <pre className="transcript-content">{data.transcript}</pre>
          </details>
        </div>
      )}

      <div className="button-group">
        <button onClick={onBack} className="secondary-button">
          Zurück
        </button>
        <button onClick={handleSubmit} className="cta-button">
          Bestätigen & weiter
        </button>
      </div>
    </div>
  );
}