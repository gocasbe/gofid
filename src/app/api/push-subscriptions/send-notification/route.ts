// import { NextRequest, NextResponse } from 'next/server'
// import webpush from 'web-push'
// import { pushSubscriptionApi } from '@/services/push-subscription.api'

// // Configuration VAPID
// webpush.setVapidDetails(
//   'mailto:ferdinandtokoss@gmail.com',
//   process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
//   process.env.VAPID_PRIVATE_KEY!
// )

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json()
//     const { userId, notification } = body

//     if (!userId || !notification) {
//       return NextResponse.json(
//         { success: false, error: 'userId et notification requis' },
//         { status: 400 }
//       )
//     }

//     // Récupérer toutes les subscriptions actives de l'utilisateur
//     const userSubscriptions = await pushSubscriptionApi.getUserSubscriptions(userId)
//     const activeSubscriptions = userSubscriptions.filter(sub => sub.is_active)

//     if (activeSubscriptions.length === 0) {
//       return NextResponse.json(
//         { success: false, error: 'Aucune subscription active trouvée' },
//         { status: 404 }
//       )
//     }

//     // Envoyer la notification à toutes les subscriptions actives
//     const results = []
//     for (const subscription of activeSubscriptions) {
//       try {
//         const pushSubscription = {
//           endpoint: subscription.endpoint,
//           keys: {
//             p256dh: subscription.p256dh,
//             auth: subscription.auth
//           }
//         }

//         await webpush.sendNotification(
//           pushSubscription,
//           JSON.stringify({
//             title: notification.title,
//             body: notification.body,
//             icon: notification.icon || '/images/logoMaduka.png',
//             url: notification.url,
//             data: notification.data || {}
//           })
//         )

//         results.push({ subscriptionId: subscription.id, success: true })
//       } catch (error) {
//         console.error(`Erreur lors de l'envoi à la subscription ${subscription.id}:`, error)
//         results.push({ subscriptionId: subscription.id, success: false, error: error.message })
//       }
//     }

//     const successCount = results.filter(r => r.success).length
//     const totalCount = results.length

//     return NextResponse.json({
//       success: true,
//       message: `Notification envoyée à ${successCount}/${totalCount} appareils`,
//       results
//     })
//   } catch (error) {
//     console.error('Erreur lors de l\'envoi de la notification:', error)
//     return NextResponse.json(
//       { success: false, error: 'Erreur lors de l\'envoi de la notification' },
//       { status: 500 }
//     )
//   }
// } 