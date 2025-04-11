// /pages/api/gemini.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';
import { EXTRACTION_PROMPT_V2 } from '@/utils/prompt';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const prompt = req.body.ocrText;
const fullPrompt = `${EXTRACTION_PROMPT_V2}\n\n--- DEBUT DU TEXTE OCR À ANALYSER ---\n${prompt}\n--- FIN DU TEXTE OCR À ANALYSER ---`;
  try {
    const response = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
      {
        contents: [{ parts: [{ text: fullPrompt }] }]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY!
        }
      }
    );

    const result = response.data.candidates[0].content.parts[0].text;
    res.status(200).json({ result });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: 'Erreur Gemini' });
  }
}
































// // /pages/api/gemini.ts
// import type { NextApiRequest, NextApiResponse } from 'next';
// import {
//   GoogleGenerativeAI, // <--- Nom Correct
//   HarmCategory,          // <--- Importer pour Safety Settings
//   HarmBlockThreshold,    // <--- Importer pour Safety Settings
//   GenerationConfig,
//   SafetySetting,
// } from '@google/genai';
// import { EXTRACTION_PROMPT_V2 } from '@/utils/prompt'; // Assurez-vous que ce chemin est correct

// // --- Configuration ---
// const MODEL_NAME = 'gemini-1.5-flash-latest';
// const API_KEY = process.env.GEMINI_API_KEY;

// if (!API_KEY) {
//   // Il est préférable de logger l'erreur côté serveur et de renvoyer une réponse 500
//   console.error('FATAL ERROR: Missing GEMINI_API_KEY environment variable.');
//   // Ne pas lancer une erreur brute ici car cela crasherait le serveur pour toutes les requêtes
//   // throw new Error('Missing GEMINI_API_KEY environment variable.');
// }

// // --- Initialize Gemini Client ---
// let genAI: GoogleGenerativeAI | null = null;
// if (API_KEY) {
//   genAI = new GoogleGenerativeAI(API_KEY); // <--- Initialisation Correcte
// } else {
//   console.error("Gemini AI Client could not be initialized due to missing API key.");
// }

// const generationConfig: GenerationConfig = {
//   // temperature: 0.1, // Pour l'extraction, une température basse est souvent préférable
//   responseMimeType: 'application/json', // Très important pour obtenir du JSON propre
// };

// // Réactivation des Safety Settings (recommandé)
// const safetySettings: SafetySetting[] = [
//   { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
//   { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
//   { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
//   { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
// ];

// // --- API Handler ---
// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse
// ) {
//   if (req.method !== 'POST') {
//     res.setHeader('Allow', ['POST']);
//     return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
//   }

//   // Vérifier si le client AI a pu être initialisé
//   if (!genAI) {
//       return res.status(500).json({ error: 'Gemini AI client not initialized. Check server logs.' });
//   }

//   // Utiliser "text" pour correspondre à ce que le frontend envoie
//   const { text } = req.body;

//   if (!text || typeof text !== 'string' || text.trim() === '') {
//     return res.status(400).json({ error: 'Property "text" is required in the request body and cannot be empty.' });
//   }

// //   // Le texte OCR que vous avez fourni en exemple
// //   const ocrTextExample = `ChausesAl |
// // altaire 4 à 4
// // LunSanT A ' 10 ;
// // ANANASBAGUETTEFITNESS 961eGÂTEAUXFOURRÉSJ50G 1539 ç
// // AVOCATPARPCd'a €
// // À PAYERy
// // ESPÈCESEGRETOUR 065 €
// // Arrondi 0’ eTVANETMONTANTTVATICB 6.00% 7.040.421.46
// // ALDI, MALIN, AUQUOTIDIENN° detaxe: B£04252826420049104033600007624/03/200512:
// // NUMEROTRANSACTIONFISCALE * 000900622576087`;
// //   // Note: J'utilise 'text' (venant de req.body) ci-dessous, pas 'ocrTextExample'
// //   // 'ocrTextExample' est juste pour montrer le format attendu par le prompt

//   try {
//     // 1. Obtenir le modèle avec la configuration
//     const model = genAI.getGenerativeModel({
//       model: MODEL_NAME,
//       generationConfig,
//       safetySettings, // Inclure les safety settings ici
//     });

//     // 2. Préparer le prompt complet
//     const fullPrompt = `${EXTRACTION_PROMPT_V2}\n\n--- DEBUT DU TEXTE OCR À ANALYSER ---\n${text}\n--- FIN DU TEXTE OCR À ANALYSER ---`; // Utiliser 'text' de req.body

