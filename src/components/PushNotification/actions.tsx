'use server'
 
import webpush from 'web-push'
import { pushSubscriptionApi } from '@/services/push-subscription.api'
 
webpush.setVapidDetails(
  'mailto:ferdinandtokoss@gmail.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)
 
let subscription: PushSubscription | null = null
 
export async function subscribeUser(sub: PushSubscription, userId?: number) {
  try {
    subscription = sub
    
    // Extraire les informations nécessaires de la subscription
    const subscriptionData = {
      utilisateur_id: userId || 0, // Si pas d'userId, on utilise 0 (à adapter selon votre logique)
      endpoint: sub.endpoint,
      p256dh: (sub as any).keys?.p256dh || (sub as any).p256dh,
      auth: (sub as any).keys?.auth || (sub as any).auth,
      user_agent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      device_type: getDeviceType(),
      is_active: true
    }
    
    // Sauvegarder en base de données
    await pushSubscriptionApi.saveSubscription(subscriptionData)
    
    console.log('Subscription sauvegardée en base de données:', subscriptionData)
    return { success: true }
  } catch (error) {
    console.error('Erreur lors de la sauvegarde de la subscription:', error)
    return { success: false, error: 'Erreur lors de la sauvegarde' }
  }
}
 
// Fonction pour déterminer le type d'appareil
function getDeviceType(): 'mobile' | 'desktop' | 'tablet' {
  if (typeof window === 'undefined') return 'desktop'
  
  const userAgent = window.navigator.userAgent.toLowerCase()
  
  if (/mobile|android|iphone|ipad|phone/i.test(userAgent)) {
    return 'mobile'
  }
  
  if (/tablet|ipad/i.test(userAgent)) {
    return 'tablet'
  }
  
  return 'desktop'
}

export async function unsubscribeUser(userId?: number) {
  try {
    subscription = null
    
    // Si on a un userId, on peut désactiver toutes ses subscriptions
    if (userId) {
      const userSubscriptions = await pushSubscriptionApi.getUserSubscriptions(userId)
      
      // Désactiver toutes les subscriptions de l'utilisateur
      for (const sub of userSubscriptions) {
        if (sub.is_active) {
          await pushSubscriptionApi.deactivateSubscription(sub.id)
        }
      }
      
      console.log('Toutes les subscriptions de l\'utilisateur désactivées')
    }
    
    return { success: true }
  } catch (error) {
    console.error('Erreur lors du désabonnement:', error)
    return { success: false, error: 'Erreur lors du désabonnement' }
  }
}
 
export async function sendNotification(message: string) {
  if (!subscription) {
    throw new Error('No subscription available')
  }
 
  try {
    // Ensure the subscription object matches the expected type for web-push
    const formattedSubscription = {
      endpoint: subscription.endpoint,
      keys: (subscription as any).keys || {
        p256dh: (subscription as any).p256dh,
        auth: (subscription as any).auth,
      },
    };

    await webpush.sendNotification(
      formattedSubscription,
      JSON.stringify({
        title: 'Test Notification',
        body: message,
        icon: '/icon.png',
      })
    )
    return { success: true }
  } catch (error) {
    console.error('Error sending push notification:', error)
    return { success: false, error: 'Failed to send notification' }
  }
}