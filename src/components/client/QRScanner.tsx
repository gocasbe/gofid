"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Scan, Camera, Check } from "lucide-react";

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (qrData: string) => void;
  scanMode?: "user" | "transaction"; // Mode optionnel pour différents types de scan
}

export default function QRScanner({
  isOpen,
  onClose,
  onScanSuccess,
  scanMode = "user",
}: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scannedData, setScannedData] = useState<string | null>(null);

  // Démarrer/arrêter la caméra quand le modal s'ouvre/ferme
  useEffect(() => {
    if (isOpen && !isScanning) {
      startCamera();
    } else if (!isOpen && isScanning) {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setError(null);
    setScannedData(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        videoRef.current.play();
        setIsScanning(true);
        requestAnimationFrame(tick);
      }
    } catch (err) {
      setError("Impossible d'accéder à la caméra. Vérifiez les permissions.");
      console.error("Camera error:", err);
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  // Fonction de scan en temps réel
  const tick = () => {
    if (!videoRef.current || !canvasRef.current || !isScanning) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Ajuster la taille du canvas à la vidéo
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Analyser l'image pour détecter un QR code
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, canvas.width, canvas.height);

    if (code?.data) {
      setScannedData(code.data);
      setIsScanning(false);
      stopCamera();
      onScanSuccess(code.data);
      return;
    }

    if (isScanning) {
      requestAnimationFrame(tick);
    }
  };

  // Messages en fonction du mode de scan
  const getScanMessages = () => {
    switch (scanMode) {
      case "transaction":
        return {
          title: "Scanner une transaction",
          description: "Pointez la caméra vers le QR code de la transaction",
        };
      default:
        return {
          title: "Scanner un utilisateur",
          description: "Pointez la caméra vers le QR code du client",
        };
    }
  };

  const { title, description } = getScanMessages();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error ? (
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-red-600">{error}</p>
              <Button 
                onClick={startCamera} 
                className="mt-3" 
                size="sm"
                variant="outline"
              >
                Réessayer
              </Button>
            </div>
          ) : (
            <div className="relative bg-black rounded-lg overflow-hidden">
              {/* Élément vidéo pour le flux caméra */}
              <video
                ref={videoRef}
                className="w-full h-64 object-cover"
                playsInline
                muted
              />
              
              {/* Canvas caché pour l'analyse */}
              <canvas ref={canvasRef} className="hidden" />
              
              {/* Overlay visuel pour guider l'utilisateur */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="border-2 border-white border-dashed w-48 h-48 rounded-lg flex items-center justify-center">
                  <div className="text-white text-center">
                    <Scan className="h-8 w-8 mx-auto mb-2 animate-pulse" />
                    <p className="text-sm">Positionnez le QR code ici</p>
                  </div>
                </div>
              </div>
              
              {/* Indicateur d'état */}
              {isScanning && (
                <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  En cours de scan...
                </div>
              )}
              
              {/* Affichage du résultat scanné */}
              {scannedData && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 text-black px-3 py-1.5 rounded shadow text-xs max-w-xs break-all flex items-center gap-1">
                  <Check className="h-3 w-3 text-green-500" />
                  <span className="truncate">QR détecté: {scannedData}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}