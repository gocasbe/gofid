// app/api/analyze/route.ts

import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Structured receipt interface
interface Receipt {
  nom_commercant?: string;
  adresse?: string;
  code_postal?: string;
  ville?: string;
  numero_TVA?: string;
  telephone?: string;
  date?: string;
  jour?: string;
  heure?: string;
  produits: {
    libelle: string;
    quantite: number;
    prix_unitaire: number;
  }[];
  total_TTC: number;
  methode_paiement?: string;
  employe?: string;
  message?: string;
}

// Initialize Google Generative AI with API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

/**
 * Process OCR text without AI when possible for faster results
 * Falls back to AI for complex or unclear receipts
 */
function processReceiptWithRegex(text: string): Receipt | null {
  // Check if it's a MADUKA receipt
  if (!text.includes("MADUKA")) {
    return null; // Not authorized receipt
  }

  const receipt: Receipt = {
    produits: [],
    total_TTC: 0
  };

  // Extract store info
  const nameMatch = text.match(/MADUKA[\s\S]*?SHOP/i);
  receipt.nom_commercant = nameMatch ? nameMatch[0].trim() : "MADUKA SP AFRICA SHOP";

  // Extract address
  const addressMatch = text.match(/PLACES DE (?:CUESHES|CUESMES) (\d+)/i);
  receipt.adresse = addressMatch ? `PLACES DE CUESMES ${addressMatch[1]}` : "";

  // Extract postal code and city
  const postalCityMatch = text.match(/(\d{4})[\s]*(?:CUESHES|CUESMES)/i);
  if (postalCityMatch) {
    receipt.code_postal = postalCityMatch[1];
    receipt.ville = "CUESMES";
  }

  // Extract phone number
  const phoneMatch = text.match(/\+(\d{2})[\s]*(\d{3})[\s]*(\d{2})[\s]*(\d{2})[\s]*(\d{2})/);
  receipt.telephone = phoneMatch ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}` : "";

  // Extract date and time
  const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
  receipt.date = dateMatch ? dateMatch[1] : "";

  const dayMatch = text.match(/(\d{2}\/\d{2}\/\d{4})\s+(LUN|MAR|MER|JEU|VEN|SAM|DIM)/i);
  receipt.jour = dayMatch ? dayMatch[2] : "";

  const timeMatch = text.match(/(\d{2}:\d{2})/);
  receipt.heure = timeMatch ? timeMatch[1] : "";

  // Extract TVA number
  const tvaMatch = text.match(/TVA:?\s*(BE\s*[\d\.\s]+)/i);
  receipt.numero_TVA = tvaMatch ? tvaMatch[1].replace(/\s+/g, "") : "";

  // Extract products with prices
  const lines = text.split("\n");
  let foundProducts = false;
  
  for (const line of lines) {
    // Check if we've reached the products section
    if (line.includes("POISSON") || line.includes("GRAINES")) {
      foundProducts = true;
    }
    
    // Once in products section, look for product lines
    if (foundProducts && !line.includes("TOTAL") && line.match(/.*€\d+\.\d{2}$/)) {
      const productMatch = line.match(/([A-Za-z\s]+)(?:\s+€(\d+\.\d{2}))/);
      
      if (productMatch) {
        receipt.produits.push({
          libelle: productMatch[1].trim(),
          quantite: 1, // Default quantity is 1
          prix_unitaire: parseFloat(productMatch[2])
        });
      }
    }
    
    // Extract total
    if (line.match(/TOTAL\s+€(\d+\.\d{2})/i)) {
      const totalMatch = line.match(/TOTAL\s+€(\d+\.\d{2})/i);
      receipt.total_TTC = totalMatch ? parseFloat(totalMatch[1]) : 0;
    }
    
    // Extract payment method
    if (line.match(/CB\d+\s+€(\d+\.\d{2})/i)) {
      receipt.methode_paiement = "CB";
    }
    
    // Extract employee info
    const employeeMatch = line.match(/EMPLOYE\s+(\d+)/i);
    if (employeeMatch) {
      receipt.employe = employeeMatch[1];
    }
    
    // Extract thank you message
    if (line.includes("MERCI ET A BIENTOT") || line.includes("MERCI ET À BIENTOT")) {
      receipt.message = "MERCI ET À BIENTOT";
    }
  }

  return receipt;
}

/**
 * Process OCR text using AI as primary method
 */
async function processReceiptWithAI(text: string): Promise<string> {
  // Enhanced prompt with more structure and context
  const prompt = `
