"use client";

import { QRCodeCanvas } from 'qrcode.react';
import * as Dialog from '@radix-ui/react-dialog';
import download from 'downloadjs';
import { useRef } from 'react';
import * as htmlToImage from 'html-to-image';
import { colors } from '@/utils/colors';
export default function QRDisplay({ userId }: { userId: string }) {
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
                size={150}
                color='#1E93D1'
                level="H"
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                }}
                imageSettings={{
                  src: '/images/logoMaduka.png',
                  height: 24,
                  width: 24,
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
                size={300}
                color='#1E93D1'
                level="H"
                style={{
                  padding: '20px',
                  borderRadius: '20px',
                }}
                imageSettings={{
                  src: '/images/logoMaduka.png',
                  height: 58,
                  width: 58,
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
