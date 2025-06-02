import { useState, useEffect } from "react";
import axios from "axios";
import {API_URL} from "@/lib/axios-config"; // Assure-toi que cette importation est correcte
const useUser = () => {
  const [user, setUser] = useState(null); // Stocke les informations de l'utilisateur
  const [loading, setLoading] = useState(true); // Indique si les données sont en cours de chargement
  const [error, setError] = useState<string | null>(null); // Stocke les erreurs éventuelles

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("authToken"); // Récupère le token depuis le localStorage

      if (!token) {
        setLoading(false);
        setError("Aucun token trouvé");
        return;
      }

      try {
        // Envoie une requête à l'API pour récupérer les informations de l'utilisateur
        const response = await axios.get(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 200) {
          setUser(response.data.user); // Stocke les informations de l'utilisateur
        } else {
          setError("Impossible de récupérer les informations de l'utilisateur");
        }
      } catch (err) {
        console.error("Erreur lors de la récupération des informations :", err);
        setError("Erreur lors de la récupération des informations");
      } finally {
        setLoading(false); // Arrête le chargement
      }
    };

    fetchUser();
  }, []);

  return { user, loading, error };
};

export default useUser;