//     console.log('Sending request to Gemini...');

//     // 3. Appeler generateContent sur l'instance du modèle
//     const result = await model.generateContent(fullPrompt);

//     // 4. Récupérer la réponse texte
//     const response = result.response;
//     const jsonString = response.text(); // <--- Récupération Correcte du texte

//     console.log('Raw response from Gemini:', jsonString); // Bon pour le débogage

//     // 5. Essayer de parser le JSON
//     try {
//       const parsedJson = JSON.parse(jsonString);
//       console.log('Successfully parsed JSON from Gemini.');
//       res.status(200).json(parsedJson);
//     } catch (parseError) {
//       console.error('Failed to parse JSON response from Gemini:', parseError);
//       console.error('Raw text received:', jsonString);
//       res.status(200).json({ // Renvoyer 200 mais avec un avertissement
//         rawResponse: jsonString,
//         warning: 'Gemini response received but failed to parse as JSON. Returning raw text.',
//         errorDetails: parseError instanceof Error ? parseError.message : String(parseError),
//       });
//     }
//   } catch (error: unknown) {
//     console.error('Error calling Gemini API:', error);
//     const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
//     // Fournir plus de détails si possible (certaines erreurs de l'API peuvent avoir une propriété `details` ou `status`)
//     res.status(500).json({
//       error: 'Failed to process request with Gemini',
//       details: errorMessage,
//       // Potentiellement ajouter d'autres détails de l'erreur si disponibles
//     });
//   }
// }



















// // pages/api/gemini.ts
// import type { NextApiRequest, NextApiResponse } from 'next';
// import {
//   GoogleGenAI,
//   GenerationConfig

// } from '@google/genai';
// import { EXTRACTION_PROMPT_V2 } from '@/utils/prompt';

// // --- Configuration ---
// const MODEL_NAME = 'gemini-1.5-flash-latest';
// const API_KEY = process.env.GEMINI_API_KEY;

// if (!API_KEY) {
//   throw new Error('Missing GEMINI_API_KEY environment variable.');
// }
// const genAI = new GoogleGenAI({ apiKey: API_KEY });

// const generationConfig: GenerationConfig = {
//   // temperature: 0.9, // Adjust creativity (lower for strict extraction, higher for creative tasks)
//   // topK: 1,
//   // topP: 1,
//   // maxOutputTokens: 2048, // Adjust as needed based on expected JSON size
//   responseMimeType: 'application/json',
// };
// // --- API Handler ---
// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse
// ) {
//   if (req.method !== 'POST') {
//     res.setHeader('Allow', ['POST']);
//     return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
//   }   

//   const { ocrText } = req.body;
  

//   if (!ocrText || typeof ocrText !== 'string' || ocrText.trim() === '') {
//     return res.status(400).json({ error: 'ocrText is required in the request body and cannot be empty.' });
//   }

//   try {
//     // const model = genAI.models.generateContent({
//     //   model: MODEL_NAME,
//     //   config: generationConfig
//     // });

//     // Combine the prompt and the OCR text for the model
//     const fullPrompt = `${EXTRACTION_PROMPT_V2}\n\n--- DEBUT DU TEXTE OCR À ANALYSER ---\n${ocrText}\n--- FIN DU TEXTE OCR À ANALYSER ---`;

//     console.log('Sending request to Gemini...'); // Optional: for debugging

//     const result = await genAI.models.generateContent({model:MODEL_NAME, contents:fullPrompt, config: generationConfig});
//     const response = result.text;

//     // Log the raw response text for debugging if needed (before parsing)
//     // console.log('Raw Gemini Response Text:', response.text());

//     // Since we requested 'application/json', the response.text() should be the JSON string.
//     // The SDK might even parse it automatically in the future, but for now, we parse manually.
//     const jsonString = response || '';

//     try {
//       // Attempt to parse the JSON string returned by Gemini
//       const parsedJson = JSON.parse(jsonString);
//       console.log('Successfully parsed JSON from Gemini.');
//       res.status(200).json(parsedJson);
//     } catch (parseError) {
//       console.error('Failed to parse JSON response from Gemini:', parseError);
//       console.error('Raw text received:', jsonString); // Log the problematic string
//       // Return the raw string with a warning if parsing fails
//       res.status(200).json({
//         rawResponse: jsonString,
//         warning:
//           'Gemini response received but failed to parse as JSON. Returning raw text.',
//         errorDetails: parseError instanceof Error ? parseError.message : String(parseError),
//       });
//     }
//   } catch (error: unknown) {
//     console.error('Error calling Gemini API:', error);

