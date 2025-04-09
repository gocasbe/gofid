"use client";

import { useState, useRef } from "react";

import Tesseract from "tesseract.js";
import { useDropzone } from "react-dropzone";
import {
  UploadCloud,
  Scan,
  Loader2,
  Upload,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";


// Interface
interface FactureData {
  [key: string]: string | number | boolean | Array<Record<string, string>> | null | undefined;
  total?: string;
  montant?: string;
  date?: string;
  fournisseur?: string;
  produits?: Array<Record<string, string>>;
}











export default function InvoiceScanner() {
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".pdf"] },
    maxFiles: 1,
    onDrop: (files) => handleFileSelect(files[0]),
  });

  const handleFileSelect = (file: File) => {
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setProgress(0);
    setOcrText("");
    setResult(null);
    setError(null);
    console.log("Fichier sélectionné :", file);
  };

  const cleanJsonResponse = (jsonString: string) => {
    try {
      // Remove markdown code blocks if present
      const cleaned = jsonString
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      // Parse to validate JSON
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("Failed to clean JSON:", e);
      throw new Error("Invalid JSON format from API");
    }
  };

  const handleUpload = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      setProgress(10);

      // OCR Processing
      const { data } = await Tesseract.recognize(image, "fra", {
        logger: ({ progress }) => setProgress(Math.floor(progress * 50)),
      });
      setOcrText(data.text);
      setProgress(60);

      // AI Analysis
      const res = await fetch("/api/geminie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: data.text }),
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const { json } = await res.json();
      const parsedResult = cleanJsonResponse(json);

      setResult(parsedResult);
      setProgress(100);
    } catch (error) {
      console.error("Processing error:", error);
      setError(
        error instanceof Error ? error.message : "Unknown error occurred"
      );
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  const resetForm = () => {
    setImage(null);
    setImagePreview(null);
    setOcrText("");
    setResult(null);
    setError(null);
  };
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCamera, setShowCamera] = useState(false);

  const captureFromCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const video = videoRef.current;

      if (video) {
        video.srcObject = stream;

        // Attendre la stabilisation de la caméra
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Convert to file
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "camera-capture.png", {
              type: "image/png",
            });
            handleFileSelect(file);
            stream.getTracks().forEach((track) => track.stop());
            setShowCamera(false);
          }
        }, "image/png");
      }
    } catch (error) {
      console.error("Erreur d'accès à la caméra :", error);
      alert("Impossible d'accéder à la caméra.");
    }
  };


  const validerFacture = async () => {
    if (!result) {
      alert("Aucune donnée à valider");
      return;
    }
  
    setLoading(true);
  
    try {
      // Création de l'objet facture normalisé
      const facture: FactureData = {
        ...result,
        montantNumerique: parseFloat(result.total || result.montant || "0"),
        dateValidation: new Date().toISOString()
      };
  
      // Vérification du montant minimum (1€)
      if (typeof facture.montantNumerique !== "number" || facture.montantNumerique < 1) {
        alert("Le montant minimum doit être d'au moins 1€ et de type Number");
        return;
      }
  
      // Calcul des points (10€ = 1 point)
      const points = Math.floor(facture.montantNumerique / 10);
  
      // Envoi à l'API (simulé ici)
      const response = await fetch('/api/validation-facture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          facture,
          points,
          userId: "ID_UTILISATEUR" // À remplacer par l'ID réel
        }),
      });
  
      if (!response.ok) {
        throw new Error("Erreur lors de la validation");
      }
  
      // Affichage du succès
      alert(`✅ Facture validée ! Vous avez gagné ${points} points GoFid.`);
  
      // Réinitialisation ou redirection
      // setImage(null);
      // setImagePreview(null);
      // setResult(null);
  
    } catch (error) {
      console.error("Erreur de validation :", error);
      alert("Erreur lors de la validation de la facture");
    } finally {
      setLoading(false);
    }
  };


















  return (
    <main className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">Scanner de Factures</h1>

      {/* Drop Zone */}
      <div
      {...getRootProps()}
      className="border-2 border-dashed border-gray-300 rounded-xl min-h-[300px] flex flex-col justify-center items-center cursor-pointer hover:border-blue-500 transition-colors bg-gray-50"
      >
      <input {...getInputProps()} />
      {imagePreview ? (
        <div className="relative w-full h-full p-4">
        <img
          src={imagePreview}
          alt="Invoice preview"
          className="object-contain max-h-[400px] w-full mx-auto"
        />
        </div>
      ) : (
        <div className="text-center space-y-4 text-gray-500 p-8">
        <UploadCloud className="mx-auto w-12 h-12" />
        <p className="text-lg">
          Glissez-déposez votre facture ou cliquez pour parcourir
        </p>
        <span className="text-sm text-gray-400">
          Formats supportés: PNG, JPG, JPEG
        </span>
        </div>
      )}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) =>
        e.target.files?.[0] && handleFileSelect(e.target.files[0])
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) handleFileSelect(file);
        }}
      />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) handleFileSelect(file);
        }}
      />

      <div className="flex flex-col sm:flex-row gap-4 w-full">
        <Button
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-2 md:h-16 h-16"
        >
        <Upload className="w-4 h-4" />
        Importer une image
        </Button>

        <Button
        variant="default"
        onClick={() => cameraInputRef.current?.click()}
        className="flex items-center gap-2 sm:hidden md:h-16 h-16"
        >
        <Scan className="w-4 h-4" />
        Utiliser la caméra
        </Button>

        <Button
        onClick={handleUpload}
        disabled={!image || loading}
        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white h-20 md:h-16"
        // size="lg"
        >
        {loading ? (
          <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Veuillez patienter ...
          </div>
        ) : (
          "Analyser la facture"
        )}
        </Button>
      </div>
      </div>
      {showCamera && (
      <div className="relative">
        <video
        ref={videoRef}
        autoPlay
        className="w-full rounded-md border border-gray-400"
        />
        <Button
        className="mt-2 bg-black text-white"
        onClick={captureFromCamera}
        >
        Capturer l'image
        </Button>
      </div>
      )}
      {/* Progress */}
      {progress > 0 && (
      <div className="space-y-2">
        <Progress value={progress} className="h-2 bg-gray-100" />
        <div className="flex justify-between text-sm text-gray-500">
        <span>Progress: {progress}%</span>
        {progress === 100 && (
          <span className="text-green-500 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" /> Complete
          </span>
        )}
        </div>
      </div>
      )}

      {/* Error Display */}
      {error && (
      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
        <div className="flex items-center gap-2 text-red-600">
        <XCircle className="w-5 h-5" />
        <h3 className="font-medium">Error</h3>
        </div>
        <p className="mt-2 text-sm text-red-700">{error}</p>
        <Button
        variant="outline"
        size="sm"
        className="mt-3"
        onClick={resetForm}
        >
        Try Again
        </Button>
      </div>
      )}

      {/* Results */}
      <div className="space-y-6">
      {ocrText && (
        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
        <span className="text-green-500 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" /> Extraction réussie
        </span>
        </div>
      )}

      {result && (
  <div className="space-y-6">
    <div className="bg-green-50 p-6 rounded-lg border border-green-200">
      <h2 className="font-semibold text-lg mb-4">Facture analysée</h2>
      <div className="space-y-4">
        {Object.entries(result).map(([key, value]) => {
          if (key.toLowerCase() === "produits" && Array.isArray(value)) {
            return (
              <div key={key} className="overflow-x-auto">
                <h3 className="font-medium text-gray-700 mb-2">Détails des produits</h3>
                <table className="w-full text-sm border border-collapse border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      {Object.keys(value[0] || {}).map((col, index) => (
                        <th key={index} className="border px-3 py-2 text-left">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {value.map((prod: Record<string, string>, idx: number) => (
                      <tr key={idx} className="border-t even:bg-gray-50">
                        {Object.values(prod).map((v, i) => (
                          <td key={i} className="border px-3 py-2">
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          } else if (key.toLowerCase() === "total" || key.toLowerCase() === "montant") {
            return (
              <div key={key} className="bg-white p-4 rounded-md border border-gray-200">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium text-gray-700">Montant total</h3>
                  <p className="text-lg font-bold text-blue-600">
                    {String(value)} €
                  </p>
                </div>
              </div>
            );
          } else {
            return (
              <div key={key} className="bg-white p-3 rounded-md border border-gray-200">
                <h3 className="font-medium text-gray-700 capitalize">
                  {key}
                </h3>
                <p className="text-gray-900 font-semibold mt-1">
                  {String(value)}
                </p>
              </div>
            );
          }
        })}
      </div>
    </div>

    <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
      <h2 className="font-semibold text-lg mb-4">Validation</h2>
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-white p-4 rounded-md">
          <span className="font-medium">Points à gagner</span>
          <span className="text-xl font-bold text-green-600">
            {Math.floor(parseFloat(result.total || result.montant || 0) / 10)} pts
          </span>
        </div>
        
        <Button
          onClick={validerFacture}
          disabled={!image || loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Validation en cours...
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Confirmer et obtenir mes points
            </div>
          )}
        </Button>
      </div>
    </div>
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
