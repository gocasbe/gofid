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
import { Camera, Scan, Check, Loader2 } from "lucide-react";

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
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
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

      const cameraId = await getPreferredCamera();

      await scanner.start(
        cameraId || { facingMode: "environment" },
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-gray-900 to-blue-400 shadow-lg border border-gray-800">
          {/* Scanner container */}
          <div id={scannerContainerId} className="w-full h-full opacity-90" />

          {/* Loading spinner */}
          {isLoading && (
            <div className="absolute inset-0 backdrop-blur-sm flex items-center justify-center bg-black/60 transition-all duration-300">
              <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-14 w-14 animate-spin text-white " />
          <span className="text-white/90 text-sm">Initialisation...</span>
              </div>
            </div>
          )}

          {/* Initial prompt */}
          {!isLoading && !scannerRef.current && !error && (
            <button
              onClick={startScanner}
              className="absolute inset-0 w-full h-full flex flex-col justify-center items-center gap-4 text-white/90 hover:text-white transition-colors duration-200 bg-black/50 hover:bg-black/60"
            >
              <Scan className="h-16 w-16 animate-pulse" />
              <span className="text-lg font-medium">Appuyez pour scanner</span>
              <span className="text-sm text-gray-400">Assurez-vous que le QR code est bien visible</span>
            </button>
          )}

          {/* Scanning indicator */}
          {scannerRef.current && !isLoading && !error && (
            <div className="absolute top-4 left-4 bg-emerald-500/90 text-white px-3 py-2 rounded-full text-sm font-medium shadow-lg flex items-center gap-2">
              <div className="w-2 h-2 bg-white rounded-full animate-ping" />
              <span>Scan en cours...</span>
            </div>
          )}

          {/* Scan success */}
          {scannedData && (
            <div className="absolute bottom-4 inset-x-4 bg-white/90 backdrop-blur-sm text-black px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 transition-all duration-300 ease-out">
              <div className="bg-green-100 p-2 rounded-full">
          <Check className="h-5 w-5 text-green-600" />
              </div>
              <span className="truncate flex-1 font-medium">{scannedData}</span>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm text-white p-6 text-center space-y-4">
              <div className="bg-red-500/10 p-4 rounded-full">
          <Camera className="h-8 w-8 text-red-500" />
              </div>
              <p className="text-lg font-medium">{error}</p>
              <div className="space-y-2">
          <Button onClick={handleRetry} variant="secondary" className="w-full">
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
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Html5Qrcode, Html5QrcodeScannerState, Html5QrcodeScanType } from "html5-qrcode";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Camera, Scan, Check, Loader2 } from "lucide-react";

// interface QRScannerProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onScanSuccess: (qrData: string) => void;
//   scanMode?: "user" | "transaction";
// }

// export default function QRScanner({
//   isOpen,
//   onClose,
//   onScanSuccess,
//   scanMode = "user",
// }: QRScannerProps) {
//   const [error, setError] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [scannedData, setScannedData] = useState<string | null>(null);
//   const scannerRef = useRef<Html5Qrcode | null>(null);
//   const scannerContainerId = "html5qr-code-scanner-container";

//   const getMessages = () => {
//     return scanMode === "transaction"
//       ? {
//           title: "Scanner une transaction",
//           description: "Pointez la caméra vers le QR code de la transaction",
//         }
//       : {
//           title: "Scanner un utilisateur",
//           description: "Pointez la caméra vers le QR code du client",
//         };
//   };

//   const { title, description } = getMessages();

//   useEffect(() => {
//     if (!isOpen) {
//       stopScanner();
//       return;
//     }

//     setError(null);
//     setScannedData(null);
//     setIsLoading(false);

//     return () => {
//       stopScanner();
//     };
//   }, [isOpen]);

//   const startScanner = async () => {
//     try {
//       setIsLoading(true);
//       setError(null);

//       // Clear previous scanner instance if exists
//       if (scannerRef.current) {
//         await stopScanner();
//       }

//       const config = {
//         fps: 10,
//         qrbox: { width: 250, height: 250 },
//         aspectRatio: 1.0,
//         disableFlip: false,
//         supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
//         rememberLastUsedCamera: true,
//       };

//       const scanner = new Html5Qrcode(scannerContainerId);
//       scannerRef.current = scanner;

//       const cameraId = await getPreferredCamera();

//       await scanner.start(
//         cameraId || { facingMode: "environment" },
//         config,
//         (decodedText) => {
//           handleSuccessfulScan(decodedText);
//         },
//         (errorMessage) => {
//           console.warn(`Code scan error = ${errorMessage}`);
//         }
//       );

//       setIsLoading(false);
//     } catch (err: any) {
//       console.error("Scanner error:", err);
//       setIsLoading(false);
//       setError(getUserFriendlyError(err));
//     }
//   };

//   const getPreferredCamera = async (): Promise<string | null> => {
//     try {
//       const devices = await Html5Qrcode.getCameras();
//       if (devices && devices.length > 0) {
//         // Prefer rear camera if available
//         const rearCamera = devices.find(device => 
//           device.label.toLowerCase().includes("back") || 
//           device.label.toLowerCase().includes("rear")
//         );
//         return rearCamera?.id || devices[0].id;
//       }
//       return null;
//     } catch (err) {
//       console.warn("Could not get camera devices", err);
//       return null;
//     }
//   };

//   const handleSuccessfulScan = (decodedText: string) => {
//     if (!scannedData) {
//       setScannedData(decodedText);
//       stopScanner();
//       onScanSuccess(decodedText);
//     }
//   };
// useEffect(() => {
//   console.log(scannedData);
// }, [scannedData]);


//   const stopScanner = async () => {
//     if (scannerRef.current && scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING) {
//       try {
//         await scannerRef.current.stop();
//         scannerRef.current.clear();
//       } catch (err) {
//         console.error("Error stopping scanner:", err);
//       } finally {
//         scannerRef.current = null;
//       }
//     }
//   };

//   const getUserFriendlyError = (error: any): string => {
//     if (error?.message?.includes("NotAllowedError")) {
//       return "Permission d'accès à la caméra refusée. Veuillez autoriser l'accès dans les paramètres de votre navigateur.";
//     }
//     if (error?.message?.includes("NotFoundError")) {
//       return "Aucune caméra disponible. Veuillez vérifier que votre appareil dispose d'une caméra fonctionnelle.";
//     }
//     return "Erreur lors du démarrage du scanner. Veuillez réessayer.";
//   };

//   const handleRetry = async () => {
//     await stopScanner();
//     startScanner();
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
//       <DialogContent className="sm:max-w-[425px]">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <Camera className="h-5 w-5" />
//             {title}
//           </DialogTitle>
//           <DialogDescription>{description}</DialogDescription>
//         </DialogHeader>

//         <div className="relative aspect-square rounded-lg overflow-hidden bg-black">
//           {/* Scanner container */}
//           <div id={scannerContainerId} className="w-full h-full" />

//           {/* Loading state */}
//           {isLoading && (
//             <div className="absolute inset-0 flex items-center justify-center bg-black/70">
//               <Loader2 className="h-12 w-12 animate-spin text-white" />
//             </div>
//           )}

//           {/* Initial state - prompt to start */}
//           {!isLoading && !scannerRef.current && !error && (
//             <button
//               onClick={startScanner}
//               className="absolute inset-0 w-full h-full flex flex-col justify-center items-center gap-3 text-white"
//             >
//               <Scan className="h-12 w-12 animate-pulse" />
//               <span className="text-lg">Cliquer pour scanner</span>
//             </button>
//           )}

//           {/* Scan indicator */}
//           {scannerRef.current && !isLoading && !error && (
//             <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
//               En cours de scan...
//             </div>
//           )}

//           {/* Success feedback */}
//           {scannedData && (
//             <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white text-black px-3 py-1 rounded shadow text-sm flex items-center gap-2">
//               <Check className="h-4 w-4 text-green-500" />
//               <span className="truncate max-w-[200px]">{scannedData}</span>
//             </div>
//           )}

//           {/* Error state */}
//           {error && (
//             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 text-white p-4 text-center">
//               <p className="mb-4">{error}</p>
//               <Button onClick={handleRetry} variant="secondary">
//                 Réessayer
//               </Button>
//             </div>
//           )}
//         </div>

//         <DialogFooter>
//           <Button variant="outline" onClick={onClose}>
//             Fermer
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }



