Tu es un expert en structuration de tickets de caisse. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d'une facture ou ticket de caisse.

IMPORTANT: Le texte doit provenir d'un ticket "MADUKA SP AFRICA SHOP". Si ce nom n'apparaît pas dans le ticket, retourne simplement: {"error": "Cette facture n'est pas autorisée"}

Objectif: Transformer ce texte en JSON structuré avec le format suivant:
{
  "nom_commercant": "MADUKA SP AFRICA SHOP",
  "adresse": "PLACES DE CUESMES 39", 
  "code_postal": "7033",
  "ville": "CUESMES",
  "numero_TVA": "BE1008001234",
  "telephone": "+32 467 75 44 15",
  "date": "JJ/MM/AAAA",
  "jour": "LUN/MAR/MER/JEU/VEN/SAM/DIM",
  "heure": "HH:MM",
  "produits": [
    { 
      "libelle": "Nom du produit", 
      "quantite": 1, 
      "prix_unitaire": 10.00 
    }
  ],
  "total_TTC": 15.67,
  "methode_paiement": "CB",
  "employe": "01",
  "message": "MERCI ET À BIENTOT"
}

Notes importantes:
1. Les montants doivent être des nombres (pas des chaînes)
2. La quantité par défaut est 1 si non spécifiée
3. Standardise l'adresse, corrige les fautes d'OCR (ex: CUESHES → CUESMES)
4. Ne conserve que les informations présentes sur le ticket
5. Décompose bien chaque produit, même s'ils ont le même nom
6. Vérifie que la somme des prix des produits correspond au total

Texte OCR: """${text}"""

Retourne uniquement un JSON propre sans explication.
`;

  try {
    // Use Gemini 1.5 Pro for better text understanding
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Verify that the response is valid JSON
    JSON.parse(responseText);
    
    return responseText;
  } catch (error) {
    console.error("Erreur lors du traitement AI:", error);
    throw new Error("Échec du traitement AI");
  }
}

export async function POST(req: Request) {
  try {
    // Extract OCR text from request
    const { text } = await req.json();
    
    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Texte OCR invalide ou manquant" },
        { status: 400 }
      );
    }

    // Quick check to see if it's a MADUKA receipt
    if (!text.includes("MADUKA")) {
      return NextResponse.json(
        { error: "Cette facture n'est pas autorisée" },
        { status: 403 }
      );
    }
    
    // Try AI processing as primary method
    try {
      const aiResult = await processReceiptWithAI(text);
      
      // Parse AI result to check for errors
      const parsedResult = JSON.parse(aiResult);
      
      if (parsedResult.error) {
        return NextResponse.json(parsedResult, { status: 403 });
      }
      
      return NextResponse.json({ json: parsedResult });
      
    } catch (aiError) {
      console.error("Erreur traitement AI:", aiError);
      
      // AI failed, fall back to regex processing
      try {
        const regexResult = processReceiptWithRegex(text);
        
        // If not a MADUKA receipt or regex failed, return error
        if (regexResult === null) {
          return NextResponse.json(
            { error: "Cette facture n'est pas autorisée" },
            { status: 403 }
          );
        }
        
        // Check if regex parsing has minimal required data
        const hasMinimalData = regexResult.total_TTC > 0 && regexResult.produits.length > 0;
        
        if (hasMinimalData) {
          return NextResponse.json({ 
            json: regexResult,
            info: "Traitement de secours par regex suite à l'échec de l'IA"
          });
        } else {
          throw new Error("Données insuffisantes");
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (regexError) {
        return NextResponse.json(
          { error: "Échec du traitement du ticket", detail: "Ni l'IA ni le traitement de secours n'ont pu analyser le ticket" },
          { status: 422 }
        );
      }
    }

  } catch (error: unknown) {
    // Handle rate limit errors specifically
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (typeof error === "object" && error !== null && "status" in error && (error as any).status === 429) {
      return NextResponse.json({
        error: "Quota dépassé. Veuillez réessayer plus tard.",
        retryAfter: "30s"
      }, { status: 429 });
    }

    // Log and return generic error
    console.error("Erreur de traitement:", error);
    return NextResponse.json(
      {
        error: "Erreur de traitement",
        message: error instanceof Error ? error.message : JSON.stringify(error),
      },
      { status: 500 }
    );
  }

  /**
   * Helper function to validate and improve the AI result
   * Can be used to perform additional checks or corrections
   */

}





























// /* eslint-disable @typescript-eslint/no-explicit-any */
// // app/api/analyze/route.ts

// import { NextResponse } from "next/server";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// // Structured receipt interface
// interface Receipt {
//   nom_commercant?: string;
//   adresse?: string;
//   code_postal?: string;
//   ville?: string;
//   numero_TVA?: string;
//   telephone?: string;
//   date?: string;
//   jour?: string;
//   heure?: string;
//   produits: {
//     libelle: string;
//     quantite: number;
//     prix_unitaire: number;
//   }[];
//   total_TTC: number;
//   methode_paiement?: string;
//   employe?: string;
//   message?: string;
// }

// // Initialize Google Generative AI with API key
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// /**
//  * Process OCR text without AI when possible for faster results
//  * Falls back to AI for complex or unclear receipts
//  */
// function processReceiptWithRegex(text: string): Receipt | null {
//   // Check if it's a MADUKA receipt
//   if (!text.includes("MADUKA")) {
//     return null; // Not authorized receipt
//   }

//   const receipt: Receipt = {
//     produits: [],
//     total_TTC: 0
//   };

//   // Extract store info
//   const nameMatch = text.match(/MADUKA[\s\S]*?SHOP/i);
//   receipt.nom_commercant = nameMatch ? nameMatch[0].trim() : "MADUKA SP AFRICA SHOP";

//   // Extract address
//   const addressMatch = text.match(/PLACES DE (?:CUESHES|CUESMES) (\d+)/i);
//   receipt.adresse = addressMatch ? `PLACES DE CUESMES ${addressMatch[1]}` : "";

//   // Extract postal code and city
//   const postalCityMatch = text.match(/(\d{4})[\s]*(?:CUESHES|CUESMES)/i);
//   if (postalCityMatch) {
//     receipt.code_postal = postalCityMatch[1];
//     receipt.ville = "CUESMES";
//   }

//   // Extract phone number
//   const phoneMatch = text.match(/\+(\d{2})[\s]*(\d{3})[\s]*(\d{2})[\s]*(\d{2})[\s]*(\d{2})/);
//   receipt.telephone = phoneMatch ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}` : "";

