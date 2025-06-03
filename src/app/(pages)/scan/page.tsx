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
  ArrowLeft,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import axios from "axios";
import useAutoLogin from "@/hooks/usecheckLogin";
import { toast } from "sonner";
import { useStores } from "@/services/store.apis";
import { colors } from "@/utils/colors";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Loader from "@/components/loader/loader";
import {API_URL} from "@/lib/axios-config";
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
interface FactureMaduka {
  nom_magasin: string;
  code_facture: string;
  montant_total: number;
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
  // const [result, setResult] = useState<Receipt | null>(null);
    const [result, setResult] = useState<FactureMaduka | null>(null);
  const [loading2, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [magasinId, setMagasinId] = useState<number | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const router = useRouter();
  const [facture, setFacture] = useState<FactureMaduka | null>(null);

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

      const receipt = extraireInfosFactureMadukav2(data.text);
      setFacture(receipt);
      console.log("Reçu structuré :", receipt);
      // if (!receipt) {
      //   throw new Error("Reçu non reconnu ou format MADUKA manquant.");
      // }

      // const missing: string[] = [];
      // if (!receipt.date) missing.push("date");
      // if (!receipt.total_TTC || receipt.total_TTC === 0) missing.push("total");
      // if (receipt.produits.length === 0) missing.push("produits");
      // if (!receipt.nom_commercant) missing.push("nom commerçant");  

      // if (missing.length > 0) {
      //   throw new Error(`Champs manquants : ${missing.join(", ")}`);
      // }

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

  function extraireInfosFactureMadukav2(texteFacture: string): FactureMaduka | null {
     // Normalisation du texte pour tolérer les erreurs OCR
    const texteNormalise = texteFacture
      .replace(/[^a-zA-Z0-9€.,\/\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .replace(/([0-9]),([0-9])/g, '$1.$2')
      .toUpperCase();
 

  // 1. Extraction tolérante du nom du magasin (avec jusqu'à 2 caractères manquants)
  const regexNomMagasin = /(M[ _-]?A[ _-]?D[ _-]?U[ _-]?K[ _-]?A|A[ _-]?F[ _-]?R[ _-]?I[ _-]?C[ _-]?A[ _-]?S[ _-]?H[ _-]?O[ _-]?P)/;
  const matchNom = texteNormalise.match(regexNomMagasin);
  const nomMagasin = matchNom ? matchNom[0].replace(/[ _-]/g, ' ') : 'MADUKA SP AFRICA SHOP';

  // 2. Extraction STRICTE du code facture (exactement 6 chiffres consécutifs)
//   const regexCodeFacture = /E[HM]PLO?Y[ÉE]?\s*\d*\s*([0-9]{6})/i;
//   const matchCode = texteNormalise.match(regexCodeFacture);

//  if (!matchCode) {
//     // Si pas trouvé, tente de trouver la première séquence de 6 chiffres isolée
//     const fallback = texteNormalise.match(/(?:^|\D)(\d{6})(?:\D|$)/);
//     if (fallback) {
//       console.error("Code facture introuvable en utilisant fallback, format invalide");
//       return null;
//     }
//     console.error("Code facture introuvable ou format invalide");
//     return null;
//   }

 // Mot-clé tolérant : EMPLOYE, EHPLOYE, ENPLOYE, EMPLOYÉ, etc.
  const regexMotCle = /E[HMN]PLO?Y[ÉE]?\s*\d*\s*([0-9]{6})/gi;
  let match: RegExpExecArray | null;
  let codeFacture: string | null = null;

  // Cherche toutes les occurrences, garde la dernière
while ((match = regexMotCle.exec(texteNormalise)) !== null) {
  codeFacture = match[1];
}

if (!codeFacture) {
  // Fallback : dernière séquence de 6 chiffres isolée dans le texte
  const allSixDigits = Array.from(texteNormalise.matchAll(/(?:^|\D)(\d{6})(?:\D|$)/g));
  if (allSixDigits.length > 0) {
    codeFacture = allSixDigits[allSixDigits.length - 1][1];
  }
}

// 3. Extraction STRICTE du montant total (format €X.XX exact)
const regexMontantTotal = /TOTAL\s*€?\s*(\d{1,}\.\d{2})(?:\s|$)/;
const matchTotal = texteNormalise.match(regexMontantTotal);
  
  if (!matchTotal) {
    console.error("Montant total introuvable ou format invalide");
    return null;
  }
  const montantTotal = parseFloat(matchTotal[1]);

  // Validation stricte finale
  if (!/^[0-9]{6}$/.test(codeFacture ?? "")) {
    console.error("Code facture invalide (doit être 6 chiffres exactement)");
    return null;
  }

  if (isNaN(montantTotal) || montantTotal <= 0 || !/^\d+\.\d{2}$/.test(matchTotal[1])) {
    console.error("Montant total invalide (doit être au format XX.XX)");
    return null;
  }

  return {
    nom_magasin: nomMagasin,
    code_facture: codeFacture ?? "",
    montant_total: montantTotal
  };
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
        code_facture: result.code_facture || "",
        numero_tva: "TVA",
        montant: result.montant_total,
        date_achat: new Date(),
        magasin_id: stores?.[0]?.id,
        nom_commercant: result.nom_magasin,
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

      const response = await axios.post(`${API_URL}/api/invoices/scan`, data, {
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
    <div className="container mx-auto p-4 sm:p-6 space-y-6">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold" style={{ color: colors.darkGray }}>
            Scanner une facture
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.gray }}>
          Obtenez des points fidélité pour chaque achat a partir de 20€
          </p>
        </div>
        
        <Button
          variant="outline"
          className="flex items-center gap-2 border-gray-200 hover:bg-orange-50"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4" style={{ color: colors.darkGray }} />
          <span style={{ color: colors.darkGray }}>Retour</span>
        </Button>
      </div>

      {/* Zone de scan */}
      <Card className="border-gray-100">
        <CardHeader>
          <CardTitle className="text-lg" style={{ color: colors.darkGray }}>
            Télécharger une facture
          </CardTitle>
          <CardDescription style={{ color: colors.gray }}>
            Glissez-déposez votre facture ou utilisez l'appareil photo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Zone de drop */}
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-8
                transition-all duration-200 ease-in-out
                text-center cursor-pointer
                ${imagePreview ? 'border-orange-200 bg-orange-50' : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50'}
              `}
            >
              <input {...getInputProps()} />
              
              {imagePreview ? (
                <div className="space-y-4">
                  <img
                    src={imagePreview}
                    alt="Aperçu de la facture"
                    className="max-h-64 mx-auto rounded-lg shadow-md"
                  />
                  <p className="text-sm" style={{ color: colors.gray }}>
                    Cliquez ou glissez une nouvelle image pour la remplacer
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <UploadCloud 
                    className="w-12 h-12 mx-auto" 
                    style={{ color: colors.orange }} 
                  />
                  <div>
                    <p className="text-lg font-medium" style={{ color: colors.darkGray }}>
                      Glissez-déposez votre facture ici
                    </p>
                    <p className="text-sm mt-1" style={{ color: colors.gray }}>
                      ou cliquez pour sélectionner un fichier
                    </p>
                  </div>
                  <p className="text-xs" style={{ color: colors.gray }}>
                    PNG, JPG ou PDF jusqu'à 10MB
                  </p>
                </div>
              )}
            </div>

            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => cameraInputRef.current?.click()}
                variant="outline"
                className="flex items-center gap-2 border-gray-200 hover:bg-orange-50"
                disabled={loading2}
              >
                <Scan className="w-4 h-4" style={{ color: colors.darkGray }} />
                <span style={{ color: colors.darkGray }}>Utiliser l'appareil photo</span>
              </Button>

              <Button
                onClick={handleUpload}
                className="bg-orange-500 hover:bg-orange-600 text-white"
                disabled={!image || loading2}
              >
                {loading2 ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Traitement en cours...
                  </>
                ) : (
                  <>
                   
                    <Trophy className="w-4 h-4 mr-2" />
                    Gagner des points
                  </>
                )}
              </Button>
            </div>

            {/* Barre de progression */}
            {loading2 && (
              <div className="space-y-2">
                <Progress value={progress} className="h-2">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${progress}%`, backgroundColor: colors.orange }}
                  />
                </Progress>
                <p className="text-sm text-center" style={{ color: colors.gray }}>
                  {progress < 100 ? "Analyse en cours..." : "Analyse terminée"}
                </p>
              </div>
            )}

            {/* Messages d'erreur */}
            {error && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-100">
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <p className="text-sm font-medium text-red-700">{error}</p>
                </div>
              </div>
            )}

