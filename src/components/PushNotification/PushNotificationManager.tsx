'use client'

import { useEffect, useState } from "react"
import { subscribeUser, unsubscribeUser, sendNotification } from '@/components/PushNotification/actions'
import { toast } from "sonner"
import { useAuth } from '@/hooks/useAuth'

export function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

// Fonctions exportées pour l'abonnement et désabonnement
export async function subscribeToPushNotifications(userId?: number) {
  try {
    console.log('Demande d\'abonnement aux notifications...')
    
    // Vérifier les permissions
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      toast.error('Permission refusée pour les notifications')
      return false
    }
    
    const registration = await navigator.serviceWorker.ready
    console.log('Service worker prêt:', registration)
    
    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!vapidPublicKey) {
      toast.error('Clé VAPID publique manquante')
      return false
    }
    
    const sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    })
    
    console.log('Nouvelle subscription créée:', sub)
    
    const serializedSub = JSON.parse(JSON.stringify(sub))
    await subscribeUser(serializedSub, userId)
    
    toast.success('Abonnement aux notifications réussi !')
    return true
  } catch (error) {
    console.error('Erreur lors de l\'abonnement:', error)
    toast.error('Erreur lors de l\'abonnement aux notifications')
    return false
  }
}

export async function unsubscribeFromPushNotifications(userId?: number) {
  try {
    console.log('Désabonnement des notifications...')
    
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    
    if (subscription) {
      await subscription.unsubscribe()
      console.log('Désabonnement réussi')
    }
    
    await unsubscribeUser(userId)
    toast.success('Désabonnement réussi')
    return true
  } catch (error) {
    console.error('Erreur lors du désabonnement:', error)
    toast.error('Erreur lors du désabonnement')
    return false
  }
}

