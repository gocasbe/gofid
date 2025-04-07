"use client";

import { useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import Tesseract from "tesseract.js";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress"; 
// import { useStore } from "@/store/use-store"; 
import Link from "next/link";
//import { ClientSidebar } from "@/components/client/sidebar";
import Image from "next/image";
import { CameraIcon, UploadIcon } from "@radix-ui/react-icons";
import { Input } from "@/components/ui/input";

export default function ScanPage() {
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ amount?: number }>({});
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // const { addPoints } = useStore();

  const { getRootProps, getInputProps, acceptedFiles } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg"] },
    maxFiles: 1,
    onDrop: (files: File[]) => {
      const file = files[0];
      if (file) {
        const preview = URL.createObjectURL(file);
        setImageUrl(preview);
      }
    },
  });

  const openCamera = async () => {
    console.log("Open camera...");
    try {
      const permission = await navigator.permissions.query({ name: "camera" as PermissionName });
      if (permission.state === "denied") {
        alert("L'application n'a pas accès à la caméra. Veuillez autoriser l'accès dans les paramètres.");
        return;
      }
    } catch (error) {
      console.warn("Impossible de vérifier les permissions de la caméra:", error);
    }

    if (fileInputRef.current) {
      fileInputRef.current.setAttribute("capture", "environment");
      fileInputRef.current.click();
    }
  };

  const processReceipt = async () => {
    if (!acceptedFiles[0]) return;

    setProgress(0);
    setResult({});

    try {
      const { data } = await Tesseract.recognize(acceptedFiles[0], "fra", {
        logger: (m: { progress: number; }) => setProgress(m.progress * 100),
      });

      const amountMatch = data.text.match(/(\d+[\.,]\d{2})/);
      if (amountMatch) {
        const amount = parseFloat(amountMatch[0].replace(",", "."));
        setResult({ amount });
        addPoints(Math.floor(amount)); // 1€ = 1 point
      }
    } catch (error) {
      console.error("OCR Error:", error);
    }
  };

  return (

      <div className="flex-1 ml-0  flex flex-col items-center p-4 md:p-8">
        <div className="w-full max-w-xl bg-white shadow-sm rounded-xl p-6 space-y-6">
          <div className="text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-primary">Scanner une facture</h1>
            <p className="text-muted-foreground mt-2">
              Importez une photo de votre ticket de caisse pour gagner des points
            </p>
          </div>

          {/* Zone de dépôt */}
          <div
            {...getRootProps()}
            className="border-2 border-dashed border-primary/30 rounded-lg p-6 text-center cursor-pointer hover:bg-primary/5 transition-colors"
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center space-y-3">
              <UploadIcon className="h-8 w-8 text-primary" />
              <p className="text-gray-600">
                Glissez-déposez votre facture ici
              </p>
              <p className="text-sm text-muted-foreground">
                Formats supportés: JPG, PNG
              </p>
            </div>
          </div>

          {/* Séparateur */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-2 text-sm text-muted-foreground">
                ou
              </span>
            </div>
          </div>

          {/* Bouton caméra */}
          <Button
            onClick={openCamera}
            variant="outline"
            className="w-full"
            size="lg"
          >
            <CameraIcon className="h-5 w-5 mr-2" />
            Prendre une photo
          </Button>
          <Input
            id="fileInput"
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const preview = URL.createObjectURL(file);
                setImageUrl(preview);
              }
            }}
          />

          {/* Aperçu de l'image */}
          {imageUrl && (
            <div className="rounded-lg overflow-hidden border">
              <div className="relative aspect-video w-full">
                <Image
                  src={imageUrl}
                  alt="Image facture"
                  fill
                  className="object-contain bg-gray-50"
                  onLoad={() => URL.revokeObjectURL(imageUrl)}
                />
              </div>
            </div>
          )}

          {/* Barre de progression */}
          {progress > 0 && progress < 100 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Analyse en cours...</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Résultat */}
          {result.amount && (
            <div className="p-4 bg-green-50 border border-green-100 rounded-lg text-center space-y-2">
              <h3 className="text-lg font-medium text-gray-900">
                Montant détecté: {result.amount.toFixed(2)} €
              </h3>
              <p className="text-green-600 font-bold">
                +{Math.floor(result.amount)} points crédités!
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 ">
            <Button
              onClick={processReceipt}
              disabled={!acceptedFiles[0]}
              className="flex-1 min-h-16"
              size="lg"
              // onLoad={() => URL.revokeObjectURL("imageUrl")}
            >
              Valider la facture
            </Button>

            {result.amount && (
              <Link href="/scan/success" passHref className="flex-1 min-h-16">
                <Button className="w-full min-h-16" variant="secondary" size="lg">
                  Voir le récapitulatif
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
  );
}

function addPoints(points: number) {
  console.log(`Points added: ${points}`);
  // Add logic to update points in the store or database
}