// "use client";

// import { useEffect, useRef, useState } from "react";
// import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Camera, Scan, Check } from "lucide-react";

// interface QRScannerProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onScanSuccess: (qrData: string) => void;
//   scanMode?: "user" | "transaction";
// }

// export default function QRScanner2({
//   isOpen,
//   onClose,
//   onScanSuccess,
//   scanMode = "user",
// }: QRScannerProps) {
//   const [error, setError] = useState<string | null>(null);
//   const [scanning, setScanning] = useState(false);
//   const [scannedData, setScannedData] = useState<string | null>(null);
//   const scannerRef = useRef<Html5Qrcode | null>(null);
//   const divId = "qr-reader";

//   const getMessages = () => {
//     return scanMode === "transaction"
//       ? {
//           title: "Scanner une transaction",
//           description: "Pointez la caméra vers le QR code de la transaction",
//         }
//       : {
//           title: "Scanner un utilisateur",
//           description: "Pointez la caméra vers le QR code du client",
//         };
//   };

//   const { title, description } = getMessages();

//   useEffect(() => {
//     if (!isOpen) {
//       stopScanner();
//       return;
//     }

//     setError(null);
//     setScannedData(null);
//     setScanning(false);

//     // Clear container if previously initialized
//     const container = document.getElementById(divId);
//     if (container) container.innerHTML = "";

