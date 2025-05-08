// app/api/analyze/route.ts


import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialisation de l'instance GoogleGenerativeAI avec la clé API Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!); // Assure-toi que la clé est bien dans ton fichier .env

// Fonction POST pour traiter les requêtes
export async function POST(req: Request) {
  try {
    // Extraction du texte OCR envoyé dans la requête
    const { text } = await req.json();

    // Création du prompt pour structurer le texte OCR en un objet JSON
    const prompt = `
Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

{
    "nom_commercant": "...",
    "adresse": "...",
    "numero_TVA": "...",
    "telephone": "...",
    "date": "...",
    "heure": "...",
    "produits": [
        { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
    ],
    "total_TTC": ...
}

Texte OCR : """${text}"""

Retourne uniquement un JSON propre sans explication.
        `;

    // Récupération du modèle génératif Gemini-1.5-pro
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    // Génération du contenu structuré à partir du prompt
    const result = await model.generateContent(prompt);

    // Extraction de la réponse textuelle générée par le modèle
    const response = result.response.text(); // Format texte, à parser si nécessaire
const content = result.response.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
// Log pour debug
console.log("Réponse Gemini:", content);
return NextResponse.json({ json: content });

    // Retourne la réponse sous forme de JSON
    return NextResponse.json({ json: response });
  } catch (error: unknown) {
  // Gestion des erreurs
   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   if (typeof error === "object" && error !== null && "status" in error && (error as any).status === 429) {
    return NextResponse.json({
      error: 'Quota exceeded. Please wait and try again later.',
      retryAfter: '30s'
    }, { status: 429 });
  }
    
  console.error("Erreur Gemini :", error);
  return NextResponse.json(
    {
      error: "Erreur Gemini",
      message: error instanceof Error ? error.message : JSON.stringify(error),
    },
    { status: 500 }
  );
}
}































// import { NextResponse } from 'next/server';

// export async function POST(req: Request) {
//   try {
//     const { text } = await req.json();

//     // Création du prompt pour structurer le texte en JSON
//     const prompt = `
//     Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

//     Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

//     {
//       "nom_commercant": "...",
//       "adresse": "...",
//       "numero_TVA": "...",
//       "telephone": "...",
//       "date": "...",
//       "heure": "...",
//       "produits": [
//         { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
//       ],
//       "total_TTC": ...
//     }

//     Texte OCR : """${text}"""

//     Retourne uniquement un JSON propre sans explication.
//     `;

//     // Vérifie les modèles disponibles
//     const listModelsResponse = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`);
//     const listModelsData = await listModelsResponse.json();
//     console.log('Models disponibles:', listModelsData); // Affiche les modèles disponibles

//     // Si le modèle est disponible, effectue la requête generateContent
//     const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         contents: [
//           {
//             parts: [
//               { text: prompt }
//             ]
//           }
//         ]
//       })
//     });

//     // Vérifie si la réponse est correcte
//     if (!res.ok) {
//       throw new Error(`Erreur API Gemini : ${res.statusText}`);
//     }

//     const data = await res.json();

//     return NextResponse.json({ json: data.response.text });

//   } catch (error) {
//     console.error('Erreur Gemini :', error);
//     return NextResponse.json(
//       { error: 'Erreur Gemini', message: error instanceof Error ? error.message : String(error) },
//       { status: 500 }
//     );
//   }
// }

// import { NextResponse } from 'next/server';
// import { GoogleGenerativeAI } from '@google/generative-ai';

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!); // Assure-toi que la clé est dans .env.local

// export async function POST(req: Request) {
//   try {
//     // Récupère le texte OCR envoyé dans la requête
//     const { text } = await req.json();

//     // Création du prompt pour structurer le texte en JSON
//     const prompt = `
//     Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

//     Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

//     {
//       "nom_commercant": "...",
//       "adresse": "...",
//       "numero_TVA": "...",
//       "telephone": "...",
//       "date": "...",
//       "heure": "...",
//       "produits": [
//         { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
//       ],
//       "total_TTC": ...
//     }

//     Texte OCR : """${text}"""

//     Retourne uniquement un JSON propre sans explication.
//     `;

//     // Utilisation de Gemini pour générer le contenu structuré
//     const model = genAI.getGenerativeModel({ model: "gemini-pro" });
//     const result = await model.generateContent(prompt);

//     // Récupération du texte généré et le retourner sous forme de JSON
//     const response = result.response.text();

//     return NextResponse.json({ json: response });

//   } catch (error) {
//     console.error('Erreur Gemini :', error);
//     return NextResponse.json(
//       { error: 'Erreur Gemini', message: error instanceof Error ? error.message : String(error) },
//       { status: 500 }
//     );
//   }
// }
