'use client';

import { useState } from 'react';
import Tesseract from 'tesseract.js';

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!image) return;
    setLoading(true);

    try {
      // 1. OCR avec Tesseract.js côté client
      const { data } = await Tesseract.recognize(image, 'fra', {
        logger: m => console.log(m),
      });

      const text = data.text;
      setOcrText(text);

      // 2. Analyse avec GPT via une seule API server-side
      const res = await fetch('/api/geminie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Erreur de réponse :', errorText);
        alert('Erreur serveur lors de l\'analyse');
        return;
      }
      
      const { json } = await res.json();
      setResult(json);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-10 max-w-xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Analyse de Facture avec IA</h1>

      <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
      <button
        onClick={handleUpload}
        className="px-4 py-2 bg-blue-600 text-white rounded"
        disabled={loading}
      >
        {loading ? 'Traitement en cours...' : 'Analyser la facture'}
      </button>

      {loading && (
        <div className="flex justify-center items-center mt-4">
          <div className="loader border-t-4 border-blue-600 rounded-full w-8 h-8 animate-spin"></div>
        </div>
      )}

      {ocrText && (
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Texte OCR :</h2>
          <pre className="text-sm whitespace-pre-wrap">{ocrText}</pre>
        </div>
      )}

      {result && (
        <div className="bg-green-100 p-4 rounded">
          <h2 className="font-semibold mb-2">Résultat JSON :</h2>
          <pre className="text-sm whitespace-pre-wrap">{result}</pre>
        </div>
      )}
    </main>
  );
}