//     return () => stopScanner();
//   }, [isOpen]);

//   const startScanner = async () => {
//     try {
//       const config = {
//         fps: 10,
//         qrbox: 250,
//         aspectRatio: 1.0,
//         disableFlip: false,
//       };

//       const scanner = new Html5Qrcode(divId);
//       scannerRef.current = scanner;

//       await scanner.start(
//         { facingMode: "environment" },
//         config,
//         (decodedText) => {
//           if (!scannedData) {
//             setScannedData(decodedText);
//             stopScanner();
//             onScanSuccess(decodedText);
//           }
//         },
//         (errorMsg) => {
//           console.warn("Scan error", errorMsg);
//         }
//       );

//       setScanning(true);
//     } catch (err: any) {
//       console.error(err);
//       setError("Accès à la caméra refusé ou caméra indisponible.");
//     }
//   };

//   const stopScanner = () => {
//     if (scannerRef.current) {
//       scannerRef.current
//         .stop()
//         .then(() => {
//           scannerRef.current?.clear();
//           scannerRef.current = null;
//         })
//         .catch((err) => {
//           console.error("Erreur lors de l'arrêt du scanner :", err);
//         });
//     }
//     setScanning(false);
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={(open: any) => !open && onClose()}>
//       <DialogContent className="sm:max-w-[425px]">
//         <DialogHeader>
//           <DialogTitle className="flex items-center gap-2">
//             <Camera className="h-5 w-5" />
//             {title}
//           </DialogTitle>
//           <DialogDescription>{description}</DialogDescription>
//         </DialogHeader>

//         <div className="relative aspect-square rounded-lg overflow-hidden bg-black">
//           {!scanning && !scannedData && !error && (
//             <button
//               onClick={startScanner}
//               className="w-full h-full flex flex-col justify-center items-center gap-3 text-white"
//             >
//               <Scan className="h-12 w-12 animate-pulse" />
//               <span className="text-lg">Tap to scan</span>
//             </button>
//           )}

//           <div id={divId} className="w-full h-full" />

//           {scanning && (
//             <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
//               En cours de scan...
//             </div>
//           )}

