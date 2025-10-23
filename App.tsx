/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/* tslint:disable */

import AnalysisView from '@/components/AnalysisView';
import ConfigurationView from '@/components/ParameterView';
import ContentContainer from '@/components/ContentContainer';
import ModificationView from '@/components/ModificationView';
import {createMikoPrompt, createMikoModificationPrompt} from '@/lib/prompts';
import {analyzeVideo, generateText} from '@/lib/textGeneration';
import {AnalysisData, ConfigurationData} from '@/lib/types';
import {getYoutubeEmbedUrl, validateYoutubeUrl} from '@/lib/youtube';
import {useRef, useState} from 'react';

// Whether to validate the input URL before attempting to generate content
const VALIDATE_INPUT_URL = true;

type AppState =
  | 'START'
  | 'ANALYZING'
  | 'EDIT_ANALYSIS'
  | 'CONFIGURE_IDEA'
  | 'GENERATING'
  | 'RESULT_READY'
  | 'ERROR';

declare global {
  interface Window {
    jspdf: any;
    html2canvas: any;
  }
}

// Helper function to load a shared state by ID
export default function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [appState, setAppState] = useState<AppState>('START');
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [finalIdea, setFinalIdea] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isSavingPdf, setIsSavingPdf] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const handleUrlSubmit = async () => {
    const inputValue = inputRef.current?.value.trim() || '';
    if (!inputValue) {
      inputRef.current?.focus();
      return;
    }

    setAppState('ANALYZING');
    setVideoUrl('');
    setAnalysisData(null);
    setFinalIdea('');
    setError('');

    try {
      if (VALIDATE_INPUT_URL) {
        const validationResult = await validateYoutubeUrl(inputValue);
        if (!validationResult.isValid) {
          throw new Error(validationResult.error || 'Ungültige YouTube-URL');
        }
      }

      const analysis = await analyzeVideo(inputValue);
      setAnalysisData(analysis);
      setVideoUrl(inputValue);
      setAppState('EDIT_ANALYSIS');
    } catch (err) {
      console.error('Error during analysis:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Die Video-Analyse ist fehlgeschlagen.',
      );
      setAppState('ERROR');
    }
  };

  const handleAnalysisConfirm = (editedAnalysis: AnalysisData) => {
    setAnalysisData(editedAnalysis);
    setAppState('CONFIGURE_IDEA');
  };

  const handleGenerateIdea = async (config: ConfigurationData) => {
    if (!analysisData) return;

    setAppState('GENERATING');
    setError('');
    setFinalIdea('');

    try {
      const finalPrompt = createMikoPrompt(analysisData, config);
      const generatedJsonString = await generateText({
        modelName: 'gemini-2.5-pro',
        prompt: finalPrompt,
      });

      setFinalIdea(generatedJsonString);
      setAppState('RESULT_READY');
    } catch (err) {
      console.error('Error during final generation:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Die Generierung der Spielidee ist fehlgeschlagen.',
      );
      setAppState('ERROR');
    }
  };

  const handleModifyIdea = async (modification: string) => {
    if (!finalIdea) {
      setError('Keine Idee zum Anpassen vorhanden.');
      setAppState('ERROR');
      return;
    }

    setAppState('GENERATING'); // Re-use the loader
    setError('');

    try {
      const modificationPrompt = createMikoModificationPrompt(
        finalIdea,
        modification,
      );
      const generatedJsonString = await generateText({
        modelName: 'gemini-2.5-pro',
        prompt: modificationPrompt,
      });

      setFinalIdea(generatedJsonString);
      setAppState('RESULT_READY');
    } catch (err) {
      console.error('Error during idea modification:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Die Anpassung der Spielidee ist fehlgeschlagen.',
      );
      setAppState('ERROR');
    }
  };

  const handleSaveAsPdf = async () => {
    if (!window.jspdf || !window.html2canvas) {
      setError('PDF-Bibliotheken konnten nicht geladen werden.');
      setAppState('ERROR');
      return;
    }

    const elementToCapture =
      document.querySelector<HTMLElement>('.generated-idea-card');
    if (!elementToCapture) {
      setError('Das zu speichernde Element wurde nicht gefunden.');
      setAppState('ERROR');
      return;
    }

    setIsSavingPdf(true);

    try {
      const {jsPDF} = window.jspdf;
      const canvas = await window.html2canvas(elementToCapture, {
        scale: 2, // Increase resolution for better quality
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;

      const ratio = canvasWidth / canvasHeight;
      const imgWidth = pdfWidth - 20; // with margin
      const imgHeight = imgWidth / ratio;

      let heightLeft = imgHeight;
      let position = 10; // top margin

      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight - 20; // page height with margin

      while (heightLeft > 0) {
        position = -heightLeft - 10;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight - 20;
      }

      const titleElement = elementToCapture.querySelector('.idea-title');
      const fileName = titleElement
        ? titleElement.textContent?.replace(/\s+/g, '_').toLowerCase()
        : 'spielidee';

      pdf.save(`${fileName}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Beim Erstellen des PDFs ist ein Fehler aufgetreten.');
      setAppState('ERROR');
    } finally {
      setIsSavingPdf(false);
    }
  };

  const handleReset = () => {
    setVideoUrl('');
    setAnalysisData(null);
    setFinalIdea('');
    setError('');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    setAppState('START');
  };

  const renderCurrentView = () => {
    switch (appState) {
      case 'ANALYZING':
      case 'GENERATING':
        return (
          <div className="loader-container">
            <div className="progress-bar-container">
              <div className="progress-bar"></div>
            </div>
            <p>
              {appState === 'ANALYZING'
                ? 'Video wird analysiert...'
                : 'Pädagogische Spielidee wird generiert...'}
            </p>
          </div>
        );

      case 'EDIT_ANALYSIS':
        return (
          <>
            <div className="video-preview">
              <h3>Video-Vorschau</h3>
              <div className="video-container">
                <iframe
                  className="video-iframe"
                  src={getYoutubeEmbedUrl(videoUrl)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen></iframe>
              </div>
            </div>
            <AnalysisView
              data={analysisData!}
              onConfirm={handleAnalysisConfirm}
              onBack={handleReset}
            />
          </>
        );

      case 'CONFIGURE_IDEA':
        return (
          <ConfigurationView
            onGenerate={handleGenerateIdea}
            onBack={() => setAppState('EDIT_ANALYSIS')}
          />
        );

      case 'RESULT_READY':
        return (
          <>
            <ContentContainer ideaJson={finalIdea} />
            <ModificationView onModify={handleModifyIdea} />
            <div className="button-group">
              <button
                onClick={handleSaveAsPdf}
                className="secondary-button"
                disabled={isSavingPdf}>
                {isSavingPdf ? 'Speichert...' : 'Als PDF speichern 📄'}
              </button>
              <button onClick={handleReset} className="cta-button">
                Neue Idee starten
              </button>
            </div>
          </>
        );

      case 'ERROR':
        return (
          <div className="error-box">
            <h3>Ein Fehler ist aufgetreten</h3>
            <p>{error}</p>
            <button onClick={handleReset} className="cta-button">
              Neu starten
            </button>
          </div>
        );

      case 'START':
      default:
        return (
          <>
            <h2>Zaubere aus jedem Video eine Spielidee!</h2>
            <p>
              Füge einfach eine YouTube-URL ein, und Miko, der digitale
              Assistent von MusiKonzept, analysiert den Inhalt und entwickelt
              daraus ein maßgeschneidertes pädagogisches Angebot.
            </p>
            <div className="input-wrapper">
              <label htmlFor="youtube-url">YouTube-URL einfügen:</label>
              <input
                ref={inputRef}
                id="youtube-url"
                type="text"
                placeholder="https://www.youtube.com/watch?v=..."
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
              />
              <button onClick={handleUrlSubmit} className="cta-button">
                Video analysieren
              </button>
            </div>
          </>
        );
    }
  };

  return (
    <div className="container">
      <header>
        <div className="logo-container">
          <div className="logo">
            <h1>Video zu Spielidee</h1>
          </div>
        </div>
        <p>
          Ein Experiment von <strong>Miko & MusiKonzept</strong>
        </p>
      </header>
      <main className="page">{renderCurrentView()}</main>
    </div>
  );
}