//   // Extract date and time
//   const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
//   receipt.date = dateMatch ? dateMatch[1] : "";

//   const dayMatch = text.match(/(\d{2}\/\d{2}\/\d{4})\s+(LUN|MAR|MER|JEU|VEN|SAM|DIM)/i);
//   receipt.jour = dayMatch ? dayMatch[2] : "";

//   const timeMatch = text.match(/(\d{2}:\d{2})/);
//   receipt.heure = timeMatch ? timeMatch[1] : "";

//   // Extract TVA number
//   const tvaMatch = text.match(/TVA:?\s*(BE\s*[\d\.\s]+)/i);
//   receipt.numero_TVA = tvaMatch ? tvaMatch[1].replace(/\s+/g, "") : "";

//   // Extract products with prices
//   const lines = text.split("\n");
//   let foundProducts = false;
  
//   for (const line of lines) {
//     // Check if we've reached the products section
//     if (line.includes("POISSON") || line.includes("GRAINES")) {
//       foundProducts = true;
//     }
    
//     // Once in products section, look for product lines
//     if (foundProducts && !line.includes("TOTAL") && line.match(/.*€\d+\.\d{2}$/)) {
//       const productMatch = line.match(/([A-Za-z\s]+)(?:\s+€(\d+\.\d{2}))/);
      
//       if (productMatch) {
//         receipt.produits.push({
//           libelle: productMatch[1].trim(),
//           quantite: 1, // Default quantity is 1
//           prix_unitaire: parseFloat(productMatch[2])
//         });
//       }
//     }
    
//     // Extract total
//     if (line.match(/TOTAL\s+€(\d+\.\d{2})/i)) {
//       const totalMatch = line.match(/TOTAL\s+€(\d+\.\d{2})/i);
//       receipt.total_TTC = totalMatch ? parseFloat(totalMatch[1]) : 0;
//     }
    
//     // Extract payment method
//     if (line.match(/CB\d+\s+€(\d+\.\d{2})/i)) {
//       receipt.methode_paiement = "CB";
//     }
    
