'use client'

import { useEffect, useState } from "react"
import { subscribeUser, unsubscribeUser, sendNotification } from '@/components/PushNotification/actions'
import { toast } from "sonner"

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
export async function subscribeToPushNotifications() {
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
    await subscribeUser(serializedSub)
    
    toast.success('Abonnement aux notifications réussi !')
    return true
  } catch (error) {
    console.error('Erreur lors de l\'abonnement:', error)
    toast.error('Erreur lors de l\'abonnement aux notifications')
    return false
  }
}

export async function unsubscribeFromPushNotifications() {
  try {
    console.log('Désabonnement des notifications...')
    
    const registration = await navigator.serviceWorker.ready
    const subscription = await registration.pushManager.getSubscription()
    
    if (subscription) {
      await subscription.unsubscribe()
      console.log('Désabonnement réussi')
    }
    
    await unsubscribeUser()
    toast.success('Désabonnement réussi')
    return true
  } catch (error) {
    console.error('Erreur lors du désabonnement:', error)
    toast.error('Erreur lors du désabonnement')
    return false
  }
}

export function PushNotificationManager() {
    const [isSupported, setIsSupported] = useState(false)
    const [subscription, setSubscription] = useState<PushSubscription | null>(null)
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showNotSubscribedMsg, setShowNotSubscribedMsg] = useState(true)
   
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
        } else {
          // Afficher le toast de demande d'abonnement
          showSubscriptionToast()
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
      toast('Recevez des notifications importantes !', {
        description: 'Restez informé des dernières actualités',
        action: {
          label: 'S\'abonner',
          onClick: async () => {
            const success = await subscribeToPushNotifications()
            if (success) {
              setSubscription(await navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()))
              setShowNotSubscribedMsg(false)
            }
          }
        },
        cancel: {
          label: 'Plus tard',
          onClick: () => console.log('Abonnement refusé')
        },
        duration: 10000, // 10 secondes
      })
    }
   
    async function subscribeToPush() {
      try {
        setIsLoading(true)
        const success = await subscribeToPushNotifications()
        if (success) {
          setSubscription(await navigator.serviceWorker.ready.then(reg => reg.pushManager.getSubscription()))
          setShowNotSubscribedMsg(false)
        }
      } finally {
        setIsLoading(false)
      }
    }
   
    async function unsubscribeFromPush() {
      try {
        setIsLoading(true)
        const success = await unsubscribeFromPushNotifications()
        if (success) {
          setSubscription(null)
          setShowNotSubscribedMsg(true)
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
   
    if (!isSupported) {
      return null // Ne rien afficher si pas supporté
    }
   
    return (
      <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Notifications Push</h3>
        {subscription ? (
          <div className="space-y-4">
            <p className="text-green-600 font-medium">
              ✅ Vous êtes abonné aux notifications push.
            </p>
            <button 
              onClick={unsubscribeFromPush}
              disabled={isLoading}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            >
              {isLoading ? 'Désabonnement...' : 'Se désabonner'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {showNotSubscribedMsg && (
              <p className="text-gray-600">
                Vous n'êtes pas abonné aux notifications push.
              </p>
            )}
            <button 
              onClick={subscribeToPush}
              disabled={isLoading}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
            >
              {isLoading ? 'Abonnement...' : 'S\'abonner'}
            </button>
          </div>
        )}
      </div>
    )
  }