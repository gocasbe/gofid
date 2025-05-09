"use client";

import { QRCodeCanvas } from 'qrcode.react';
import * as Dialog from '@radix-ui/react-dialog';
import download from 'downloadjs';
import { useRef } from 'react';
import * as htmlToImage from 'html-to-image';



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
            className="cursor-pointer border p-2 rounded hover:bg-gray-100"
            aria-label="Open QR Code"
            title="Open QR Code"
          >
            <QRCodeCanvas value={userId} size={150} color='#155dfc'/>
          </button>
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed inset-0 bg-white p-6 flex flex-col justify-center items-center z-50">
            <div ref={qrRef} className="bg-white p-6 rounded shadow-md">
              <QRCodeCanvas value={userId} size={300} />
            </div>

            <div className="mt-4 flex gap-4">
              <button
                onClick={downloadQR}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Télécharger QR Code
              </button>
              <Dialog.Close asChild>
                <button className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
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