//     // Extract employee info
//     const employeeMatch = line.match(/EMPLOYE\s+(\d+)/i);
//     if (employeeMatch) {
//       receipt.employe = employeeMatch[1];
//     }
    
//     // Extract thank you message
//     if (line.includes("MERCI ET A BIENTOT") || line.includes("MERCI ET À BIENTOT")) {
//       receipt.message = "MERCI ET À BIENTOT";
//     }
//   }

//   return receipt;
// }

// /**
//  * Process OCR text using AI as primary method
//  */
// // eslint-disable-next-line @typescript-eslint/no-unused-vars
// async function processReceiptWithAI(text: string): Promise<string> {
//   // Enhanced prompt with more structure and context
//   const prompt = `
// Tu es un expert en structuration de tickets de caisse. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d'une facture ou ticket de caisse.

// IMPORTANT: Le texte doit provenir d'un ticket "MADUKA SP AFRICA SHOP". Si ce nom n'apparaît pas dans le ticket, retourne simplement: {"error": "Cette facture n'est pas autorisée"}

// Objectif: Transformer ce texte en JSON structuré avec le format suivant:
// {
//   "nom_commercant": "MADUKA SP AFRICA SHOP",
//   "adresse": "PLACES DE CUESMES 39", 
//   "code_postal": "7033",
//   "ville": "CUESMES",
//   "numero_TVA": "BE1008001234",
//   "telephone": "+32 467 75 44 15",
//   "date": "JJ/MM/AAAA",
//   "jour": "LUN/MAR/MER/JEU/VEN/SAM/DIM",
//   "heure": "HH:MM",
//   "produits": [
//     { 
//       "libelle": "Nom du produit", 
//       "quantite": 1, 
//       "prix_unitaire": 10.00 
//     }
//   ],
//   "total_TTC": 15.67,
//   "methode_paiement": "CB",
//   "employe": "01",
//   "message": "MERCI ET À BIENTOT"
// }

// Notes importantes:
// 1. Les montants doivent être des nombres (pas des chaînes)
// 2. La quantité par défaut est 1 si non spécifiée
// 3. Standardise l'adresse, corrige les fautes d'OCR (ex: CUESHES → CUESMES)
// 4. Ne conserve que les informations présentes sur le ticket
// 5. Décompose bien chaque produit, même s'ils ont le même nom
// 6. Vérifie que la somme des prix des produits correspond au total

// Texte OCR: """${text}"""

// Retourne uniquement un JSON propre sans explication.
// `;

//   try {
//     // Use Gemini 1.5 Pro for better text understanding
//     const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
//     const result = await model.generateContent(prompt);
//     const responseText = result.response.text();
    
//     // Verify that the response is valid JSON
//     JSON.parse(responseText);
    
//     return responseText;
//   } catch (error) {
//     console.error("Erreur lors du traitement AI:", error);
//     throw new Error("Échec du traitement AI");
//   }
// }

// export async function POST(req: Request) {
//   // try {
   
    
//     // Try AI processing as primary method
//     // try {
//     //   const aiResult = await processReceiptWithAI(text);
      
//     //   // Parse AI result to check for errors
//     //   const parsedResult = JSON.parse(aiResult);
      
//     //   if (parsedResult.error) {
//     //     return NextResponse.json(parsedResult, { status: 403 });
//     //   }
      
//     //   return NextResponse.json({ json: parsedResult });
      
//     // } catch (aiError) {
//     //   console.error("Erreur traitement AI:", aiError);
      
//       // AI failed, fall back to regex processing
//     try {
//        // Extract OCR text from request
//     const { text } = await req.json();
    
//     if (!text || typeof text !== "string") {
//       return NextResponse.json(
//         { error: "Texte OCR invalide ou manquant" },
//         { status: 400 }
//       );
//     }

//     // Quick check to see if it's a MADUKA receipt
//     if (!text.includes("MADUKA")) {
//       return NextResponse.json(
//         { error: "Cette facture n'est pas autorisée" },
//         { status: 403 }
//       );
//     }
//         const regexResult = processReceiptWithRegex(text);
        
//         // If not a MADUKA receipt or regex failed, return error
//       if (regexResult === null) {
//           return NextResponse.json(
//             { error: "Cette facture n'est pas autorisée" },
//             { status: 403 }
//           );
//     }
        
