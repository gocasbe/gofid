/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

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
import axios from "axios";
import useAutoLogin from "@/hooks/usecheckLogin";
import { toast } from "sonner";
import { useStores } from "@/services/store.apis";
import Loader from "@/components/loader/loader";

interface InvoiceData {
  adresse: string;
  telephone: string;
  date: string;
  heure: string;
  nom_commercant: string;
  total_TTC: number;
  numero_TVA: string;
  produits: Array<{
    libelle: string;
    quantite: number;
    prix_unitaire: number;
  }>;
}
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
export default function InvoiceScanner() {
  // Hook pour vérifier la connexion de l'utilisateur==============================
  useAutoLogin({ path: "/scan" });
  // Références et états pour la gestion de l'image et des résultats=========================
  const cameraInputRef = useRef<HTMLInputElement>(null);
  //variables================================================================================
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState("");
  const [result, setResult] = useState<Receipt | null>(null);
  const [loading2, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [magasinId, setMagasinId] = useState<number | null>(null);
  const url = process.env.BACKEND_URL;
  const router = useRouter();

  // Fetch les fichiers de l'API=========================================
  const { data: stores, isLoading: storesLoading, error: storesError } = useStores();

  useEffect(() => {
    if (storesError) {
      toast.error("Erreur lors de la récupération des magasins.", {
        duration: 4000,
        position: "bottom-left",
        icon: "❌",
        description: "Veuillez vérifier votre connexion ou réessayer plus tard.",
      });
    }
    if (storesLoading) {
      toast("Chargement des magasins...", {
        duration: 3000,
        position: "bottom-left",
        icon: "⏳",
        style: { backgroundColor: "#f0f0f0", color: "#333" },
      });
    } else {
      toast.dismiss();
    }
    if (stores) {
      const madukaStore = stores.find((store) => store.nom === "MADUKA");
      setMagasinId(madukaStore?.id ? Number(madukaStore.id) : null);
    }
  }, [storesError, storesLoading, stores]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".pdf"] },
    maxFiles: 1,
    onDrop: (files) => handleFileSelect(files[0]),
  });

  // Fonction pour gérer la sélection de fichiers===============================================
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
      const cleaned = jsonString.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleaned);
    } catch (e) {
      console.error("Failed to clean JSON:", e);
      throw new Error("Invalid JSON format from API");
    }
  };

  useEffect(() => {
    if (result != null) {
      postInvoice();
    }
  }, [result]);

  const handleUpload = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      setProgress(10);

      const { data } = await Tesseract.recognize(image, "fra", {
        logger: ({ progress }) => setProgress(Math.floor(progress * 50)),
      });

      console.log("Texte OCR :", data.text);
      setOcrText(data.text);
      setProgress(60);

      const receipt = processReceiptWithRegex(data.text);
      console.log("Reçu structuré :", receipt);
      if (!receipt) {
        throw new Error("Reçu non reconnu ou format MADUKA manquant.");
      }

      const missing: string[] = [];
      if (!receipt.date) missing.push("date");
      if (!receipt.total_TTC || receipt.total_TTC === 0) missing.push("total");
      if (receipt.produits.length === 0) missing.push("produits");
      if (!receipt.nom_commercant) missing.push("nom commerçant");

      if (missing.length > 0) {
        throw new Error(`Champs manquants : ${missing.join(", ")}`);
      }

      setResult(receipt);
      console.log("Reçu structuré :", receipt);
      setProgress(100);
    } catch (err) {
      console.error("Erreur de traitement :", err);
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      toast.error("Erreur de traitement", {
        duration: 5000,
        position: "top-right",
        icon: "⚠️",
        description: err instanceof Error ? err.message : "Erreur inconnue.",
      });
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 2000);
    }
  };

  function processReceiptWithRegex(text: string): Receipt | null {
    if (!text.includes("MADUKA")) return null;

    const receipt: Receipt = {
      produits: [],
      total_TTC: 0,
    };

    const nameMatch = text.match(/MADUKA[\s\S]*?SHOP/i);
    receipt.nom_commercant = nameMatch ? nameMatch[0].trim() : "";

    const addressMatch = text.match(/PLACES DE (?:CUESHES|CUESMES) (\d+)/i);
    receipt.adresse = addressMatch ? `PLACES DE CUESMES ${addressMatch[1]}` : "";

    const postalCityMatch = text.match(/(\d{4})[\s]*(?:CUESHES|CUESMES)/i);
    if (postalCityMatch) {
      receipt.code_postal = postalCityMatch[1];
      receipt.ville = "CUESMES";
    }

    const phoneMatch = text.match(/\+(\d{2})[\s]*(\d{3})[\s]*(\d{2})[\s]*(\d{2})[\s]*(\d{2})/);
    receipt.telephone = phoneMatch
      ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}`
      : "";

    const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
    receipt.date = dateMatch ? dateMatch[1] : "";

    const dayMatch = text.match(/(\d{2}\/\d{2}\/\d{4})\s+(LUN|MAR|MER|JEU|VEN|SAM|DIM)/i);
    receipt.jour = dayMatch ? dayMatch[2] : "";

    const timeMatch = text.match(/(\d{2}:\d{2})/);
    receipt.heure = timeMatch ? timeMatch[1] : "";

    const tvaMatch = text.match(/TVA:?\s*(BE\s*[\d\.\s]+)/i);
    receipt.numero_TVA = tvaMatch ? tvaMatch[1].replace(/\s+/g, "") : "";

    const lines = text.split("\n");
    let foundProducts = false;

    for (const line of lines) {
      if (line.includes("POISSON") || line.includes("GRAINES")) {
        foundProducts = true;
      }

      const productLine = line.trim();
      const priceMatch = productLine.match(/(.*?)(?:[tT\s]*)[£€](\d+\.\d{2})/);
      if (foundProducts && priceMatch) {
        const libelle = priceMatch[1].trim().replace(/[^A-Z\s]/gi, "");
        const prix = parseFloat(priceMatch[2]);

        receipt.produits.push({
          libelle: libelle || "Produit",
          quantite: 1,
          prix_unitaire: prix,
        });
      }

      const totalMatch = line.match(/TOTAL\s+[£€](\d+\.\d{2})/i);
      if (totalMatch) {
        receipt.total_TTC = parseFloat(totalMatch[1]);
      }

      const paymentMatch = line.match(/CB\d+\s+[£€](\d+\.\d{2})/i);
      if (paymentMatch) {
        receipt.methode_paiement = "CB";
      }

      const employeeMatch = line.match(/EMPLOYE\s+(\d+)/i);
      if (employeeMatch) {
        receipt.employe = employeeMatch[1];
      }

      if (line.toUpperCase().includes("MERCI ET À BIENTOT")) {
        receipt.message = "MERCI ET À BIENTOT";
      }
    }

    return receipt;
  }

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

        await new Promise((resolve) => setTimeout(resolve, 1000));

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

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
      toast.error("Impossible d'accéder à la caméra.", {
        duration: 4000,
        position: "top-right",
        icon: "📷",
        description: "Veuillez vérifier les permissions de votre navigateur.",
      });
    }
  };

  const postInvoice = async () => {
    if (!result) {
      toast.error("Aucune donnée extraite pour soumettre la facture.", {
        duration: 4000,
        position: "top-right",
        icon: "❌",
        description: "Veuillez scanner une facture valide.",
      });
      return;
    }

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        toast.error("Utilisateur non authentifié.", {
          duration: 4000,
          position: "top-right",
          icon: "🔒",
          description: "Veuillez vous connecter pour scanner votre facture.",
        });
        return;
      }

      const data = {
        code_facture: Math.floor(10000000 + Math.random() * 90000000),
        numero_tva: result.numero_TVA,
        montant: result.total_TTC,
        date_achat: result.date,
        magasin_id: stores?.[0]?.id,
        adresse: result.adresse,
      };

      if (data.montant < 1) {
        toast.error("Le montant doit être supérieur ou égal à 1€.", {
          duration: 4000,
          position: "top-right",
          icon: "⚠️",
        });
        return;
      }

      const response = await axios.post(`${url}/api/invoices/scan`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Réponse du serveur :", response.data.pointsAwarded);
      router.push(`/scan/success?points=${response.data.pointsAwarded}`);

      toast.success("Facture soumise avec succès !", {
        duration: 4000,
        position: "top-right",
        icon: "✅",
        description: `Vous avez gagné ${response.data.pointsAwarded} points.`,
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        console.error("Erreur du serveur :", error.response.data);
        toast.error(`Erreur : ${error.response.data.message}`, {
          duration: 4000,
          position: "top-right",
          icon: "❌",
          style: { backgroundColor: "red", color: "#FFFFFF",fontWeight:"bold",fontSize:16, height:80 },
        });
      } else if (error instanceof Error) {
        console.error("Erreur réseau ou autre :", error.message);
        toast.error("Erreur réseau ou autre.", {
          duration: 4000,
          position: "top-right",
          icon: "⚠️",
        });
      } else {
        console.error("Erreur inconnue :", error);
        toast.error("Erreur inconnue.", {
          duration: 4000,
          position: "top-right",
          icon: "❓",
        });
      }
    }
  };

  const cancelInvoice = async () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
  };

  // ACTIVE LE LOADER SI LOADING2 EST TRUE
  if (loading2) {
    return <Loader message="Chargement de la facture..." />;
  }


  return (
    <main className="max-w-2xl mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold text-center mb-8">
      scanner votre facture
      </h1>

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

        <div className="flex flex-col  w-full gap-2 md:gap-4">
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 md:h-16 sm:h-12 w-full"
          >
            <Upload className="w-4 h-4" />
            Importer une image
          </Button>

          <Button
            variant="default"
            onClick={() => cameraInputRef.current?.click()}
            className="flex items-center gap-2 hhidden md:h-16 sm:h-12 w-full"
          >
            <Scan className="w-4 h-4" />
            Utiliser la caméra
          </Button>

          <Button
            onClick={handleUpload}
            disabled={!image || loading2}
            className="flex bg-blue-600 hover:bg-blue-700 text-white items-center gap-2 hhidden md:h-16 sm:h-12 w-full"
          // size="lg"
          >
            {loading2 ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-10 h-10 animate-spin" />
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

        {/* {result && (
          <div className="space-y-6">
            <div className="bg-green-50 p-6 rounded-lg border border-green-200">
              <h2 className="font-semibold text-lg mb-4">Facture analysée</h2>
              <div className="space-y-4">
                {Object.entries(result).map(([key, value]) => {
                  if (
                    key.toLowerCase() === "produits" &&
                    Array.isArray(value)
                  ) {
                    return (
                      <div key={key} className="overflow-x-auto">
                        <h3 className="font-medium text-gray-700 mb-2">
                          Détails des produits
                        </h3>
                        <table className="w-full text-sm border border-collapse border-gray-300">
                          <thead className="bg-gray-100">
                            <tr>
                              {Object.keys(value[0] || {}).map((col, index) => (
                                <th
                                  key={index}
                                  className="border px-3 py-2 text-left"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {value.map(
                              (prod: Record<string, string>, idx: number) => (
                                <tr
                                  key={idx}
                                  className="border-t even:bg-gray-50"
                                >
                                  {Object.values(prod).map((v, i) => (
                                    <td key={i} className="border px-3 py-2">
                                      {v}
                                    </td>
                                  ))}
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    );
                  } else if (
                    key.toLowerCase() === "total" ||
                    key.toLowerCase() === "montant"
                  ) {
                    return (
                      <div
                        key={key}
                        className="bg-white p-4 rounded-md border border-gray-200"
                      >
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-gray-700">
                            Montant total
                          </h3>
                          <p className="text-lg font-bold text-blue-600">
                            {String(value)} €
                          </p>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div
                        key={key}
                        className="bg-white p-3 rounded-md border border-gray-200"
                      >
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

            {/* <div className="bg-blue-50 p-6 rounded-lg border border-blue-200"> */}
        {/* <h2 className="font-semibold text-lg mb-4">Validation</h2>
              <div className="space-y-4">
               
                <Button
                  onClick={postInvoice}
                  disabled={!result || loading2}
                  className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg"
                >
                  {loading2 ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Soumission en cours...
                    </div>
                  ) : (
                    "Obtenir mes points"
                    
                  )}
                </Button>
              </div> */}
        {/* </div> 
          </div>
        )} */}
      </div>
    </main>
  );
}


























 // function processReceiptWithRegex(text: string): Receipt | null {
  //   if (!text.includes("MADUKA")){
  //     console.log("Cette facture ne semble pas être un reçu MADUKA.");
  //     return null;
  //   }

  //   const receipt: Receipt = {
  //     produits: [],
  //     total_TTC: 0,
  //   };

  //   const nameMatch = text.match(/MADUKA[\s\S]*?SHOP/i);
  //   receipt.nom_commercant = nameMatch ? nameMatch[0].trim() : "";

  //   const addressMatch = text.match(/PLACES DE (?:CUESHES|CUESMES) (\d+)/i);
  //   receipt.adresse = addressMatch ? `PLACES DE CUESMES ${addressMatch[1]}` : "";

  //   const postalCityMatch = text.match(/(\d{4})[\s]*(?:CUESHES|CUESMES)/i);
  //   if (postalCityMatch) {
  //     receipt.code_postal = postalCityMatch[1];
  //     receipt.ville = "CUESMES";
  //   }

  //   const phoneMatch = text.match(/\+(\d{2})[\s]*(\d{3})[\s]*(\d{2})[\s]*(\d{2})[\s]*(\d{2})/);
  //   receipt.telephone = phoneMatch
  //     ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}`
  //     : "";

  //   const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
  //   receipt.date = dateMatch ? dateMatch[1] : "";

  //   const dayMatch = text.match(/(\d{2}\/\d{2}\/\d{4})\s+(LUN|MAR|MER|JEU|VEN|SAM|DIM)/i);
  //   receipt.jour = dayMatch ? dayMatch[2] : "";

  //   const timeMatch = text.match(/(\d{2}:\d{2})/);
  //   receipt.heure = timeMatch ? timeMatch[1] : "";

  //   const tvaMatch = text.match(/TVA:?\s*(BE\s*[\d\.\s]+)/i);
  //   receipt.numero_TVA = tvaMatch ? tvaMatch[1].replace(/\s+/g, "") : "";

  //   const lines = text.split("\n");
  //   let foundProducts = false;

  //   for (const line of lines) {
  //     if (line.includes("POISSON") || line.includes("GRAINES")) {
  //       foundProducts = true;
  //     }

  //     if (foundProducts && !line.includes("TOTAL") && line.match(/.*€\d+\.\d{2}$/)) {
  //       const productMatch = line.match(/([A-Za-z\s]+)\s+€(\d+\.\d{2})/);

  //       if (productMatch) {
  //         receipt.produits.push({
  //           libelle: productMatch[1].trim(),
  //           quantite: 1,
  //           prix_unitaire: parseFloat(productMatch[2]),
  //         });
  //       }
  //     }

  //     const totalMatch = line.match(/TOTAL\s+€(\d+\.\d{2})/i);
  //     if (totalMatch) {
  //       receipt.total_TTC = parseFloat(totalMatch[1]);
  //     }

  //     if (line.match(/CB\d+\s+€(\d+\.\d{2})/i)) {
  //       receipt.methode_paiement = "CB";
  //     }

  //     const employeeMatch = line.match(/EMPLOYE\s+(\d+)/i);
  //     if (employeeMatch) {
  //       receipt.employe = employeeMatch[1];
  //     }

  //     if (line.includes("MERCI ET A BIENTOT") || line.includes("MERCI ET À BIENTOT")) {
  //       receipt.message = "MERCI ET À BIENTOT";
  //     }
  //   }

  //   return receipt;
  // }

  // const handleUpload = async () => {
  //   if (!image) return;

  //   setLoading(true);
  //   setError(null);

  //   try {
  //     setProgress(10);

  //     // OCR Processing
  //     const { data } = await Tesseract.recognize(image, "fra", {
  //       logger: ({ progress }) => setProgress(Math.floor(progress * 50)),
  //     });
  //     console.log("Texte OCR :", data.text);
  //     setOcrText(data.text);
  //     setProgress(60);

  //     // AI Analysis
  //     const res = await fetch("/api/geminie", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ text: data.text }),
  //     });

  //     if (!res.ok) {
  //       throw new Error(`API error: ${res.status}`);
  //     }
      

  //     const { json } = await res.json();
  //     console.log("Texte OCR reçu :", json);
  //     const parsedResult = cleanJsonResponse(json);
  //     console.log("Parsed result:", parsedResult);
  //     setResult(parsedResult);
  //     //postInvoice();
  //     setProgress(100);
  //   } catch (error) {
  //     console.error("Processing error:", error);
  //     setError(
  //       error instanceof Error ? error.message : "Unknown error occurred"
  //     );
  //   } finally {

  //     setLoading(false);
  //     setTimeout(() => setProgress(0), 2000);
  //   }
  // };











    // const validerFacture = async () => {
  //   if (!result) {
  //     alert("Aucune donnée à valider");
  //     return;
  //   }

  //   setLoading(true);

  //   try {
  //     // Création de l'objet facture normalisé
  //     const facture: FactureData = {
  //       ...result,
  //       montantNumerique: parseFloat(result.total || result.montant || "0"),
  //       dateValidation: new Date().toISOString(),
  //     };

  //     // Vérification du montant minimum (1€)
  //     if (
  //       typeof facture.montantNumerique !== "number" ||
  //       facture.montantNumerique < 1
  //     ) {
  //       alert("Le montant minimum doit être d'au moins 1€ et de type Number");
  //       return;
  //     }

  //     // Calcul des points (10€ = 1 point)
  //     const points = Math.floor(facture.montantNumerique / 10);

  //     // Envoi à l'API (simulé ici)
  //     const response = await fetch("/api/validation-facture", {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         facture,
  //         points,
  //         userId: "ID_UTILISATEUR", // À remplacer par l'ID réel
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error("Erreur lors de la validation");
  //     }

  //     // Affichage du succès
  //     alert(`✅ Facture validée ! Vous avez gagné ${points} points GoFid.`);

  //     // Réinitialisation ou redirection
  //     // setImage(null);
  //     // setImagePreview(null);
  //     // setResult(null);
  //   } catch (error) {
  //     console.error("Erreur de validation :", error);
  //     alert("Erreur lors de la validation de la facture");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  