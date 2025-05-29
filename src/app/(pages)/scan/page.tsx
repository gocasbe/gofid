/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useRef, useEffect, forwardRef } from "react";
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
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import axios from "axios";
import useAutoLogin from "@/hooks/usecheckLogin";
import { toast } from "sonner";
import { useStores } from "@/services/store.apis";
import Loader from "@/components/loader/loader";
import { mainColor } from "@/utils/colors";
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

// Fix for ref warning: wrap Input in forwardRef in your input.tsx
// Example:
// const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
//   (props, ref) => <input ref={ref} {...props} />
// );
// export { Input };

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
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const url = process.env.BACKEND_URL;
  const router = useRouter();

  // Fetch les fichiers de l'API=========================================
  const { data: stores, isLoading: storesLoading, error: storesError } = useStores();
// console.log("Stores:", stores, "Loading:", storesLoading, "Error:", storesError);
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

  // const cleanJsonResponse = (jsonString: string) => {
  //   try {
  //     const cleaned = jsonString.replace(/```json/g, "").replace(/```/g, "").trim();
  //     return JSON.parse(cleaned);
  //   } catch (e) {
  //     console.error("Failed to clean JSON:", e);
  //     throw new Error("Invalid JSON format from API");
  //   }
  // };

  useEffect(() => {
    if (result != null) {
      postInvoice();
    }
  }, [result]);



  // const generateDownloadLink = (data: Receipt) => {
  //   const content = `
  //     Facture MADUKA
  //     ==============
      
  //     Commerçant: ${data.nom_commercant || 'Non spécifié'}
  //     Adresse: ${data.adresse || 'Non spécifiée'}
  //     Date: ${data.date || 'Non spécifiée'} ${data.heure || ''}
      
  //     Produits:
  //     ${data.produits.map(p => `- ${p.libelle}: ${p.quantite} x ${p.prix_unitaire}€`).join('\n')}
      
  //     Total TTC: ${data.total_TTC}€
  //     TVA: ${data.numero_TVA || 'Non spécifiée'}
  //   `;
    
  //   const blob = new Blob([content], { type: 'text/plain' });
  //   const url = URL.createObjectURL(blob);
  //   setDownloadUrl(url);
  // };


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
  // function processReceiptWithRegex(text: string): Receipt | null {
  //   // Reconnaissance flexible du nom du magasin
  //   if (
  //     !/MADUKA?/i.test(text) &&
  //     !/AFRICA SHOP/i.test(text)
  //   ) {
  //     console.log("Attention : ce document ne ressemble pas à une facture Maduka !");
  //     // On continue quand même pour tenter d'extraire les infos
  //   }

  //   const receipt: Receipt = {
  //     produits: [],
  //     total_TTC: 0,
  //   };

  //   // Nom commerçant : MADUKA, MADUK A, MADUK, AFRICA SHOP
  //   const nameMatch = text.match(/(MADUKA?|AFRICA SHOP)/i);
  //   receipt.nom_commercant = nameMatch ? nameMatch[0].replace(/\s+$/, "") : "";

  //   // Adresse (extraction plus souple)
  //   const addressMatch = text.match(/AVENUE\s+ROI\s+ALBERT\s+\d+/i);
  //   receipt.adresse = addressMatch ? addressMatch[0].trim() : "";

  //   // Code postal et ville (ex: 7012 JEMAPPES)
  //   const postalCityMatch = text.match(/(\d{4})\s+([A-ZÉÈÀÂÎÔÛÇ\-]+)/i);
  //   if (postalCityMatch) {
  //     receipt.code_postal = postalCityMatch[1];
  //     receipt.ville = postalCityMatch[2];
  //   }

  //   // Téléphone (ex: +32 467 75 44 15)
  //   const phoneMatch = text.match(/\+(\d{2})\s*(\d{3})\s*(\d{2})\s*(\d{2})\s*(\d{2})/);
  //   receipt.telephone = phoneMatch
  //     ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}`
  //     : "";

  //   // Date et heure (ex: 16/05/2025 VEN 17:04)
  //   const dateTimeMatch = text.match(/(\d{2}\/\d{2}\/\d{4})\s+([A-Z]{3})\s+(\d{2}:\d{2})/i);
  //   if (dateTimeMatch) {
  //     receipt.date = dateTimeMatch[1];
  //     receipt.jour = dateTimeMatch[2];
  //     receipt.heure = dateTimeMatch[3];
  //   } else {
  //     // fallback date seule
  //     const dateMatch = text.match(/(\d{2}\/\d{2}\/\d{4})/);
  //     receipt.date = dateMatch ? dateMatch[1] : "";
  //     // fallback heure seule
  //     const timeMatch = text.match(/(\d{2}:\d{2})/);
  //     receipt.heure = timeMatch ? timeMatch[1] : "";
  //   }

  //   // TVA (ex: TVA: BE 1008.001.234)
  //   const tvaMatch = text.match(/TVA:?\s*BE\s*([\d\.]+)/i);
  //   receipt.numero_TVA = tvaMatch ? `BE${tvaMatch[1].replace(/\s+/g, "")}` : "";

  //   // Extraction des produits
  //   const lines = text.split("\n");
  //   let foundProducts = false;
  //   for (const line of lines) {
  //     const l = line.trim();

  //     // Détection du début des produits (souple)
  //     if (
  //       /NON ALCOOL|VIANDE|TUBERCULES|GRAINES|POISSON/i.test(l)
  //     ) {
  //       foundProducts = true;
  //     }

  //     // Extraction produit/prix (ex: NON ALCOOL t2.50, VIANDE t6.50, GRAINES £10.39)
  //     if (foundProducts) {
  //       // Cherche un libellé suivi d'un prix (t ou £ ou €)
  //       const prodMatch = l.match(/^([A-ZÉÈÀÂÎÔÛÇ\s\-]+)[^\d]*(?:[t£€])\s?(\d+[\.,]\d{2})/i);
  //       if (prodMatch) {
  //         const libelle = prodMatch[1].trim();
  //         const prix = parseFloat(prodMatch[2].replace(",", "."));
  //         receipt.produits.push({
  //           libelle: libelle || "Produit",
  //           quantite: 1,
  //           prix_unitaire: prix,
  //         });
  //         continue;
  //       }
  //     }

  //     // Extraction du total (ex: TOTAL £32.89)
  //     const totalMatch = l.match(/TOTAL\s*[£€t]\s?(\d+[\.,]\d{2})/i);
  //     if (totalMatch) {
  //       receipt.total_TTC = parseFloat(totalMatch[1].replace(",", "."));
  //       console.log("Total TTC extrait :", receipt.total_TTC);
  //     }

  //     // Méthode de paiement (ex: CB1 t32.89)
  //     const paymentMatch = l.match(/CB\d+\s*[£€t]\s?(\d+[\.,]\d{2})/i);
  //     if (paymentMatch) {
  //       receipt.methode_paiement = "CB";
  //     }

  //     // Employé (ex: EHPLOYE 01 028520 00000 ou EMPLOYE 01 ...)
  //     const employeeMatch = l.match(/EMP?H?LOYE\s+(\d+)/i);
  //     if (employeeMatch) {
  //       receipt.employe = employeeMatch[1];
  //     }

  //     // Message de fin
  //     if (l.toUpperCase().includes("MERCI ET À BIENTOT")) {
  //       receipt.message = "MERCI ET À BIENTOT";
  //     }
  //   }

  //   return receipt;
  // }