//         // Check if regex parsing has minimal required data
//         const hasMinimalData = regexResult.total_TTC > 0 && regexResult.produits.length > 0;
        
//         if (hasMinimalData) {
//           return NextResponse.json({ 
//             json: regexResult,
//             info: "Traitement de secours par regex suite à l'échec de l'IA"
//           });
//         } else {
//           throw new Error("Données insuffisantes");
//         }
//       // eslint-disable-next-line @typescript-eslint/no-unused-vars
//       } catch (regexError) {
//         return NextResponse.json(
//           { error: "Échec du traitement du ticket", detail: "Ni l'IA ni le traitement de secours n'ont pu analyser le ticket" },
//           { status: 422 }
//         );
//       }
    

//   // } catch (error: unknown) {
//   //   // Handle rate limit errors specifically
//   //   if (typeof error === "object" && error !== null && "status" in error && (error as any).status === 429) {
//   //     return NextResponse.json({
//   //       error: "Quota dépassé. Veuillez réessayer plus tard.",
//   //       retryAfter: "30s"
//   //     }, { status: 429 });
//   //   }

//   //   // Log and return generic error
//   //   console.error("Erreur de traitement:", error);
//   //   return NextResponse.json(
//   //     {
//   //       error: "Erreur de traitement",
//   //       message: error instanceof Error ? error.message : JSON.stringify(error),
//   //     },
//   //     { status: 500 }
//   //   );
//   // }
// }
//   /**
//    * Helper function to validate and improve the AI result
//    * Can be used to perform additional checks or corrections
//    */
//   // function validateAndImproveAIResult(aiResult: any): any {
//   //   if (!aiResult) return null;
    
//   //   // Fix common OCR errors that AI might have missed
//   //   if (aiResult.ville?.toUpperCase().includes("CUESH")) {
//   //     aiResult.ville = "CUESMES";
//   //   }
    
//   //   if (aiResult.adresse?.toUpperCase().includes("CUESH")) {
//   //     aiResult.adresse = aiResult.adresse.replace(/CUESHES/i, "CUESMES");
//   //   }
    
//   //   // Ensure products have quantities
//   //   if (Array.isArray(aiResult.produits)) {
//   //     aiResult.produits = aiResult.produits.map(product => {
//   //       if (!product.quantite || product.quantite < 1) {
//   //         product.quantite = 1;
//   //       }
//   //       return product;
//   //     });
//   //   }
    
//   //   // Verify total TTC matches sum of products if possible
//   //   if (Array.isArray(aiResult.produits) && aiResult.produits.length > 0 && aiResult.total_TTC) {
//   //     const calculatedTotal = aiResult.produits.reduce(
//   //       (sum, product) => sum + (product.prix_unitaire * product.quantite), 0
//   //     );
      
//   //     // If there's a significant difference, log it (possible error)
//   //     if (Math.abs(calculatedTotal - aiResult.total_TTC) > 0.02) {
//   //       console.warn(`Différence dans le total: calculé ${calculatedTotal} vs ticket ${aiResult.total_TTC}`);
//   //     }
//   //   }
    
//   //   return aiResult;
//   // }























// // // app/api/analyze/route.ts


// // import { NextResponse } from "next/server";
// // import { GoogleGenerativeAI } from "@google/generative-ai";

// // // Initialisation de l'instance GoogleGenerativeAI avec la clé API Gemini
// // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!); // Assure-toi que la clé est bien dans ton fichier .env

// // // Fonction POST pour traiter les requêtes
// // export async function POST(req: Request) {
// //   try {
// //     // Extraction du texte OCR envoyé dans la requête
// //     const { text } = await req.json();

// //     // Création du prompt pour structurer le texte OCR en un objet JSON
// //     const prompt = `
// // Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

// // Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

// // {
// //     "nom_commercant": "...",
// //     "adresse": "...",
// //     "numero_TVA": "...",
// //     "telephone": "...",
// //     "date": "...",
// //     "heure": "...",
// //     "produits": [
// //         { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
// //     ],
// //     "total_TTC": ...
// // }

// // Texte OCR : """${text}"""

// // Retourne uniquement un JSON propre sans explication.
// //         `;

// //     // Récupération du modèle génératif Gemini-1.5-pro
// //     const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

// //     // Génération du contenu structuré à partir du prompt
// //     const result = await model.generateContent(prompt);