export function PushNotificationManager() {
    const { user } = useAuth()
    const [isSupported, setIsSupported] = useState(false)
    const [subscription, setSubscription] = useState<PushSubscription | null>(null)
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showNotSubscribedMsg, setShowNotSubscribedMsg] = useState(true)
    const [hasShownToast, setHasShownToast] = useState(false)
   
    useEffect(() => {
      console.log('Vérification du support des notifications push...')
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        console.log('Notifications push supportées')
        setIsSupported(true)
        registerServiceWorker()
      } else {
        console.log('Notifications push non supportées')
        setIsSupported(false)
      }
    }, [])
   
    async function registerServiceWorker() {
      try {
        console.log('Enregistrement du service worker...')
        
        // Vérifier si on est en HTTPS ou localhost
        const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost'
        if (!isSecure) {
          console.warn('Service Worker nécessite HTTPS ou localhost')
        }
        
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        })
        console.log('Service worker enregistré:', registration)
        
        const sub = await registration.pushManager.getSubscription()
        console.log('Subscription existante:', sub)
        setSubscription(sub)
        if (sub) {
          setShowNotSubscribedMsg(false)
          setHasShownToast(false) // Reset pour éviter les toasts
          console.log('Utilisateur déjà abonné - pas de toast de demande')
        } else {
          setHasShownToast(false) // Reset pour permettre un toast
          console.log('Utilisateur non abonné - toast de demande sera affiché par useEffect')
        }
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement du service worker:', error)
        
        // Gestion spécifique des erreurs SSL
        if (error instanceof Error && error.message.includes('SSL certificate')) {
          toast.error('Erreur SSL. Utilisez HTTP pour le développement local.')
        } else if (error instanceof Error && error.message.includes('SecurityError')) {
          toast.error('Erreur de sécurité. Vérifiez les permissions du navigateur.')
        } else {
          toast.error('Erreur lors de l\'enregistrement du service worker')
        }
      }
    }

    function showSubscriptionToast() {
      // Vérifier si l'utilisateur est déjà abonné avant d'afficher le toast
      if (subscription !== null) {
        console.log('Toast non affiché - utilisateur déjà abonné')
        setHasShownToast(false); // Reset pour permettre un nouveau toast si désabonnement
        return;
      }
      
      toast.custom((t) => (
        <div className="bg-white border-orange-200 rounded-2xl shadow-lg p-6 max-w-md">
          <div className="flex items-center mb-4 gap-3">
            <div className="bg-orange-100 text-orange-600 rounded-full p-2">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24">
                <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7v3.586l-.707.707A1 1 0 0 0 5 16h14a1 1 0 0 0 .707-1.707L19 12.586V9a7 7 0 0 0-7-7Zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3Z"/>
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-black">Notifications Push</h3>
              <p className="text-sm text-gray-500">Restez informé en temps réel</p>
            </div>
            <button
              onClick={() => toast.dismiss(t)}
              className="text-orange-300 hover:text-orange-500 transition-colors"
            >
              <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
              <svg width="20" height="20" fill="none" viewBox="0 0 20 20" className="text-orange-500">
                <path fill="currentColor" d="M10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2Zm.75 12.25h-1.5v-1.5h1.5v1.5Zm0-3h-1.5v-5h1.5v5Z"/>
              </svg>
              <span className="text-orange-700 text-sm">
                Vous n'êtes pas abonné aux notifications push.
              </span>
            </div>
            
            <button
              onClick={async () => {
                const success = await subscribeToPushNotifications(user?.id)
                if (success) {
                  const newSubscription = await navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription())
                  setSubscription(newSubscription)
                  setShowNotSubscribedMsg(false)
                  setHasShownToast(false) // Reset pour éviter les toasts futurs
                  toast.dismiss(t)
                  toast.success('Abonnement réussi !')
                  console.log('Abonnement effectué depuis le toast:', newSubscription)
                  
                  // Forcer la mise à jour de l'état après un court délai
                  setTimeout(() => {
                    console.log('État subscription après délai:', newSubscription)
                  }, 100)
                }
              }}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl shadow hover:from-orange-600 hover:to-orange-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading && (
                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"/>
                </svg>
              )}
              {isLoading ? 'Abonnement...' : "S'abonner"}
            </button>
            
            <div className="flex gap-2">
              <button
                onClick={() => toast.dismiss(t)}
                className="flex-1 px-4 py-2 text-gray-500 border-gray-500 border-[1px] rounded-lg hover:bg-orange-50 transition-colors"
              >
                Plus tard
              </button>
            </div>
            
            <div className="text-xs text-gray-500 text-center pt-2">
              <span>
                Recevez des alertes importantes et restez informé en temps réel.
              </span>
            </div>
          </div>
        </div>
      ), {
        duration: 15000, // 15 secondes
        position: 'top-right',
      })
    }
   
    async function subscribeToPush() {
      try {
        setIsLoading(true)
        const success = await subscribeToPushNotifications(user?.id)
        if (success) {
          const newSubscription = await navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription())
          setSubscription(newSubscription)
          setShowNotSubscribedMsg(false)
          console.log('Abonnement mis à jour:', newSubscription)
        }
      } finally {
        setIsLoading(false)
      }
    }
   
    async function unsubscribeFromPush() {
      try {
        setIsLoading(true)
        const success = await unsubscribeFromPushNotifications(user?.id)
        if (success) {
          setSubscription(null)
          setShowNotSubscribedMsg(true)
          setHasShownToast(false) // Reset pour permettre un nouveau toast
          console.log('Désabonnement effectué')
        }
      } finally {
        setIsLoading(false)
      }
    }
   
    async function sendTestNotification() {
      if (!subscription) {
        toast.error('Aucun abonnement actif')
        return
      }
      
      if (!message.trim()) {
        toast.error('Veuillez entrer un message')
        return
      }
      
      try {
        setIsLoading(true)
        console.log('Envoi de notification de test...')
        await sendNotification(message)
        toast.success(`Message envoyé : ${message}`)
        setMessage('')
      } catch (error) {
        console.error('Erreur lors de l\'envoi de la notification:', error)
        toast.error('Erreur lors de l\'envoi de la notification')
      } finally {
        setIsLoading(false)
      }
    }
   
    useEffect(() => {
      if (!isSupported) return;
      
      // Ne pas afficher le toast si l'utilisateur est déjà abonné
      if (subscription !== null) {
        console.log('Utilisateur déjà abonné, pas de toast de demande');
        setHasShownToast(false); // Reset pour permettre un nouveau toast si désabonnement
        return;
      }
      
      // Ne pas afficher le toast si on l'a déjà affiché récemment
      if (hasShownToast) {
        console.log('Toast déjà affiché récemment, pas de nouveau toast');
        return;
      }
      
      // Affiche le toast au montage si non abonné
      console.log('Affichage du toast de demande d\'abonnement');
      showSubscriptionToast();
      setHasShownToast(true);
      
      // Définir l'intervalle pour afficher toutes les 5 minutes si non abonné
      const interval = setInterval(() => {
        // Vérifier à nouveau si l'utilisateur s'est abonné entre temps
        if (subscription === null && !hasShownToast) {
          console.log('Vérification périodique - utilisateur non abonné, affichage du toast');
          showSubscriptionToast();
          setHasShownToast(true);
        } else {
          console.log('Vérification périodique - utilisateur déjà abonné ou toast déjà affiché');
        }
      }, 5 * 60 * 1000); // 5 minutes en ms

      return () => clearInterval(interval);
    }, [isSupported, subscription, hasShownToast]);

    if (!isSupported) {
      return null // Ne rien afficher si pas supporté
    }

    // Le composant ne rend plus rien car tout est géré par les toasts
    return null
  } 