//     // Check if it's a specific Gemini API error type if needed, otherwise handle generically
//     const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

//     // You might want to inspect the 'error' object further for details from the SDK
//     // e.g., error.status, error.details etc. if available

//     res.status(500).json({
//       error: 'Failed to process request with Gemini',
//       details: errorMessage,
//     });
//   }
// }
















// // /pages/api/gemini.ts
// import type { NextApiRequest, NextApiResponse } from 'next';
// import { GoogleGenAI } from '@google/genai';

// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// const EXTRACTION_PROMPT = `
// Analysez le texte OCR d'une facture (de Auchan ou Super U) et extrayez les informations suivantes dans un objet JSON au format strict suivant :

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

// Règles d’extraction :
// 1. **Nom et adresse du commerçant** : Trouvez les mots "AUCHAN", "SUPER U" ou équivalents, puis récupérez l'adresse qui suit immédiatement.
// 2. **Numéro de facture ou ticket** : Recherche des mots-clés tels que "NUMERO TICKET", "N° FACTURE", "TRANSACTION FISCALE", "TICKET N°", etc.
// 3. **Date et Heure** : Recherchez une date dans le format **JJ/MM/AAAA** ou **AAAA-MM-JJ**, et une heure dans le format **HH:MM:SS**.
// 4. **Montants** : 
//    - **Total TTC** après les mots : "NET À PAYER", "A PAYER", "TOTAL TTC", "NET MONTANT TVA".
//    - **Montant TVA** après les mots : "TVA", "TVA C", "Montant TVA".
//    - Remplacez les virgules par des points (par exemple, "7,04" devient "7.04").
// 5. **Ligne de produits** : Recherchez les lignes avec la structure "DESCRIPTION DU PRODUIT  xQté  PU" (par exemple "PATES 3 0,85"). Excluez les lignes telles que "TOTAL", "TVA", "NET".

// Exemple d'extraction :
// Texte :
// "AUCHAN
// 123 AVENUE DE LA LIBERTÉ
// TVA: FR12345678901
// NUMERO TICKET: 58197
// DATE: 22/02/2025 19:57:29
// NET MONTANT TVA 7,04 0,42
// PATES 3 0,85"

// → JSON :
// {
//   "merchant": {
//     "name": "AUCHAN",
//     "address": "123 AVENUE DE LA LIBERTÉ",
//     "vat_number": "FR12345678901"
//   },
//   "transaction": {
//     "total_ttc": 7.04,
//     "tva_amount": 0.42,
//     "invoice_number": "58197",
//     "date": "2025-02-22",
//     "time": "19:57:29"
//   },
//   "items": [
//     {
//       "description": "PATES",
//       "quantity": 3,
//       "unit_price": 0.85
//     }
//   ]
// }

// Merci de corriger les erreurs typographiques dues à l’OCR si nécessaire.
// `;

// export default async function handler(req: NextApiRequest, res: NextApiResponse) {
//   if (req.method !== 'POST') return res.status(405).end();

//   const { ocrText } = req.body;

//   try {
//     const response = await ai.models.generateContent({
//       model: 'gemini-2.0-flash',
//       contents: [EXTRACTION_PROMPT, ocrText],
//     });

//     const rawText = response.text || '';

//     // Nettoyage du texte pour le parsing JSON
//     const jsonString = rawText.replace(/```json|```/g, '').trim();

//     try {
//       const parsed = JSON.parse(jsonString);
//       res.status(200).json(parsed);
//     } catch (err) {
//       console.error('Erreur parsing JSON:', err);
//       res.status(200).json({ raw: rawText, warning: 'Échec du parsing, JSON renvoyé brut.' });
//     }
//   } catch (err: unknown) {
//     if (err instanceof Error) {
//       console.error('Erreur API Gemini:', err.message);
//       res.status(500).json({ error: 'Erreur Gemini', detail: err.message });
//     } else {
//       console.error('Erreur inattendue:', err);
//       res.status(500).json({ error: 'Erreur Gemini', detail: 'Erreur imprévu lors de l’appel à l’API.' });
//     }
//   }
// }