// //     // Extraction de la réponse textuelle générée par le modèle
// //     const response = result.response.text(); // Format texte, à parser si nécessaire
// // const content = result.response.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
// // // Log pour debug
// // console.log("Réponse Gemini:", content);
// // return NextResponse.json({ json: content });

// //     // Retourne la réponse sous forme de JSON
// //     return NextResponse.json({ json: response });
// //   } catch (error: unknown) {
// //   // Gestion des erreurs
// //    // eslint-disable-next-line @typescript-eslint/no-explicit-any
// //    if (typeof error === "object" && error !== null && "status" in error && (error as any).status === 429) {
// //     return NextResponse.json({
// //       error: 'Quota exceeded. Please wait and try again later.',
// //       retryAfter: '30s'
// //     }, { status: 429 });
// //   }
    
// //   console.error("Erreur Gemini :", error);
// //   return NextResponse.json(
// //     {
// //       error: "Erreur Gemini",
// //       message: error instanceof Error ? error.message : JSON.stringify(error),
// //     },
// //     { status: 500 }
// //   );
// // }
// // }































// // import { NextResponse } from 'next/server';

// // export async function POST(req: Request) {
// //   try {
// //     const { text } = await req.json();

// //     // Création du prompt pour structurer le texte en JSON
// //     const prompt = `
// //     Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

// //     Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

// //     {
// //       "nom_commercant": "...",
// //       "adresse": "...",
// //       "numero_TVA": "...",
// //       "telephone": "...",
// //       "date": "...",
// //       "heure": "...",
// //       "produits": [
// //         { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
// //       ],
// //       "total_TTC": ...
// //     }

// //     Texte OCR : """${text}"""

// //     Retourne uniquement un JSON propre sans explication.
// //     `;

// //     // Vérifie les modèles disponibles
// //     const listModelsResponse = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`);
// //     const listModelsData = await listModelsResponse.json();
// //     console.log('Models disponibles:', listModelsData); // Affiche les modèles disponibles

// //     // Si le modèle est disponible, effectue la requête generateContent
// //     const res = await fetch(`https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
// //       method: 'POST',
// //       headers: { 'Content-Type': 'application/json' },
// //       body: JSON.stringify({
// //         contents: [
// //           {
// //             parts: [
// //               { text: prompt }
// //             ]
// //           }
// //         ]
// //       })
// //     });

// //     // Vérifie si la réponse est correcte
// //     if (!res.ok) {
// //       throw new Error(`Erreur API Gemini : ${res.statusText}`);
// //     }

// //     const data = await res.json();

// //     return NextResponse.json({ json: data.response.text });

// //   } catch (error) {
// //     console.error('Erreur Gemini :', error);
// //     return NextResponse.json(
// //       { error: 'Erreur Gemini', message: error instanceof Error ? error.message : String(error) },
// //       { status: 500 }
// //     );
// //   }
// // }

// // import { NextResponse } from 'next/server';
// // import { GoogleGenerativeAI } from '@google/generative-ai';

// // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!); // Assure-toi que la clé est dans .env.local

// // export async function POST(req: Request) {
// //   try {
// //     // Récupère le texte OCR envoyé dans la requête
// //     const { text } = await req.json();

// //     // Création du prompt pour structurer le texte en JSON
// //     const prompt = `
// //     Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

// //     Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

// //     {
// //       "nom_commercant": "...",
// //       "adresse": "...",
// //       "numero_TVA": "...",
// //       "telephone": "...",
// //       "date": "...",
// //       "heure": "...",
// //       "produits": [
// //         { "libelle": "...", "quantite": ..., "prix_unitaire": ... }
// //       ],
// //       "total_TTC": ...
// //     }

// //     Texte OCR : """${text}"""

// //     Retourne uniquement un JSON propre sans explication.
// //     `;

// //     // Utilisation de Gemini pour générer le contenu structuré
// //     const model = genAI.getGenerativeModel({ model: "gemini-pro" });
// //     const result = await model.generateContent(prompt);

// //     // Récupération du texte généré et le retourner sous forme de JSON
// //     const response = result.response.text();

// //     return NextResponse.json({ json: response });

// //   } catch (error) {
// //     console.error('Erreur Gemini :', error);
// //     return NextResponse.json(
// //       { error: 'Erreur Gemini', message: error instanceof Error ? error.message : String(error) },
// //       { status: 500 }
// //     );
// //   }
// // }
