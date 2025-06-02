import { useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import {API_URL} from "@/lib/axios-config"; // Assure-toi que cette importation est correcte
const url = API_URL;
interface UseAutoLoginProps {
  path?: string;
}
export default function useAutoLogin({
  path = "/dashboard",
}: UseAutoLoginProps = {}) {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        // Si aucun token n'est présent, rediriger vers la page de connexion
        router.push("/login");
        return;
      }

      // try {
      //   // Vérifier si le token est valide
      //   const response = await axios.get(`${url}/api/auth/me`, {
      //     headers: {
      //       Authorization: `Bearer ${token}`,
      //     },
      //   });
      //   if (response.status === 200) {
      //     console.log("Utilisateur connecté :", response.data.user);
      //     // Si le token est valide, rediriger vers le tableau de bord
      //     router.push(path);
      //   } else {
      //     // Si le token est invalide, rediriger vers la page de connexion
      //     localStorage.removeItem("authToken");
      //     router.push("/login");
      //   }
      // } catch (error) {
      //   console.error("Erreur lors de la vérification du token :", error);
      //   localStorage.removeItem("authToken");
      //   router.push("/login");
      // }
    };

    checkAuth();
  }, [router]);
}