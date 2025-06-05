/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { colors } from '@/utils/colors';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { toast } from 'sonner';

import useAutoLogin from "@/hooks/usecheckLogin";
import { useStores } from "@/services/store.apis";
import {Store, User} from "@/types/types.interface";
import Loader from "@/components/loader/loader";
import { useAdminInfoById, useUserById } from '@/services/user.api';
import { mainColor } from '@/utils/colors';

export default function ContactPage() {
    useAutoLogin({ path: "/contact" });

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
        console.log("Stores fetched successfully:", stores);
      const madukaStore = stores[0] //.find((store) => store.nom === "MADUKA");
      console.log("Store: ", madukaStore)
      setStoreData(madukaStore); // Assuming you want the first store
      setMagasinId(madukaStore?.id ? Number(madukaStore.id) : null);
      
    }
  }, [storesError, storesLoading, stores]);


      const [formData, setFormData] = useState({
        nom: '',
        email: '',
        sujet: '',
        message: '',
    });

    const [isLoading, setIsLoading] = useState(false);
    // Fetch les fichiers de l'API=========================================
  
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

   
// fetch user data by id
const { data: userData, isLoading: userLoading, error: userError } = useAdminInfoById(storeData?.admin_id.toString());
console.log("Admin",userData)
    useEffect(() => {
        if (userError) {
        // toast.error("Erreur lors de la récupération des données utilisateur.", {
        //     duration: 4000,
        //     position: "bottom-left",
        //     icon: "❌",
        //     description: "Veuillez vérifier votre connexion ou réessayer plus tard.",
        // });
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


   

   
     const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            // Simulation d'envoi (à remplacer par votre logique d'envoi réelle)
             if (
               !formData.nom.trim() ||
               !formData.email.trim() ||
               !formData.sujet.trim() ||
               !formData.message.trim()
             ) {
                toast.error('Veuillez remplir tous les champs');
                setIsLoading(false);
                return;
            }
        setSending(true);
        const text = encodeURIComponent(`Bonjour, je suis ${formData.nom}.\n ${formData.email} \n${formData.message}\nSujet: ${formData.sujet}`);
        const phoneNumber = (adminData?.telephone || '+32494116967').replace(/\+/g, '');
        const url = `https://wa.me/${phoneNumber}?text=${text}`;
        window.open(url, '_blank');
        setSending(false);
            await new Promise(resolve => setTimeout(resolve, 1000));
            toast.success('Message envoyé avec succès !');
            setFormData({
                nom: '',
                email: '',
                sujet: '',
                message: '',
            });
        } catch (error) {
            toast.error('Erreur lors de l\'envoi du message');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
            <div className="container mx-auto p-4 sm:p-6 space-y-6">
                {/* En-tête avec animation */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100"
                >
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#2093d1] to-[#F25828] bg-clip-text text-transparent">
                            Contactez-nous
                        </h1>
                        <p className="text-sm mt-1" style={{ color: colors.darkGray }}>
                            Nous sommes là pour vous aider
                        </p>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Informations de contact */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="lg:col-span-1 space-y-6"
                    >
                        {/* Carte des coordonnées */}
                        <Card className="border-gray-100 overflow-hidden">
                            <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
                            <CardHeader>
                                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Nos coordonnées</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-start space-x-4">
                                    <div className="p-2 rounded-lg bg-[#F25828]/10">
                                        <Mail className="h-5 w-5 text-[#F25828]" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium" style={{ color: colors.darkGray }}>Email</h3>
                                        <p className="text-sm" style={{ color: colors.gray }}>{adminData?.email || 'contact@madukasp.com'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start space-x-4">
                                    <div className="p-2 rounded-lg bg-[#F25828]/10">
                                        <Phone className="h-5 w-5 text-[#F25828]" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium" style={{ color: colors.darkGray }}>Téléphone</h3>
                                        <p className="text-sm" style={{ color: colors.gray }}>{adminData?.telephone || '+32494116967'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start space-x-4">
                                    <div className="p-2 rounded-lg bg-[#F25828]/10">
                                        <MapPin className="h-5 w-5 text-[#F25828]" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium" style={{ color: colors.darkGray }}>Adresse</h3>
                                        <p className="text-sm" style={{ color: colors.gray }}>
                                            AVENUE ROI ALBERT 699, <br />
                                            7012 JEMAPPES BELGUIM.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Formulaire de contact */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="lg:col-span-2"
                    >
                        <Card className="border-gray-100 overflow-hidden">
                            <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
                            <CardHeader>
                                <CardTitle className="text-lg" style={{ color: colors.darkGray }}>Envoyez-nous un message</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="nom" style={{ color: colors.darkGray }}>Nom</Label>
                                            <Input
                                                id="nom"
                                                name="nom"
                                                value={formData.nom}
                                                onChange={handleChange}
                                                required
                                                className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="email" style={{ color: colors.darkGray }}>Email</Label>
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="sujet" style={{ color: colors.darkGray }}>Sujet</Label>
                                        <Input
                                            id="sujet"
                                            name="sujet"
                                            value={formData.sujet}
                                            onChange={handleChange}
                                            required
                                            className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828]"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="message" style={{ color: colors.darkGray }}>Message</Label>
                                        <Textarea
                                            id="message"
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                            className="bg-gray-50 border-gray-200 focus:border-[#F25828] focus:ring-[#F25828] min-h-[150px]"
                                        />
                                    </div>

                                    <div className="flex justify-end">
                                        <Button
                                            type="submit"
                                            disabled={isLoading}
                                            className="bg-[#F25828] hover:bg-[#F25828]/90 text-white gap-2"
                                        >
                                            {isLoading ? (
                                                'Envoi en cours...'
                                            ) : (
                                                <>
                                                    <Send className="h-4 w-4" />
                                                    Envoyer le message
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

