/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import {ConfigurationData} from '@/lib/types';
import React, {useState} from 'react';

interface ConfigurationViewProps {
  onGenerate: (config: ConfigurationData) => void;
  onBack: () => void;
}

const categories = [
  {id: 'fingerspiel', label: 'Fingerspiel', emoji: '🖐️'},
  {id: 'klanggeschichte', label: 'Klanggeschichte', emoji: '🎶'},
  {id: 'bewegungsspiel', label: 'Bewegungsspiel', emoji: '🤸'},
  {id: 'instrumentenspiel', label: 'Instrumentenspiel', emoji: '🥁'},
  {id: 'kreativangebot', label: 'Kreativangebot', emoji: '🎨'},
  {id: 'sinneswahrnehmung', label: 'Sinneswahrnehmung', emoji: '👁️'},
];

const materials = [
  {id: 'klanghoelzer', label: 'Klanghölzer'},
  {id: 'trommel', label: 'Trommel'},
  {id: 'rassel', label: 'Rassel'},
  {id: 'glockenspiel', label: 'Glockenspiel'},
  {id: 'triangel', label: 'Triangel'},
  {id: 'tuecher', label: 'Tücher'},
];

export default function ConfigurationView({
  onGenerate,
  onBack,
}: ConfigurationViewProps) {
  const [config, setConfig] = useState<ConfigurationData>({
    category: '',
    ageGroup: '',
    groupSize: '',
    duration: '',
    mood: '',
    materials: [],
    customMaterials: '',
    specialWishes: '',
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const {name, value} = e.target;
    setConfig((prev) => ({...prev, [name]: value}));
  };

  const handleMaterialToggle = (material: string) => {
    setConfig((prev) => {
      const newMaterials = prev.materials.includes(material)
        ? prev.materials.filter((m) => m !== material)
        : [...prev.materials, material];
      return {...prev, materials: newMaterials};
    });
  };

  const handleSurprise = () => {
    const randomCategory =
      categories[Math.floor(Math.random() * categories.length)];
    const surpriseConfig: ConfigurationData = {
      category: randomCategory.label,
      ageGroup: '',
      groupSize: '',
      duration: '',
      mood: 'kreativ und überraschend',
      materials: [],
      customMaterials: '',
      specialWishes:
        'Erstelle eine besonders originelle und unerwartete Spielidee.',
    };
    onGenerate(surpriseConfig);
  };

  const handleSubmit = () => {
    // Replace placeholder text with empty strings before generating
    const finalConfig = {...config};
    if (finalConfig.ageGroup.startsWith('z.B.')) finalConfig.ageGroup = '';
    if (finalConfig.groupSize.startsWith('z.B.')) finalConfig.groupSize = '';
    if (finalConfig.duration.startsWith('z.B.')) finalConfig.duration = '';
    if (finalConfig.mood.startsWith('z.B.')) finalConfig.mood = '';

    onGenerate(finalConfig);
  };

  return (
    <div className="generator-form">
      <section>
        <div className="section-header">
          <h2>1. Wähle eine Kategorie</h2>
          <button className="surprise-button" onClick={handleSurprise}>
            Überrasch mich! ✨
          </button>
        </div>
        <div className="category-grid">
          {categories.map(({id, label, emoji}) => (
            <button
              key={id}
              className={`category-card ${
                config.category === label ? 'selected' : ''
              }`}
              onClick={() => setConfig((p) => ({...p, category: label}))}>
              <span className="category-emoji">{emoji}</span>
              {label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>2. Erzähle mir von deiner Gruppe</h2>
        <div className="form-grid">
          <div>
            <label htmlFor="ageGroup">Alter der Kinder</label>
            <input
              id="ageGroup"
              type="text"
              name="ageGroup"
              placeholder="z.B. 3-4 Jahre"
              value={config.ageGroup}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label htmlFor="groupSize">Gruppengröße</label>
            <input
              id="groupSize"
              type="text"
              name="groupSize"
              placeholder="z.B. 10-15 Kinder"
              value={config.groupSize}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label htmlFor="duration">Ungefähre Dauer</label>
            <input
              id="duration"
              type="text"
              name="duration"
              placeholder="z.B. 10-15 Minuten"
              value={config.duration}
              onChange={handleInputChange}
            />
          </div>
          <div>
            <label htmlFor="mood">Gewünschte Stimmung</label>
            <input
              id="mood"
              type="text"
              name="mood"
              placeholder="z.B. ruhig, energiegeladen"
              value={config.mood}
              onChange={handleInputChange}
            />
          </div>
        </div>
      </section>

      <section>
        <h2>3. Welche Materialien möchtest du einbeziehen?</h2>
        <div className="materials-grid">
          {materials.map(({id, label}) => (
            <div key={id} className="checkbox-wrapper">
              <input
                type="checkbox"
                id={`material-${id}`}
                checked={config.materials.includes(label)}
                onChange={() => handleMaterialToggle(label)}
              />
              <label htmlFor={`material-${id}`}>{label}</label>
            </div>
          ))}
        </div>
        <label htmlFor="customMaterials">Weitere Materialien (optional)</label>
        <input
          id="customMaterials"
          type="text"
          name="customMaterials"
          placeholder="z.B. Eierkartons, Wäscheklammern"
          value={config.customMaterials}
          onChange={handleInputChange}
        />
      </section>

      <section>
        <h2>4. Gibt es besondere Wünsche oder Vorgaben?</h2>
        <label htmlFor="specialWishes">
          Wünsche oder Anmerkungen (optional)
        </label>
        <textarea
          id="specialWishes"
          name="specialWishes"
          placeholder="z.B. Das Angebot soll draußen stattfinden."
          value={config.specialWishes}
          onChange={handleInputChange}
          rows={3}></textarea>
      </section>

      <div className="button-group">
        <button onClick={onBack} className="secondary-button">
          Zurück zur Analyse
        </button>
        <button
          onClick={handleSubmit}
          className="cta-button"
          disabled={!config.category}>
          🚀 Spielidee generieren
        </button>
      </div>
    </div>
  );
}