            {/* Résultat */}
            {/* {result && (
              <Card className="border-gray-100">
                <CardHeader>
                  <CardTitle className="text-lg" style={{ color: colors.darkGray }}>
                    Résultat de l'analyse
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" style={{ color: colors.green }} />
                      <p className="text-sm font-medium" style={{ color: colors.darkGray }}>
                        Facture analysée avec succès
                      </p>
                    </div>
                    
                    <div className="grid gap-2">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm" style={{ color: colors.gray }}>Magasin</span>
                        <span className="font-medium" style={{ color: colors.darkGray }}>
                          {result.nom_magasin || "Non spécifié"}
                        </span>
                      </div>
                      {/* <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm" style={{ color: colors.gray }}>Date</span>
                        <span className="font-medium" style={{ color: colors.darkGray }}>
                          {result.date || "Non spécifiée"}
                        </span>
                      </div> 
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm" style={{ color: colors.gray }}>Total TTC</span>
                        <span className="font-medium" style={{ color: colors.darkGray }}>
                          {result.montant_total.toFixed(2)}€
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm" style={{ color: colors.gray }}>Points gagnés</span>
                        <span className="font-medium" style={{ color: colors.green }}>
                          +{Math.floor(result.montant_total)} points
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-end mt-6">
                      <Button
                        variant="outline"
                        className="border-gray-200 hover:bg-orange-50"
                        onClick={cancelInvoice}
                      >
                        <XCircle className="w-4 h-4 mr-2" style={{ color: colors.darkGray }} />
                        <span style={{ color: colors.darkGray }}>Annuler</span>
                      </Button>
                      
                      <Button
                        className="bg-orange-500 hover:bg-orange-600 text-white"
                        onClick={() => router.push('/scan/success')}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Confirmer
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )} */}
          </div>
        </CardContent>
      </Card>

      {/* Input caché pour l'appareil photo */}
      <input
        type="file"
        ref={cameraInputRef}
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
      />
    </div>
  );
}