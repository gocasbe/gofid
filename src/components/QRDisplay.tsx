"use client";

import { QRCodeCanvas } from 'qrcode.react';
import * as Dialog from '@radix-ui/react-dialog';
import download from 'downloadjs';
import { useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import { colors } from '@/utils/colors';

interface QRDisplayProps {
  userId: string;
  size?: number; // taille optionnelle du QR code (bouton)
  dialogSize?: number; // taille optionnelle du QR code dans le dialog
  borderColor?: string; // couleur de la bordure
  bgColor?: string; // couleur de fond du box
  dialogBgColor?: string; // couleur de fond du dialog box
  logoColor?: string; // couleur du logo (pour le logo SVG, sinon ignoré)
  logoSrc?: string; // chemin du logo (optionnel)
}

export default function QRDisplay({
  userId,
  size = 300,
  dialogSize = 340,
  borderColor = colors.orange,
  bgColor = "#fff",
  logoColor = "#1E93D1",
  logoSrc = '/images/logoMaduka.png',
}: QRDisplayProps) {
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
  const dialogLogoSize = Math.round(dialogSize * 0.17); // ~58/340 = 0.17

  return (
    <div className="mt-6">
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <button
            className="cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl"
            aria-label="Open QR Code"
            title="Open QR Code"
            style={{
              background: bgColor,
              padding: `${Math.round(size * 0.02) + 6}px`,
              borderRadius: `${Math.round(size * 0.07)}px`,
              border: `2px solid ${borderColor}`,
              boxShadow: `0 2px 8px 0 ${borderColor}22`,
            }}
          >
            <div className="relative">
              <QRCodeCanvas 
                value={userId}
                size={size}
                color={logoColor}
                level="H"
                style={{
                  padding: `${Math.round(size * 0.04)}px`, // 12/300 = 0.04
                  borderRadius: `${Math.round(size * 0.04)}px`,
                  background: bgColor,
                }}
                imageSettings={{
                  src: logoSrc,
                  height: logoSize,
                  width: logoSize,
                  excavate: true,
                  crossOrigin: "anonymous"
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, transparent 60%, ${borderColor}08 100%)`,
                  borderRadius: `${Math.round(size * 0.04)}px`,
                }}
              />
            </div>
          </button>
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed inset-0 flex flex-col justify-center items-center z-50" style={{ background: bgColor }}>
            <div 
              ref={qrRef} 
              className="relative overflow-hidden"
              style={{
                background: bgColor,
                padding: `${Math.round(dialogSize * 0.03) + 10}px`,
                borderRadius: `${Math.round(dialogSize * 0.09)}px`,
                border: `2px solid ${borderColor}`,
                boxShadow: `0 4px 32px 0 ${borderColor}22`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                className="absolute top-0 left-0 w-full"
                style={{
                  height: `${Math.max(4, Math.round(dialogSize * 0.008))}px`,
                  background: `linear-gradient(90deg, ${borderColor}, ${colors.orangeDark || borderColor})`,
                  borderTopLeftRadius: `${Math.round(dialogSize * 0.09)}px`,
                  borderTopRightRadius: `${Math.round(dialogSize * 0.09)}px`,
                }}
              />
              <QRCodeCanvas 
                value={userId}
                size={dialogSize}
                color={logoColor}
                level="H"
                style={{
                  padding: `${Math.round(dialogSize * 0.067)}px`, // 20/300 = 0.067
                  borderRadius: `${Math.round(dialogSize * 0.067)}px`,
                  background: bgColor,
                }}
                imageSettings={{
                  src: logoSrc,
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