function processReceiptWithRegex(text: string): Receipt | null {
  // Nettoyage du texte pour améliorer l'extraction
  const cleanText = text
    .replace(/\s+/g, ' ') // Remplace les espaces multiples par un seul
    .replace(/\|/g, ' ')  // Remplace les pipes par des espaces
    .trim();

  console.log("Texte nettoyé :", cleanText);

  // Reconnaissance flexible du nom du magasin
  if (
    !/MADUKA?/i.test(cleanText) &&
    !/AFRICA SHOP/i.test(cleanText)
  ) {
    console.log("Attention : ce document ne ressemble pas à une facture Maduka !");
    // On continue quand même pour tenter d'extraire les infos
  }

  const receipt: Receipt = {
    produits: [],
    total_TTC: 0,
  };

  // Nom commerçant : MADUKA, MADUK A, MADUK, AFRICA SHOP
  const nameMatch = cleanText.match(/(MADUKA?|AFRICA SHOP)/i);
  receipt.nom_commercant = nameMatch ? nameMatch[0].replace(/\s+$/, "") : "MADUKA SP AFRICA SHOP";

  // Adresse - recherche flexible pour "PLACES DE CUESHES" ou similaire
  const addressMatch = cleanText.match(/PLACES?\s+DE\s+[A-Z\s]+\d+/i) || 
                      cleanText.match(/[A-Z\s]+\d+(?=\s+\d{4})/i);
  receipt.adresse = addressMatch ? addressMatch[0].trim() : "";

  // Code postal et ville - recherche plus flexible
  const postalCityMatch = cleanText.match(/(\d{4})\s+([A-ZÉÈÀÂÎÔÛÇ\-\s]+)(?=\s*\+)/i) ||
                         cleanText.match(/(\d{4})\s+([A-ZÉÈÀÂÎÔÛÇ\-\s]+)/i);
  if (postalCityMatch) {
    receipt.code_postal = postalCityMatch[1];
    receipt.ville = postalCityMatch[2].trim();
  }

  // Téléphone - plus flexible pour gérer les espaces
  const phoneMatch = cleanText.match(/\+(\d{2})\s*(\d{3})\s*(\d{2})\s*(\d{2})\s*(\d{2})/);
  receipt.telephone = phoneMatch
    ? `+${phoneMatch[1]} ${phoneMatch[2]} ${phoneMatch[3]} ${phoneMatch[4]} ${phoneMatch[5]}`
    : "";

  // Date et heure - gestion plus flexible
  const dateTimeMatch = cleanText.match(/(\d{2}\/\d{2}\/\d{4})\s+([A-Z]{3})\s+(\d{2}:\s?\d{2})/i);
  if (dateTimeMatch) {
    receipt.date = dateTimeMatch[1];
    receipt.jour = dateTimeMatch[2];
    receipt.heure = dateTimeMatch[3].replace(/\s/g, ''); // Supprime les espaces dans l'heure
  } else {
    // fallback date seule
    const dateMatch = cleanText.match(/(\d{2}\/\d{2}\/\d{4})/);
    receipt.date = dateMatch ? dateMatch[1] : "";
    // fallback heure seule
    const timeMatch = cleanText.match(/(\d{2}:\s?\d{2})/);
    receipt.heure = timeMatch ? timeMatch[1].replace(/\s/g, '') : "";
  }

  // TVA - recherche plus flexible
  const tvaMatch = cleanText.match(/TVA:?\s*BE\s*([\d\.\s]+)/i)||cleanText.match(/TVA;?\s*BE\s*([\d\.\s]+)/i);
  
  receipt.numero_TVA = tvaMatch ? `BE${tvaMatch[1].replace(/\s+/g, "")}` : "";

  // Extraction des produits - approche plus robuste
  const lines = cleanText.split(/\s+(?=[A-Z]{4,})|(?<=\d{2})\s+(?=[A-Z]{4,})/);
  
  console.log("Lignes divisées :", lines);

  // Recherche de patterns produit + prix dans le texte
  const productPatterns = [
    // Pattern principal: PRODUIT [symbole]prix
    /([A-ZÉÈÀÂÎÔÛÇ\s\-]{3,}?)\s*[£€t]\s*(\d+[\.,]\d{2})/gi,
    // Pattern alternatif: cherche les mots clés de produits suivis d'un prix
    /(POISSON|VIANDE|GRAINES|TUBERCULES|NON ALCOOL|BOISSON)\s*[£€t]\s*(\d+[\.,]\d{2})/gi
  ];

// Pattern unique et générique pour tous les produits
  // Utilisation du pattern principal
  let match;
  const productRegex = /([A-ZÉÈÀÂÎÔÛÇ\s\-]{3,}?)\s*[£€t]\s*(\d+[\.,]\d{2})/gi;
  
  while ((match = productRegex.exec(cleanText)) !== null) {
    const libelle = match[1].trim();
    const prix = parseFloat(match[2].replace(",", "."));
    
    // Filtrer les faux positifs (éviter TOTAL, CB1, etc.)
    if (!libelle.match(/^(TOTAL|CB\d*|EMPLOYE?|TVA)$/i) && prix > 0) {
      receipt.produits.push({
        libelle: libelle || "Produit",
        quantite: 1,
        prix_unitaire: prix,
      });
      console.log(`Produit trouvé: ${libelle} - ${prix}€`);
    }
  }

  // Extraction du total - patterns multiples pour plus de robustesse
  const totalPatterns = [
    /TOTAL\s*[£€t]\s*(\d+[\.,]\d{2})/i,
    /TOTAL\s+[£€t](\d+[\.,]\d{2})/i,
    /TOTAL[£€t]\s*(\d+[\.,]\d{2})/i
  ];

  for (const pattern of totalPatterns) {
    const totalMatch = cleanText.match(pattern);
    if (totalMatch) {
      receipt.total_TTC = parseFloat(totalMatch[1].replace(",", "."));
      console.log("Total TTC extrait :", receipt.total_TTC);
      break;
    }
  }

  // Si pas de total trouvé, calculer à partir des produits
  if (receipt.total_TTC === 0 && receipt.produits.length > 0) {
    receipt.total_TTC = receipt.produits.reduce((sum, prod) => sum + prod.prix_unitaire, 0);
    console.log("Total calculé à partir des produits :", receipt.total_TTC);
  }

  // Méthode de paiement
  const paymentMatch = cleanText.match(/CB\d*\s*[£€t]\s*(\d+[\.,]\d{2})/i);
  if (paymentMatch) {
    receipt.methode_paiement = "CB";
  }

  // Employé - pattern plus flexible
  const employeeMatch = cleanText.match(/EMP?H?LOYE?\s+(\d+)/i);
  if (employeeMatch) {
    receipt.employe = employeeMatch[1];
  }

  // Message de fin
  if (cleanText.toUpperCase().includes("MERCI ET A BIENTOT") || 
      cleanText.toUpperCase().includes("MERCI ET À BIENTOT")) {
    receipt.message = "MERCI ET À BIENTOT";
  }

  // Validation finale
  console.log("Reçu extrait :", receipt);
  
  // Retourner null seulement si vraiment aucune donnée utile n'est extraite
  if (!receipt.nom_commercant && receipt.produits.length === 0 && receipt.total_TTC === 0) {
    console.log("Aucune donnée utile extraite");
    return null;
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
      console.log("Données de la facture :", data);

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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* En-tête responsive */}
        <div className={`bg-[${mainColor}] from-[${mainColor}] to-[${mainColor}] p-4 sm:p-6 text-white`}>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Scanner votre facture MADUKA</h1>
          <p className="mt-1 sm:mt-2 text-sm sm:text-base opacity-90">Obtenez des points fidélité pour chaque achat a partir de 20€</p>
        </div>

        {/* Zone principale avec espacement adaptatif */}
        <div className="p-4 sm:p-6 space-y-6">
          {/* Zone de dépôt responsive */}
          <div
            {...getRootProps()}
            className="border-2 border-dashed border-gray-300 rounded-lg sm:rounded-xl min-h-[200px] sm:min-h-[300px] flex flex-col justify-center items-center cursor-pointer hover:border-blue-500 transition-colors bg-gray-50 relative overflow-hidden"
          >
            <input {...getInputProps()} />
            {imagePreview ? (
              <>
                <img
                  src={imagePreview}
                  alt="Aperçu de la facture"
                  className="object-contain max-h-[300px] sm:max-h-[400px] w-full mx-auto"
                />
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setImagePreview(null);
                    setImage(null);
                  }}
                  className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-white rounded-full p-1 sm:p-2 shadow-md hover:bg-gray-100 transition-colors"
                >
                  <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                </button>
              </>
            ) : (
              <div className="text-center space-y-2 sm:space-y-4 p-4 sm:p-8">
                <UploadCloud className={`mx-auto w-8 h-8 sm:w-12 sm:h-12 text-[${mainColor}]`} />
                <p className="text-base sm:text-lg font-medium text-gray-700">
                  Glissez-déposez votre facture ici
                </p>
                <span className="text-xs sm:text-sm text-gray-500">
                  Formats supportés: PNG, JPG, JPEG, PDF
                </span>
                <div className="mt-2 sm:mt-4 flex flex-col sm:flex-row gap-1 sm:gap-3 w-full max-w-xs mx-auto content-center items-center"> 
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                    size="sm"
                  >
                    <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                    Importer un fichier
                  </Button>
                  {/* <Button
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCamera(true);
                    }}
                    className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                    size="sm"
                  >
                    <Scan className="w-3 h-3 sm:w-4 sm:h-4" />
                    Prendre une photo
                  </Button> */}
                </div>
              </div>
            )}
          </div>

          {/* Bouton d'analyse responsive */}
          <Button
            onClick={handleUpload}
            disabled={!image || loading2}
            className="w-full py-4 sm:py-6 text-sm sm:text-lg font-medium"
          >
            {loading2 ? (
              <div className="flex items-center justify-center gap-2 sm:gap-3">
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                <span className="text-xs sm:text-sm">Analyse en cours...</span>
              </div>
            ) : (
              "Gagner des points"
            )}
          </Button>

          {/* Barre de progression responsive */}
          {progress > 0 && (
            <div className="space-y-2 sm:space-y-3">
              <div className="flex justify-between text-xs sm:text-sm font-medium">
                <span>Progression de l'analyse</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-1 sm:h-2" />
            </div>
          )}

          {/* Résultats responsive */}
          {result && (
            <div className="bg-gray-50 rounded-lg sm:rounded-xl border border-gray-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0">
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">Résultats de l'analyse</h2>
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    download="facture-maduka.txt"
                    className="flex items-center gap-1 sm:gap-2 text-sm sm:text-base text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                    Télécharger la facture
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-500 mb-1 sm:mb-2">Commerçant</h3>
                  <p className="text-sm sm:text-lg font-semibold">{result.nom_commercant || 'Non spécifié'}</p>
                </div>

                <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-500 mb-1 sm:mb-2">Date</h3>
                  <p className="text-sm sm:text-lg font-semibold">
                    {result.date || 'Non spécifiée'} {result.heure && `à ${result.heure}`}
                  </p>
                </div>

                <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-500 mb-1 sm:mb-2">Adresse</h3>
                  <p className="text-sm sm:text-lg font-semibold">
                    {result.adresse || 'Non spécifiée'}
                  </p>
                </div>

                <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                  <h3 className="text-xs sm:text-sm font-medium text-gray-500 mb-1 sm:mb-2">Total TTC</h3>
                  <p className="text-lg sm:text-2xl font-bold text-blue-600">
                    {result.total_TTC.toFixed(2)}€
                  </p>
                </div>
              </div>

              <div className="bg-white p-3 sm:p-4 rounded-lg border border-gray-200">
                <h3 className="text-xs sm:text-sm font-medium text-gray-500 mb-2 sm:mb-3">Détail des produits</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-2 sm:px-4 py-1 sm:py-2 text-left">Produit</th>
                        <th className="px-2 sm:px-4 py-1 sm:py-2 text-right">Qté</th>
                        <th className="px-2 sm:px-4 py-1 sm:py-2 text-right">Prix U.</th>
                        <th className="px-2 sm:px-4 py-1 sm:py-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.produits.map((produit, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-2 sm:px-4 py-1 sm:py-3 truncate max-w-[100px] sm:max-w-none">{produit.libelle}</td>
                          <td className="px-2 sm:px-4 py-1 sm:py-3 text-right">{produit.quantite}</td>
                          <td className="px-2 sm:px-4 py-1 sm:py-3 text-right">{produit.prix_unitaire.toFixed(2)}€</td>
                          <td className="px-2 sm:px-4 py-1 sm:py-3 text-right font-medium">
                            {(produit.quantite * produit.prix_unitaire).toFixed(2)}€
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* <Button
                onClick={() => result && postInvoice()}
                className="w-full py-4 sm:py-6 text-sm sm:text-lg font-medium bg-green-600 hover:bg-green-700"
              >
                Valider et obtenir mes points
              </Button> */}
            </div>
          )}

          {/* Affichage des erreurs responsive */}
          {error && (
            <div className="bg-red-50 p-3 sm:p-4 rounded-lg border border-red-200">
              <div className="flex items-center gap-2 text-red-600">
                <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <h3 className="text-sm sm:text-base font-medium">Erreur d'analyse</h3>
              </div>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-red-700">{error}</p>
              <Button
                variant="outline"
                className="mt-2 sm:mt-3 border-red-200 text-red-600 hover:bg-red-100 text-xs sm:text-sm"
                size="sm"
                onClick={() => {
                  setImage(null);
                  setImagePreview(null);
                  setError(null);
                }}
              >
                Réessayer
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Inputs cachés */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        hidden
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
      />

      {/* Interface caméra responsive */}
      {showCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-md">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-md border-2 border-white"
            />
            <div className="flex gap-4 mt-4 w-full max-w-md">
              <Button
                onClick={() => setShowCamera(false)}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Annuler
              </Button>
              <Button
                onClick={captureFromCamera}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Capturer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




















            {/* <Button
              onClick={() => result && postInvoice()}
              className="w-full py-6 text-lg font-medium bg-green-600 hover:bg-green-700"
            >
              Valider et obtenir mes points
            </Button> */}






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
  

     // <main className="max-w-2xl mx-auto p-4 space-y-6">
    //   <h1 className="text-3xl font-bold text-center mb-8">
    //   scanner votre facture
    //   </h1>

    //   {/* Drop Zone */}
    //   <div
    //     {...getRootProps()}
    //     className="border-2 border-dashed border-gray-300 rounded-xl min-h-[300px] flex flex-col justify-center items-center cursor-pointer hover:border-blue-500 transition-colors bg-gray-50"
    //   >
    //     <input {...getInputProps()} />
    //     {imagePreview ? (
    //       <div className="relative w-full h-full p-4">
    //         <img
    //           src={imagePreview}
    //           alt="Invoice preview"
    //           className="object-contain max-h-[400px] w-full mx-auto"
    //         />
    //       </div>
    //     ) : (
    //       <div className="text-center space-y-4 text-gray-500 p-8">
    //         <UploadCloud className="mx-auto w-12 h-12" />
    //         <p className="text-lg">
    //           Glissez-déposez votre facture ou cliquez pour parcourir
    //         </p>
    //         <span className="text-sm text-gray-400">
    //           Formats supportés: PNG, JPG, JPEG
    //         </span>
    //       </div>
    //     )}
    //   </div>

    //   {/* Controls */}
    //   <div className="flex flex-col sm:flex-row gap-4 justify-center">
    //     <input
    //       ref={fileInputRef}
    //       type="file"
    //       accept="image/*"
    //       hidden
    //       onChange={(e) =>
    //         e.target.files?.[0] && handleFileSelect(e.target.files[0])
    //       }
    //     />

    //     <input
    //       ref={fileInputRef}
    //       type="file"
    //       accept="image/*"
    //       hidden
    //       onChange={(e) => {
    //         const file = e.target.files?.[0];
    //         if (file) handleFileSelect(file);
    //       }}
    //     />

    //     <input
    //       ref={cameraInputRef}
    //       type="file"
    //       accept="image/*"
    //       capture="environment"
    //       hidden
    //       onChange={(e) => {
    //         const file = e.target.files?.[0];
    //         if (file) handleFileSelect(file);
    //       }}
    //     />

    //     <div className="flex flex-col  w-full gap-2 md:gap-4">
          
    //       <Button
    //         variant="outline"
    //         onClick={() => fileInputRef.current?.click()}
    //         className="flex items-center gap-2 md:h-16 sm:h-12 w-full"
    //       >
    //         <Upload className="w-4 h-4" />
    //         Importer une image
    //       </Button>

    //       <Button
    //         variant="default"
    //         onClick={() => cameraInputRef.current?.click()}
    //         className="flex items-center gap-2 hhidden md:h-16 sm:h-12 w-full"
    //       >
    //         <Scan className="w-4 h-4" />
    //         Utiliser la caméra
    //       </Button>

    //       <Button
    //         onClick={handleUpload}
    //         disabled={!image || loading2}
    //         className="flex bg-blue-600 hover:bg-blue-700 text-white items-center gap-2 hhidden md:h-16 sm:h-12 w-full"
    //       // size="lg"
    //       >
    //         {loading2 ? (
    //           <div className="flex items-center gap-2">
    //             <Loader2 className="w-10 h-10 animate-spin" />
    //             Veuillez patienter ...
    //           </div>
    //         ) : (
    //           "Analyser la facture"
    //         )}
    //       </Button>
    //     </div>
    //   </div>
    //   {showCamera && (
    //     <div className="relative">
    //       <video
    //         ref={videoRef}
    //         autoPlay
    //         className="w-full rounded-md border border-gray-400"
    //       />
    //       <Button
    //         className="mt-2 bg-black text-white"
    //         onClick={captureFromCamera}
    //       >
    //         Capturer l'image
    //       </Button>
    //     </div>
    //   )}
    //   {/* Progress */}
    //   {progress > 0 && (
    //     <div className="space-y-2">
    //       <Progress value={progress} className="h-2 bg-gray-100" />
    //       <div className="flex justify-between text-sm text-gray-500">
    //         <span>Progress: {progress}%</span>
    //         {progress === 100 && (
    //           <span className="text-green-500 flex items-center gap-1">
    //             <CheckCircle className="w-4 h-4" /> Complete
    //           </span>
    //         )}
    //       </div>
    //     </div>
    //   )}

    //   {/* Error Display */}
    //   {error && (
    //     <div className="bg-red-50 p-4 rounded-lg border border-red-200">
    //       <div className="flex items-center gap-2 text-red-600">
    //         <XCircle className="w-5 h-5" />
    //         <h3 className="font-medium">Error</h3>
    //       </div>
    //       <p className="mt-2 text-sm text-red-700">{error}</p>
    //       <Button
    //         variant="outline"
    //         size="sm"
    //         className="mt-3"
    //         onClick={resetForm}
    //       >
    //         Try Again
    //       </Button>
    //     </div>
    //   )}

    //   {/* Results */}
    //   <div className="space-y-6">
    //     {ocrText && (
    //       <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
    //         <span className="text-green-500 flex items-center gap-1">
    //           <CheckCircle className="w-4 h-4" /> Extraction réussie
    //         </span>
    //       </div>
    //     )}

    //     {/* {result && (
    //       <div className="space-y-6">
    //         <div className="bg-green-50 p-6 rounded-lg border border-green-200">
    //           <h2 className="font-semibold text-lg mb-4">Facture analysée</h2>
    //           <div className="space-y-4">
    //             {Object.entries(result).map(([key, value]) => {
    //               if (
    //                 key.toLowerCase() === "produits" &&
    //                 Array.isArray(value)
    //               ) {
    //                 return (
    //                   <div key={key} className="overflow-x-auto">
    //                     <h3 className="font-medium text-gray-700 mb-2">
    //                       Détails des produits
    //                     </h3>
    //                     <table className="w-full text-sm border border-collapse border-gray-300">
    //                       <thead className="bg-gray-100">
    //                         <tr>
    //                           {Object.keys(value[0] || {}).map((col, index) => (
    //                             <th
    //                               key={index}
    //                               className="border px-3 py-2 text-left"
    //                             >
    //                               {col}
    //                             </th>
    //                           ))}
    //                         </tr>
    //                       </thead>
    //                       <tbody>
    //                         {value.map(
    //                           (prod: Record<string, string>, idx: number) => (
    //                             <tr
    //                               key={idx}
    //                               className="border-t even:bg-gray-50"
    //                             >
    //                               {Object.values(prod).map((v, i) => (
    //                                 <td key={i} className="border px-3 py-2">
    //                                   {v}
    //                                 </td>
    //                               ))}
    //                             </tr>
    //                           )
    //                         )}
    //                       </tbody>
    //                     </table>
    //                   </div>
    //                 );
    //               } else if (
    //                 key.toLowerCase() === "total" ||
    //                 key.toLowerCase() === "montant"
    //               ) {
    //                 return (
    //                   <div
    //                     key={key}
    //                     className="bg-white p-4 rounded-md border border-gray-200"
    //                   >
    //                     <div className="flex justify-between items-center">
    //                       <h3 className="font-medium text-gray-700">
    //                         Montant total
    //                       </h3>
    //                       <p className="text-lg font-bold text-blue-600">
    //                         {String(value)} €
    //                       </p>
    //                     </div>
    //                   </div>
    //                 );
    //               } else {
    //                 return (
    //                   <div
    //                     key={key}
    //                     className="bg-white p-3 rounded-md border border-gray-200"
    //                   >
    //                     <h3 className="font-medium text-gray-700 capitalize">
    //                       {key}
    //                     </h3>
    //                     <p className="text-gray-900 font-semibold mt-1">
    //                       {String(value)}
    //                     </p>
    //                   </div>
    //                 );
    //               }
    //             })}
    //           </div>
    //         </div>

    //         {/* <div className="bg-blue-50 p-6 rounded-lg border border-blue-200"> */}
    //     {/* <h2 className="font-semibold text-lg mb-4">Validation</h2>
    //           <div className="space-y-4">
               
    //             <Button
    //               onClick={postInvoice}
    //               disabled={!result || loading2}
    //               className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg"
    //             >
    //               {loading2 ? (
    //                 <div className="flex items-center justify-center gap-2">
    //                   <Loader2 className="w-5 h-5 animate-spin" />
    //                   Soumission en cours...
    //                 </div>
    //               ) : (
    //                 "Obtenir mes points"
                    
    //               )}
    //             </Button>
    //           </div> */}
    //     {/* </div> 
    //       </div>
    //     )} */}
    //   </div>
    // </main>