//           {scannedData && (
//             <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white text-black px-3 py-1 rounded shadow text-sm flex items-center gap-2">
//               <Check className="h-4 w-4 text-green-500" />
//               <span className="truncate">{scannedData}</span>
//             </div>
//           )}

//           {error && (
//             <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-center text-white p-4">
//               <div>
//                 <p>{error}</p>
//                 <Button onClick={startScanner} className="mt-3">
//                   Réessayer
//                 </Button>
//               </div>
//             </div>
//           )}
//         </div>

//         <DialogFooter>
//           <Button variant="outline" onClick={onClose}>
//             Fermer
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }


// // Note: This code is a React component for scanning QR codes using the Html5Qrcode library.
// // import React, { useRef, useState, useEffect } from 'react';
// // import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// // import { Button } from '@/components/ui/button';
// // import jsQR from 'jsqr';

// // interface QRScannerProps {
// //   isOpen: boolean;
// //   onClose: () => void;
// //   onScanSuccess: (qrData: string) => void;
// // }

// // const QRScanner: React.FC<QRScannerProps> = ({ isOpen, onClose, onScanSuccess }) => {
// //   const videoRef = useRef<HTMLVideoElement>(null);
// //   const canvasRef = useRef<HTMLCanvasElement>(null);
// //   const [isScanning, setIsScanning] = useState(false);
// //   const [error, setError] = useState<string | null>(null);

// //   useEffect(() => {
// //     if (isOpen && !isScanning) {
// //       startCamera();
// //     } else if (!isOpen && isScanning) {
// //       stopCamera();
// //     }
// //     return () => {
// //       stopCamera();
// //     };
// //   }, [isOpen]);

// //   const startCamera = async () => {
// //     setError(null);
// //     try {
// //       const stream = await navigator.mediaDevices.getUserMedia({
// //         video: { facingMode: 'environment' },
// //       });
// //       if (videoRef.current) {
// //         videoRef.current.srcObject = stream;
// //         videoRef.current.setAttribute('playsinline', 'true');
// //         videoRef.current.play();
// //         setIsScanning(true);
// //         requestAnimationFrame(tick);
// //       }
// //     } catch (err) {
// //       setError("Unable to access the camera");
// //       setIsScanning(false);
// //     }
// //   };

// //   const stopCamera = () => {
// //     if (videoRef.current && videoRef.current.srcObject) {
// //       const stream = videoRef.current.srcObject as MediaStream;
// //       stream.getTracks().forEach((track) => track.stop());
// //       videoRef.current.srcObject = null;
// //     }
// //     setIsScanning(false);
// //   };

// //   const tick = () => {
// //     if (!videoRef.current || !canvasRef.current || !isScanning) return;
// //     const video = videoRef.current;
// //     const canvas = canvasRef.current;
// //     const ctx = canvas.getContext('2d');
// //     if (!ctx) return;

// //     canvas.width = video.videoWidth;
// //     canvas.height = video.videoHeight;
// //     ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

// //     const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
// //     const code = jsQR(imageData.data, canvas.width, canvas.height);

// //     if (code && code.data) {
// //       onScanSuccess(code.data);
// //       stopCamera();
// //       return;
// //     }
// //     if (isScanning) {
// //       requestAnimationFrame(tick);
// //     }
// //   };

// //   if (!isOpen) return null;

// //   return (
// //     <Dialog open={isOpen} onOpenChange={onClose}>
// //       <DialogContent className="sm:max-w-md">
// //         <DialogHeader>
// //           <DialogTitle>Scan QR Code</DialogTitle>
// //         </DialogHeader>
// //         <div className="relative bg-black rounded-lg overflow-hidden">
// //           <video ref={videoRef} className="w-full h-64 object-cover" playsInline muted />
// //           <canvas ref={canvasRef} style={{ display: 'none' }} />
// //           {error && <div className="text-red-500">{error}</div>}
// //         </div>
// //         <DialogFooter>
// //           <Button variant="outline" onClick={onClose}>
// //             Cancel
// //           </Button>
// //         </DialogFooter>
// //       </DialogContent>
// //     </Dialog>
// //   );
// // };

// // export default QRScanner;