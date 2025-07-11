"use client";

import { QRCodeCanvas } from 'qrcode.react';
import * as Dialog from '@radix-ui/react-dialog';
import download from 'downloadjs';
import { useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import { colors } from '@/utils/colors';

interface QRDisplayProps {
  userId: string;
  size?: number; // taille optionnelle du QR code
}

export default function QRDisplay({ userId, size = 300 }: QRDisplayProps) {
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQR = () => {
    if (!qrRef.current) {
      console.error('QR code container not found');
      return;
    }

    if (!htmlToImage.toPng) {
      console.error('htmlToImage.toPng is undefined');
      return;
    }

    htmlToImage.toPng(qrRef.current)
      .then((dataUrl) => {
        download(dataUrl, `qr-code-${userId}.png`);
      })
      .catch((error) => {
        console.error('Error generating the PNG image:', error);
      });
  };

  // Calcul des tailles d'imageSettings proportionnelles à la taille du QR
  const logoSize = Math.round(size * 0.17); // ~50/300 = 0.166
  const dialogLogoSize = Math.round(size * 0.193); // ~58/300 = 0.193

  return (
    <div className="mt-6">
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            className="cursor-pointer bg-white p-6 rounded-xl hover:bg-[#1e92d108] transition-all duration-300 shadow-lg hover:shadow-xl border-2 border-[#1E93D1]/20"
            aria-label="Open QR Code"
            title="Open QR Code"
          >
            <div className="relative">
              <QRCodeCanvas 
                value={userId}
                size={size}
                color='#1E93D1'
                level="H"
                style={{
                  padding: `${Math.round(size * 0.04)}px`, // 12/300 = 0.04
                  borderRadius: `${Math.round(size * 0.04)}px`,
                }}
                imageSettings={{
                  src: '/images/logoMaduka.png',
                  height: logoSize,
                  width: logoSize,
                  excavate: true,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-[#1e92d108] rounded-xl" />
            </div>
          </button>
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed inset-0 bg-white/95 p-8 flex flex-col justify-center items-center z-50">
            <div 
              ref={qrRef} 
              className="bg-white p-10 rounded-2xl shadow-2xl border-2 border-[#1E93D1]/20 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#1E93D1] to-[#64B5F6]" />
              <QRCodeCanvas 
                value={userId}
                size={size}
                color='#1E93D1'
                level="H"
                style={{
                  padding: `${Math.round(size * 0.067)}px`, // 20/300 = 0.067
                  borderRadius: `${Math.round(size * 0.067)}px`,
                }}
                imageSettings={{
                  src: '/images/logoMaduka.png',
                  height: dialogLogoSize,
                  width: dialogLogoSize,
                  excavate: true,
                  crossOrigin: "anonymous"
                }}
              />
            </div>

            <div className="mt-8 flex gap-4">
              {/* <button
                onClick={downloadQR}
                className="px-8 py-3 bg-[#1E93D1] text-white rounded-lg hover:bg-[#1E93D1]/90 transition-all duration-300 font-medium shadow-lg hover:shadow-xl active:scale-95"
              >
                Télécharger QR Code
              </button> */}
              <Dialog.Close asChild>
                <button className="px-8 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-300 font-medium active:scale-95">
                  Fermer
                </button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
};
