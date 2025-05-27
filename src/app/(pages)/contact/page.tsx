/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';
import React, { useEffect, useState } from 'react';

import useAutoLogin from "@/hooks/usecheckLogin";
import { toast } from "sonner";
import { useStores } from "@/services/store.apis";
import {Store, User} from "@/types/types.interface";
import Loader from "@/components/loader/loader";
import { set } from 'date-fns';
import { useUserById } from '@/services/user.api';



export default function ContactPage() {
     useAutoLogin({ path: "/contact" });
    const [message, setMessage] = useState('');
    const [name, setName] = useState('');
    const [sending, setSending] = useState(false);
    const [storeData, setStoreData] = useState<Store>();
    const [magasinId, setMagasinId] = useState<number | null>(null);
    const [adminData, setAdminData] = useState<User>(); // Remplacez any par le type approprié si nécessaire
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
      setStoreData(madukaStore); // Assuming you want the first store
      setMagasinId(madukaStore?.id ? Number(madukaStore.id) : null);
      
    }
  }, [storesError, storesLoading, stores]);

// fetch user data by id
const { data: userData, isLoading: userLoading, error: userError } = useUserById(magasinId?.toString());
    useEffect(() => {
        if (userError) {
        toast.error("Erreur lors de la récupération des données utilisateur.", {
            duration: 4000,
            position: "bottom-left",
            icon: "❌",
            description: "Veuillez vérifier votre connexion ou réessayer plus tard.",
        });
        }
        if (userLoading) {
        toast("Chargement des données utilisateur...", {
            duration: 3000,
            position: "bottom-left",
            icon: "⏳",
            style: { backgroundColor: "#f0f0f0", color: "#333" },
        });
        } else {
        toast.dismiss();
        }
        if (userData) {
           setAdminData(userData);
        }
    }, [userError, userLoading]);
const ADMIN_PHONE = '2250700000000'; // Remplacez par le numéro WhatsApp de l'admin (format international sans +)



    const handleSend = () => {
        if (!message.trim() || !name.trim()) return;
        setSending(true);
        const text = encodeURIComponent(`Bonjour, je suis ${name}.\n${message}`);
        const phoneNumber = (adminData?.telephone || '').replace(/\+/g, '');
        const url = `https://wa.me/${phoneNumber}?text=${text}`;
        window.open(url, '_blank');
        setSending(false);
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Contactez l'admin du magasin</h1>
            <label className="block mb-2 font-medium">
                Votre nom
                <input
                    type="text"
                    className="w-full border rounded px-3 py-2 mt-1"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Entrez votre nom"
                />
            </label>
            <label className="block mb-2 font-medium">
                Votre message
                <textarea
                    className="w-full border rounded px-3 py-2 mt-1"
                    rows={4}
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Entrez votre message"
                />
            </label>
            <button
                className="bg-green-600 text-white px-4 py-2 rounded mt-3 w-full hover:bg-green-700 disabled:opacity-50"
                onClick={handleSend}
                disabled={sending || !message.trim() || !name.trim()}
            >
                {sending ? 'Envoi...' : 'Envoyer via WhatsApp'}
            </button>
            <p className="text-gray-500 text-sm mt-4">
                Votre message sera envoyé directement à l'admin du magasin via WhatsApp.
            </p>
        </div>
    );
}

