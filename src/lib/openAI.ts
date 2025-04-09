// lib/openai.ts
import { OpenAI } from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // à mettre dans le .env.local
});
