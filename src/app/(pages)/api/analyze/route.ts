// app/api/analyze/route.ts
import { NextResponse } from 'next/server';
import { openai } from '@/lib/openAI';

export async function POST(req: Request) {
  const { text } = await req.json();


const prompt = `Tu es un expert en structuration de documents. Tu dois interpréter un texte brut extrait par OCR (reconnaissance optique de caractères) à partir d’une facture.

Objectif : transformer ce texte en un objet JSON bien structuré, comme ci-dessous :

json
Copy
Edit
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
Règles :

Ignore les lignes inutiles comme “MERCI ET À BIENTÔT”, “EMPLOYE”, etc.

Regroupe les informations éparpillées (nom, adresse, TVA)

Si le produit est répété, affiche-le deux fois (pas besoin de regrouper)

Si la quantité est absente, suppose 1

Corrige les valeurs numériques si mal extraites

Texte OCR à analyser : """
${text} """

Retourne uniquement un JSON propre, sans explication.`

try {
    const chatCompletion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
    });
  
    return NextResponse.json({
      json: chatCompletion.choices[0].message.content,
    });
  } catch (err) {
    console.error('Erreur GPT :', err);
    return NextResponse.json(
      { error: 'Erreur GPT', message: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }

}