// tesseractClient.ts
import { createWorker } from 'tesseract.js';

export const recognizeText = async (image: File): Promise<string> => {
  const worker = await createWorker('fra', 1, {
    logger: ({ progress, status }) => {
      console.log(`[OCR] ${status}: ${(progress * 100).toFixed(2)}%`);
    },
  });

  const {
    data: { text },
  } = await worker.recognize(image);

  await worker.terminate();

  // Nettoyage du texte OCR
  const cleanedText = text
    .replace(/(\d)\s+(\d)/g, '$1$2')
    .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2')
    .replace(/,(\d{2})/g, '.$1')
    .replace(/[�]/g, '');

  return cleanedText;
};