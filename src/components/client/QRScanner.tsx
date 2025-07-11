"use client";

import { useEffect, useRef, useState } from "react";
import {
  Html5Qrcode,
  Html5QrcodeScannerState,
  Html5QrcodeScanType,
} from "html5-qrcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, Scan, Check, Loader2, X } from "lucide-react";
import { colors } from '@/utils/colors';
import { motion, AnimatePresence } from 'framer-motion';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (qrData: string) => void;
  scanMode?: "user" | "transaction";
}

export default function QRScanner({
  isOpen,
  onClose,
  onScanSuccess,
  scanMode = "user",
}: QRScannerProps) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = "html5qr-code-scanner-container";

  const getMessages = () => {
    return scanMode === "transaction"
      ? {
          title: "Scanner une transaction",
          description: "Pointez la caméra vers le QR code de la transaction",
        }
      : {
          title: "Scanner un utilisateur",
          description: "Pointez la caméra vers le QR code du client",
        };
  };

  const { title, description } = getMessages();

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    setError(null);
    setScannedData(null);
    setIsLoading(false);

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }, // Fix ici
      });
      stream.getTracks().forEach((track) => track.stop());
      return true;
    } catch (err) {
      console.warn("Permission refusée ou erreur :", err);
      return false;
    }
  };
  

  const startScanner = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        setIsLoading(false);
        setError(
          "L'accès à la caméra a été refusé. Veuillez autoriser l'accès dans les paramètres de votre navigateur ou de l'appareil."
        );
        return;
      }

      if (scannerRef.current) {
        await stopScanner();
      }

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false,
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        rememberLastUsedCamera: true,
      };

      const scanner = new Html5Qrcode(scannerContainerId);
      scannerRef.current = scanner;

      // On cherche explicitement une caméra arrière
      const devices = await Html5Qrcode.getCameras();
      let cameraConfig: any = { facingMode: "environment" };
      if (devices && devices.length > 0) {
        const rearCamera = devices.find((device) =>
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("rear")
        );
        if (rearCamera) {
          cameraConfig = rearCamera.id;
        }
      }

      await scanner.start(
        cameraConfig,
        config,
        handleSuccessfulScan,
        (errorMessage) => {
          console.warn(`Erreur de scan : ${errorMessage}`);
        }
      );

      setIsLoading(false);
    } catch (err: any) {
      console.error("Erreur de démarrage du scanner :", err);
      setIsLoading(false);
      setError(getUserFriendlyError(err));
    }
  };

  const getPreferredCamera = async (): Promise<string | null> => {
    try {
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        const rearCamera = devices.find((device) =>
          device.label.toLowerCase().includes("back") ||
          device.label.toLowerCase().includes("rear")
        );
        return rearCamera?.id || devices[0].id;
      }
      return null;
    } catch (err) {
      console.warn("Impossible d'accéder aux caméras :", err);
      return null;
    }
  };

  const handleSuccessfulScan = (decodedText: string) => {
    if (!scannedData) {
      setScannedData(decodedText);
      stopScanner();
      onScanSuccess(decodedText);
    }
  };

  const stopScanner = async () => {
    if (
      scannerRef.current &&
      scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
    ) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.error("Erreur lors de l'arrêt du scanner :", err);
      } finally {
        scannerRef.current = null;
      }
    }
  };

  const getUserFriendlyError = (error: any): string => {
    if (error?.message?.includes("NotAllowedError")) {
      return "Permission d'accès à la caméra refusée. Veuillez autoriser l'accès dans les paramètres de votre navigateur.";
    }
    if (error?.message?.includes("NotFoundError")) {
      return "Aucune caméra trouvée. Vérifiez que votre appareil dispose d'une caméra fonctionnelle.";
    }
    return "Erreur lors du démarrage du scanner. Veuillez réessayer.";
  };

  const handleRetry = async () => {
    await stopScanner();
    startScanner();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" style={{ color: colors.orange }} />
            <span style={{ color: colors.darkGray }}>{title}</span>
          </DialogTitle>
          <DialogDescription style={{ color: colors.gray }}>
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-square bg-gradient-to-br from-gray-900 to-blue-900 shadow-lg">
          {/* Scanner container */}
          <div id={scannerContainerId} className="w-full h-full opacity-90" />

          {/* Loading spinner */}
          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 backdrop-blur-sm flex items-center justify-center bg-black/60"
              >
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-14 w-14 animate-spin text-white" />
                  <span className="text-white/90 text-sm">Initialisation...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Initial prompt */}
          <AnimatePresence>
            {!isLoading && !scannerRef.current && !error && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={startScanner}
                className="absolute inset-0 w-full h-full flex flex-col justify-center items-center gap-4 text-white/90 hover:text-white transition-colors duration-200 bg-black/50 hover:bg-black/60"
              >
                <Scan className="h-16 w-16 animate-pulse" style={{ color: colors.orange }} />
                <span className="text-lg font-medium">Appuyez pour scanner</span>
                <span className="text-sm text-gray-400">
                  Assurez-vous que le QR code est bien visible
                </span>
              </motion.button>
            )}
          </AnimatePresence>

          {/* Scanning indicator */}
          <AnimatePresence>
            {scannerRef.current && !isLoading && !error && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="absolute top-4 left-4 bg-[#F25828]/90 text-white px-3 py-2 rounded-full text-sm font-medium shadow-lg flex items-center gap-2"
              >
                <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                <span>Scan en cours...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scan success */}
          <AnimatePresence>
            {scannedData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-4 inset-x-4 bg-white/90 backdrop-blur-sm text-black px-4 py-3 rounded-lg shadow-xl flex items-center gap-3"
              >
                <div className="bg-green-100 p-2 rounded-full">
                  <Check className="h-5 w-5 text-green-600" />
                </div>
                <span className="truncate flex-1 font-medium">{scannedData}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm text-white p-6 text-center space-y-4"
              >
                <div className="bg-red-500/10 p-4 rounded-full">
                  <Camera className="h-8 w-8 text-red-500" />
                </div>
                <p className="text-lg font-medium">{error}</p>
                <div className="space-y-2">
                  <Button 
                    onClick={handleRetry} 
                    variant="secondary" 
                    className="w-full"
                  >
                    Réessayer
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      alert(
                        "Pour utiliser la caméra, allez dans les paramètres de votre navigateur ou appareil et autorisez l'accès à la caméra pour ce site."
                      )
                    }
                    className="w-full text-gray-400 hover:text-white"
                  >
                    Comment autoriser la caméra ?
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <DialogFooter className="p-4 bg-gray-50">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            <X className="h-4 w-4 mr-2" />
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}