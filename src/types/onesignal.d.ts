// types/onesignal.d.ts

interface OneSignal {
    push(callback: () => void): void;
    getUserId(callback: (playerId: string | null) => void): void;
    // Ajoute ici d'autres méthodes si besoin
  }
  
  interface Window {
    OneSignal?: OneSignal;
  }
  