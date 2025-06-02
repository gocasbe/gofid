// import { useEffect } from "react";
// import { useRouter } from "next/navigation";
// import axios from "axios";

// const url = process.env.BACKEND_URL || "http://localhost:5000"; // Ensure the correct environment variable is used
// interface UseAutoLoginProps {
//   path?: string;
// }

// hooks/useAutoLogin.ts


"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import {API_URL} from "@/lib/axios-config"; // Assure-toi que cette importation est correcte

 
const url = process.env.NEXT_PUBLIC_BACKEND_URL; // Assure-toi que cette variable est bien définie dans .env

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  type_utilisateur: string;
  photo_profil: string | null;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UseAutoLoginProps {
  path?: string;
}

export function useAutoLogin({ path = "/dashboard" }: UseAutoLoginProps = {}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
     const token = localStorage.getItem("authToken");
    //   if (!token) {
    //     // Si aucun token n'est présent, rediriger vers la page de connexion
    //     router.push("/login");
    //     return;
    //   }

      try {
        // Vérifier si le token est valide
        const response = await axios.get(`${url}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200) {
          console.log("Utilisateur connecté profil:", response.data.user);
          // Si le token est valide, rediriger vers le tableau de bord
          setUser(response.data.user);
          setLoading(false);
          router.push(path);
       
        }
      } catch (error) {
        console.error("Erreur lors de la vérification du token :", error);
        localStorage.removeItem("authToken");
        router.push("/login");
      }
      finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router, path]);

  return { user, loading };
}

// export function useCheckAuth({ path = "/dashboard" }: UseAutoLoginProps = {}) {
//   const router = useRouter();

  
//   useEffect(() => {
//     const checkAuth = async () => {
//       const token = localStorage.getItem("authToken");
//       if (!token) {
//         router.push("/login");
//         return;
//       }

//       try {
//         const response = await axios.get(`${url}/api/auth/me`, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         });

//         if (response.status === 200) {
//           console.log("Utilisateur connecté :", response.data.user);
//           router.push(path);
//         } else {
//           localStorage.removeItem("authToken");
//           router.push("/login");
//         }
//       } catch (error) {
//         console.error("Erreur lors de la vérification du token :", error);
//         localStorage.removeItem("authToken");
//         router.push("/login");
//       }
//     };

//     if (typeof window !== "undefined") {
//       checkAuth();
//     }
//   }, [path, router]);
// }