// // /pages/api/gemini.ts
// import type { NextApiRequest, NextApiResponse } from 'next';
// import axios from 'axios';

// const EXTRACTION_PROMPT = `Analysez le texte OCR d'une facture (peut provenir de Auchan ou Super U) et extrayez les informations suivantes dans un objet JSON strictement formaté comme suit :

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

// Règles d’extraction :
// 1. **Nom et adresse du commerçant** : Détectez les mots "AUCHAN", "SUPER U" ou équivalent, puis récupérez l'adresse immédiatement en dessous ou à proximité.
// 2. **Numéro de facture ou ticket** :
//    - Mots-clés : "NUMERO TICKET", "N° FACTURE", "TRANSACTION FISCALE", "TICKET N°", etc.
// 3. **Date et Heure** :
//    - Recherchez une date au format **JJ/MM/AAAA** ou **AAAA-MM-JJ**
//    - L'heure est souvent dans le format **HH:MM:SS**
// 4. **Montants** :
//    - **Total TTC** après : "NET À PAYER", "A PAYER", "TOTAL TTC", "NET MONTANT TVA"
//    - **Montant TVA** après : "TVA", "TVA C", "Montant TVA"
//    - Remplacez les virgules **par des points** pour assurer le bon format numérique (ex. 7,04 → 7.04)
// 5. **Ligne de produits** :
//    - Recherchez les lignes de type : "PRODUIT DESCRIPTION  xQté  PU"
//    - Par exemple : "PATES 3 0,85" → description = "PATES", quantity = 3, unit_price = 0.85
//    - Évitez les lignes comme "TOTAL", "TVA", "NET", etc.

// Exemples d’extraction :
// ---
// Texte :  
// "AUCHAN  
// 123 AVENUE DE LA LIBERTÉ  
// TVA: FR12345678901  
// NUMERO TICKET: 58197  
// DATE: 22/02/2025 19:57:29  
// NET MONTANT TVA 7,04 0,42  
// PATES 3 0,85"

// → JSON :
// {
//   "merchant": {
//     "name": "AUCHAN",
//     "address": "123 AVENUE DE LA LIBERTÉ",
//     "vat_number": "FR12345678901"
//   },
//   "transaction": {
//     "total_ttc": 7.04,
//     "tva_amount": 0.42,
//     "invoice_number": "58197",
//     "date": "2025-02-22",
//     "time": "19:57:29"
//   },
//   "items": [
//     {
//       "description": "PATES",
//       "quantity": 3,
//       "unit_price": 0.85
//     }
//   ]
// }
// ---

// Ne renvoyez que l’objet JSON sans aucun texte explicatif. Corrigez les erreurs typographiques dues à l’OCR si nécessaire.
// `;

// export default async function handler(req: NextApiRequest, res: NextApiResponse) {
//   if (req.method !== 'POST') return res.status(405).end();

//   const { ocrText } = req.body;

//   try {
//     const response = await axios.post(
//       'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
//       {
//         contents: [
//           { parts: [{ text: EXTRACTION_PROMPT }] },
//           { parts: [{ text: ocrText }] }
//         ]
//       },
//       {
//         headers: {
//           'Content-Type': 'application/json',
//           'x-goog-api-key': process.env.GEMINI_API_KEY!,
//         },
//       }
//     );

//     const rawText = response.data.candidates?.[0]?.content?.parts?.[0]?.text || '';

//     // Suppression des ```json éventuels
//     const jsonString = rawText.replace(/```json|```/g, '').trim();

//     try {
//       const parsed = JSON.parse(jsonString);
//       res.status(200).json(parsed);
//     } catch (err) {
//       console.error('Erreur parsing JSON:', err);
//       res.status(200).json({ raw: rawText, warning: 'Échec du parsing, JSON renvoyé brut.' });
//     }
//   } catch (err: unknown) {
//     if (axios.isAxiosError(err)) {
//       console.error(err.response?.data || err.message);
//       res.status(500).json({ error: 'Erreur Gemini', detail: err.message });
//     } else {
//       console.error('Unexpected error:', err);
//       res.status(500).json({ error: 'Erreur Gemini', detail: 'Unexpected error occurred.' });
//     }
//  }
// }
// import { GoogleGenAI } from "@google/genai";

// const ai = new GoogleGenAI({ apiKey: "YOUR_API_KEY" });

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.0-flash",
//     contents: "Explain how AI works in a few words",
//   });
//   console.log(response.text);
// }

// main();