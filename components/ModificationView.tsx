/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import React, {useState} from 'react';

interface ModificationViewProps {
  onModify: (modification: string) => void;
}

const quickActions = [
  'Kürzer',
  'Länger',
  'Einfacher',
  'Herausfordernder',
  'Mit Alltagsmaterialien',
  'Neue Variante',
];

export default function ModificationView({onModify}: ModificationViewProps) {
  const [customWish, setCustomWish] = useState('');

  const handleQuickAction = (action: string) => {
    // For "Neue Variante", let's make the instruction explicit
    if (action === 'Neue Variante') {
      onModify('Generiere eine komplett neue, alternative Variante dieser Idee.');
    } else {
      onModify(action);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customWish.trim()) {
      onModify(customWish.trim());
      setCustomWish('');
    }
  };

  return (
    <div className="modification-card">
      <h2>Idee anpassen & verfeinern</h2>
      <div className="quick-actions">
        {quickActions.map((action) => (
          <button key={action} onClick={() => handleQuickAction(action)}>
            {action}
          </button>
        ))}
      </div>
      <form className="custom-modification" onSubmit={handleCustomSubmit}>
        <label htmlFor="custom-wish">
          Was möchtest du an dieser Idee verändern?
        </label>
        <textarea
          id="custom-wish"
          value={customWish}
          onChange={(e) => setCustomWish(e.target.value)}
          placeholder="z.B. Ergänze ein alternatives Ende für die Geschichte."
          rows={3}
        />
        <button
          type="submit"
          className="cta-button-modify"
          disabled={!customWish.trim()}>
          Ändern
        </button>
      </form>
    </div>
  );
}