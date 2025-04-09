// import { createWorker } from 'tesseract.js';
// import { GoogleGenerativeAI } from "@google/generative-ai";

// // Configurer les clés API
// const GENAI_API_KEY = process.env.GEMINI_API_KEY || 'VOTRE_CLE_API_GEMINI';
// const genAI = new GoogleGenerativeAI(GENAI_API_KEY);

// async function setupOCR() {
//   try {
//     const worker = await createWorker({
//       logger: (m) => console.log(m), // Nouvelle syntaxe du logger
//     });

//     await worker.load('fra');
//     await worker.reinitialize('fra');
    
//     console.log('Worker OCR prêt');
//     return worker;
//   } catch (error) {
//     console.error('Erreur initialisation OCR:', error);
//     throw new Error('Échec de la configuration OCR');
//   }
// }

// // Prompt optimisé pour l'extraction des factures
// const EXTRACTION_PROMPT = `
// Analysez ce texte de facture et extrayez les informations suivantes dans un format JSON:

// {
//   "merchant": {
//     "name": "string",
//     "address": "string",
//     "vat_number": "string"
//   },
//   "transaction": {
//     "total_ttc": number,
//     "tva_amount": number,
//     "invoice_number": "string",
//     "date": "YYYY-MM-DD",
//     "time": "HH:MM:SS"
//   },
//   "items": [
//     {
//       "description": "string",
//       "quantity": number,
//       "unit_price": number
//     }
//   ]
// }

// Règles:
// 1. Cherchez les motifs suivants dans le texte:
//    - Total TTC: après "A PAYER", "Net C", "NET MONTANT TVA"
//    - TVA: après "TVA C", "TVA", "Montant TVA"
//    - Numéro de facture: après "Numero Ticket", "NUMERO TRANSACTION FISCALE"
//    - Date: format JJ/MM/AAAA ou AAAA-MM-JJ
// 2. Ignorez les informations non essentielles
// 3. Formatez les montants en nombres (remplacer les virgules par des points)
// 4. Corrigez les erreurs OCR évidentes

// Exemples de formats valides:
// ---
// Texte: "NET MONTANT TVA 7,04 0,42"
// → {"total_ttc": 7.04, "tva_amount": 0.42}

// Texte: "Numero Ticket: 50867"
// → {"invoice_number": "50867"}

// Texte: "22/02/2025 19:57:29"
// → {"date": "2025-02-22", "time": "19:57:29"}
// ---
// `;
// async function extractReceiptData(imagePath: string) {
//   const worker = await setupOCR();
  
//   try {
//     // Étape 1: Extraction OCR avec la nouvelle API v6
//     const { data: { text } } = await worker.recognize(imagePath);
    
//     // Étape 2: Nettoyage du texte (inchangé)
//     const cleanedText = text
//       .replace(/(\d)\s+(\d)/g, '$1$2')
//       .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2')
//       .replace(/,(\d{2})/g, '.$1')
//       .replace(/[�]/g, '');

//     // Étape 3: Appel à l'API Gemini (inchangé)
//     const model = genAI.getGenerativeModel({ model: "gemini-pro" });
//     const result = await model.generateContent([EXTRACTION_PROMPT, cleanedText]);
//     const response = await result.response;
    
//     // Étape 4: Parsing du résultat
//     try {
//       const jsonString = response.text().replace(/```json|```/g, '').trim();
//       return JSON.parse(jsonString);
//     } catch (e) {
//       console.error('Erreur de parsing JSON:', e);
//       return { error: "Échec de l'analyse du résultat" };
//     }
//   } catch (error) {
//     console.error('Erreur lors du traitement:', error);
//     return { error: "Échec du traitement de la facture" };
//   } finally {
//     await worker.terminate();
//   }
// }

// // Exemple d'utilisation
// (async () => {
//   const receiptData = await extractReceiptData('facture.jpeg');
//   console.log('Données extraites:', receiptData);
// })();
