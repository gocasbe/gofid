'use client';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { colors } from '@/utils/colors';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import useAutoLogin from "@/hooks/usecheckLogin";
import { useStores } from "@/services/store.apis";
import { Store, User } from "@/types/types.interface";
import { useAdminInfoById, useUserById } from '@/services/user.api';
import { useAuth } from '@/services/auth.apis';
import Image from 'next/image';
export default function ContactPage() {
    useAutoLogin({ path: "/contact" });
    const [storeData, setStoreData] = useState<Store>();
    const [adminData, setAdminData] = useState<User>();
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        sujet: '',
        message: '',
    });
    const [isLoading, setIsLoading] = useState(false);

    // Détection iOS PWA
    const isIOS = typeof window !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isInStandaloneMode = typeof window !== 'undefined' && ('standalone' in window.navigator) && (window.navigator.standalone);
    const isIOSPWA = isIOS && isInStandaloneMode;

    // Fetch store data
    const { data: stores, isLoading: storesLoading, error: storesError } = useStores();

    useEffect(() => {
        if (stores) {
            const madukaStore = stores[0];
            setStoreData(madukaStore);
        }
    }, [stores]);




// recuperation des users infos=================================
const { mutate, data, isPending, isError } = useAuth();
useEffect(() => {
   mutate(); // déclenche la requête quand le composant est monté
 }, []);
//===============================================================

    useEffect(() => {
        if (data?.data?.user) {
            setFormData(prev => ({
                ...prev,
                nom: data.data.user.nom || '',
                email: data.data.user.email || '',
            }));
        }
    }, [data]);
//===============================================================
    // Fetch admin data
    const { data: adminInfo } = useAdminInfoById(storeData?.admin_id.toString());
    
    useEffect(() => {
        if (adminInfo) {
            setAdminData(adminInfo);
        }
    }, [adminInfo]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            if (!formData.sujet.trim() || !formData.message.trim()) {
                toast.error('Veuillez remplir tous les champs');
                return;
            }

            const text = encodeURIComponent(
                `Bonjour, je suis ${formData.nom}.\n${formData.email}\n${formData.message}\nSujet: ${formData.sujet}`
            );
            const phoneNumber = (adminData?.telephone || '+32494116967').replace(/\+/g, '');
            const url = `https://wa.me/${phoneNumber}?text=${text}`;
            // Sur iOS PWA, on ne fait rien ici, le lien <a> s'en charge
            if (!isIOSPWA) {
              window.open(url, '_blank'); 
              toast.success('Redirection vers WhatsApp...');
              setFormData(prev => ({
                  ...prev,
                  sujet: '',
                  message: '',
              }));
            }
        } catch (error) {
            toast.error('Erreur lors de l\'envoi du message');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#F25828]/5 via-white to-white">
            <div className="container mx-auto p-4 sm:p-6 space-y-6">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center text-center bg-white p-6 rounded-xl shadow-sm border border-gray-100"
                >
                    <Image src={"/images/wa.png"} alt="WhatsApp" width={100} height={100} />
                        <h1 className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[${colors.orange}] to-[${colors.orange}] bg-clip-text text-transparent`}>
                        Contactez-nous via WhatsApp
                    </h1>
                    <p className="text-sm mt-2" style={{ color: colors.darkGray }}>
                        Nous vous répondrons dans les plus brefs délais
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="max-w-2xl mx-auto"
                >
                    <Card className="border-gray-100 overflow-hidden">
                        <div className="h-1 bg-gradient-to-r from-[#2093d1] to-[#F25828] rounded-t-xl" />
                        <CardHeader>
                            <CardTitle className="text-lg" style={{ color: colors.darkGray }}>
                                Envoyez-nous un message
                            </CardTitle>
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
                                            disabled
                                            className="bg-gray-50 border-gray-200"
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
                                            disabled
                                            className="bg-gray-50 border-gray-200"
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
                                  {isIOSPWA ? (
                                    // Sur iOS PWA, utiliser un lien <a>
                                    (() => {
                                      const text = encodeURIComponent(
                                        `Bonjour, je suis ${formData.nom}.\n${formData.email}\n${formData.message}\nSujet: ${formData.sujet}`
                                      );
                                      const phoneNumber = (adminData?.telephone || '+32494116967').replace(/\+/g, '');
                                      const url = `https://wa.me/${phoneNumber}?text=${text}`;
                                      return (
                                        <a
                                          href={url}
                                          className="bg-[#F25828] hover:bg-[#F25828]/90 text-white gap-2 px-4 py-2 rounded-md flex items-center justify-center font-medium"
                                          style={{ pointerEvents: (!formData.sujet.trim() || !formData.message.trim()) ? 'none' : 'auto', opacity: (!formData.sujet.trim() || !formData.message.trim()) ? 0.5 : 1 }}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                        >
                                          Envoyer via WhatsApp
                                        </a>
                                      );
                                    })()
                                  ) : (
                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-[#F25828] hover:bg-[#F25828]/90 text-white gap-2"
                                    >
                                        {isLoading ? 'Redirection...' : 'Envoyer via WhatsApp'}
                                    </Button>
                                  )}
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
