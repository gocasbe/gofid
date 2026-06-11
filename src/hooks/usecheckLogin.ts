import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getHomeForRole,
  getLastRoute,
  getToken,
  saveSession,
  verifyStoredSession,
} from "@/lib/session";

interface UseAutoLoginProps {
  path?: string;
  redirectToPath?: boolean;
}
export default function useAutoLogin({
  path = "/dashboard",
  redirectToPath = false,
}: UseAutoLoginProps = {}) {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const token = getToken();
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const session = await verifyStoredSession();
        if (!session?.user) {
          clearSession();
          router.push("/login");
          return;
        }

        saveSession(token, session.user);

        if (redirectToPath) {
          router.replace(path || getLastRoute() || getHomeForRole(session.user.type_utilisateur));
        }
      } catch {
        clearSession();
        router.push("/login");
      }
    };

    checkAuth();
  }, [path, redirectToPath, router]);
}
