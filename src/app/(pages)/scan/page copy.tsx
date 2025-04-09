'use client';
import { useState, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Scan, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.pdf'] },
    maxFiles: 1,
    onDrop: (files) => handleFileSelect(files[0]),
  });

  const handleFileSelect = (file: File) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setProgress(0);
    setOcrText('');
    setResult('');
  };

  const handleUpload = async () => {
    if (!image) return;
    
    setLoading(true);
    try {
      setProgress(10);
      // Étape OCR
      const { data } = await Tesseract.recognize(image, 'fra', {
        logger: ({ progress }) => setProgress(Math.floor(progress * 50)),
      });
      setOcrText(data.text);
      setProgress(60);

      // Étape analyse IA
      const res = await fetch('/api/geminie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: data.text }),
      });
      
      if (!res.ok) throw new Error('Erreur serveur');
      
      const { json } = await res.json();
      setResult(json);
      console.log()
      setProgress(100);
    } catch (error) {
      console.error('Erreur:', error);
      alert("Échec de l'analyse. Veuillez réessayer.");
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">Analyse de Facture Intelligente</h1>

      {/* Zone de dépôt */}
      <div
        {...getRootProps()}
        className="border-2 border-dashed border-gray-300 rounded-xl aspect-video flex flex-col justify-center items-center cursor-pointer hover:border-blue-500 transition-colors bg-gray-50"
      >
        <input {...getInputProps()} />
        {imagePreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img 
            src={imagePreview} 
            alt="Preview" 
            className="object-contain max-h-96 w-full p-4"
          />
        ) : (
          <div className="text-center space-y-4 text-gray-500">
            <UploadCloud className="mx-auto w-12 h-12" />
            <p className="text-lg">Glissez votre facture ici ou cliquez pour importer</p>
            <span className="text-sm text-gray-400">Formats supportés: PNG, JPG, PDF</span>
          </div>
        )}
      </div>

      {/* Contrôles */}
      <div className="flex gap-4 flex-wrap justify-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        />
        
        <Button
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 flex-1"
        >
          <Scan className="w-4 h-4" />
          Sélectionner un fichier
        </Button>

        <Button
          onClick={handleUpload}
          disabled={!image || loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
          size="lg"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyse en cours...
            </div>
          ) : (
            'Lancer l\'analyse'
          )}
        </Button>
      </div>

      {/* Indicateur de progression */}
      {progress > 0 && (
        <div className="space-y-2">
          <Progress value={progress} className="h-3 bg-gray-100" />
          <span className="text-sm text-gray-500">{progress}% complété</span>
        </div>
      )}

      {/* Résultats */}
      <div className="space-y-6">
        {ocrText && (
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h2 className="font-semibold text-lg mb-4">Texte extrait</h2>
            <pre className="text-sm whitespace-pre-wrap font-mono bg-white p-4 rounded-md">
              {ocrText}
            </pre>
          </div>
        )}

        {result && (
          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h2 className="font-semibold text-lg mb-4">Résultats d'analyse</h2>
            <pre className="text-sm whitespace-pre-wrap bg-white p-4 rounded-md">
              {JSON.stringify(result, null, 2)}
              {/* {JSON.stringify(JSON.parse(result), null, 2)} */}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}














// "use client";

// import { useRef, useState } from "react";
// import { useDropzone } from "react-dropzone";
// import { Button } from "@/components/ui/button";
// import { Progress } from "@/components/ui/progress";
// import { Camera, UploadCloud } from "lucide-react";
// import { recognizeText } from "@/lib/tesseractClient";
// import axios from "axios";
// import { Geminiesponse } from "@/lib/types";

// export default function Home() {
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [imageUrl, setImageUrl] = useState<string | null>(null);
//   const [selectedFile, setSelectedFile] = useState<File | null>(null);
//   const [progress, setProgress] = useState<number>(0);
//   const [extractedData, setExtractedData] = useState<Geminiesponse | null>(null);
//   const [points, setPoints] = useState<number | null>(null);

//   const { getRootProps, getInputProps } = useDropzone({
//     accept: {
//       "image/*": [],
//     },
//     maxFiles: 1,
//     onDrop: (files: File[]) => {
//       const file = files[0];
//       if (file) {
//         const preview = URL.createObjectURL(file);
//         setImageUrl(preview);
//         setSelectedFile(file);
//         setProgress(0);
//         setExtractedData(null);
//         setPoints(null);
//       }
//     },
//   });

//   // const processReceipt = async () => {
//   //   if (!selectedFile) return;

//   //   setProgress(10);
//   //   setExtractedData(null);
//   //   setPoints(null);

//   //   try {
//   //     const text = await recognizeText(selectedFile);
//   //     setProgress(60);

//   //     const response = await axios.post("/api/geminie", { text });
//   //     const json = response.data;

//   //     setExtractedData(json);
//   //     setProgress(100);

//   //     if (json.total) {
//   //       const montant = parseFloat(json.total);
//   //       if (!isNaN(montant)) {
//   //         setPoints(Math.floor(montant));
//   //       }
//   //     }
//   //   } catch (error) {
//   //     console.error("Erreur lors de l'analyse :", error);
//   //     alert("Une erreur s'est produite pendant l'analyse.");
//   //   }
//   // };
//   const processReceipt = async () => {
//     if (!selectedFile) return;
  
//     setProgress(10);
//     setExtractedData(null);
//     setPoints(null);
  
//     try {
//       const text = await recognizeText(selectedFile);
//       console.log("Texte extrait :", text);
//       setProgress(60);
//       const response = await axios.post("http://localhost:3000/api/geminie", {   ocrText: text, }); // <-- Suppression du 'e' final
//       const json = response.data;
  
//       setExtractedData(json);
//       setProgress(100);
  
//       if (json.total) {
//         const montant = parseFloat(json.total);
//         if (!isNaN(montant)) {
//           setPoints(Math.floor(montant));
//         }
//       }
//     } catch (error) {
//       console.error("Erreur lors de l'analyse :", error);
//       alert("Une erreur s'est produite pendant l'analyse. Vérifiez la console pour plus de détails.");
//     }
//   };
//   return (
//     <main className="max-w-2xl mx-auto p-4 space-y-6">
//       <div
//         {...getRootProps()}
//         className="border-2 border-dashed rounded-xl aspect-video flex justify-center items-center cursor-pointer"
//       >
//         <input {...getInputProps()} />
//         {imageUrl ? (
//           // eslint-disable-next-line @next/next/no-img-element
//           <img
//             src={imageUrl}
//             alt="Image facture"
//             className="object-contain max-h-96"
//           />
//         ) : (
//           <div className="text-center space-y-2">
//             <UploadCloud className="mx-auto w-8 h-8" />
//             <p>Glissez une image ici ou cliquez pour importer</p>
//           </div>
//         )}
//       </div>

//       <div className="flex gap-2">
//         <Button
//           variant="outline"
//           className="flex items-center gap-2 flex-1"
//           onClick={() => fileInputRef.current?.click()}
//         >
//           <Camera className="w-4 h-4" />
//           Importer une photo
//         </Button>
//         <input
//           ref={fileInputRef}
//           type="file"
//           accept="image/*"
//           hidden
//           onChange={(e) => {
//             const file = e.target.files?.[0];
//             if (file) {
//               const preview = URL.createObjectURL(file);
//               setImageUrl(preview);
//               setSelectedFile(file); // <-- on mémorise le fichier ici aussi
//               setProgress(0);
//               setExtractedData(null);
//               setPoints(null);
//             }
//           }}
//         />
//         <Button
//           onClick={processReceipt}
//           disabled={!selectedFile}
//           className="flex-1 min-h-16"
//           size="lg"
//         >
//           Valider la facture
//         </Button>
//       </div>

//       {progress > 0 && progress < 100 && (
//         <Progress value={progress} className="w-full h-4" />
//       )}

//       {extractedData && (
//         <div className="bg-gray-100 p-4 rounded-lg space-y-2">
//           <h3 className="font-semibold text-lg">Données extraites :</h3>
//           <pre className="whitespace-pre-wrap text-sm text-gray-800">
//             {JSON.stringify(extractedData, null, 2)}
//           </pre>
//         </div>
//       )}

//       {points !== null && (
//         <div className="text-center text-xl font-bold text-green-600">
//           🎉 Vous avez gagné {points} points !
//         </div>
//       )}
//     </main>
//   );
// }
