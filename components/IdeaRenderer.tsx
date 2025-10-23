/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import React from 'react';

// A helper to recursively render content which might contain **bold** tags from the prompt
const renderWithStrongText = (text: string) => {
  if (!text) return null;
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

export default function IdeaRenderer({data}) {
  if (!data) return null;

  const {title, meta, sections} = data;

  return (
    <div className="generated-idea-card">
      {title && (
        <div className="idea-header">
          <h1 className="idea-title">{renderWithStrongText(title)}</h1>
        </div>
      )}

      {meta && (
        <div className="info-box">
          {meta.age_group && (
            <div className="info-item">
              <strong>Alter</strong> {meta.age_group}
            </div>
          )}
          {meta.duration && (
            <div className="info-item">
              <strong>Dauer</strong> {meta.duration}
            </div>
          )}
          {meta.group_size && (
            <div className="info-item">
              <strong>Gruppengröße</strong> {meta.group_size}
            </div>
          )}
          {meta.theme && (
            <div className="info-item">
              <strong>Thema</strong> {meta.theme}
            </div>
          )}
        </div>
      )}

      {meta?.learning_goals && Array.isArray(meta.learning_goals) && (
        <div className="idea-section">
          <h2 className="section-title">Lernziele ✨</h2>
          <div className="idea-content">
            <ul>
              {meta.learning_goals.map((goal, index) => (
                <li key={index}>{goal}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {sections &&
        Array.isArray(sections) &&
        sections.map((section, index) => {
          if (!section.type || (!section.content && !section.items)) {
            return null;
          }
          return (
            <div key={index} className="idea-section">
              <h2 className="section-title">
                {section.title ||
                  (section.type === 'paragraph' ? 'Beschreibung' : 'Schritte')}
              </h2>
              <div className="idea-content">
                {section.type === 'paragraph' && (
                  <p>{renderWithStrongText(section.content)}</p>
                )}
                {section.type === 'list' && Array.isArray(section.items) && (
                  <ul>
                    {section.items.map((item, itemIndex) => (
                      <li key={itemIndex}>{renderWithStrongText(item)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
