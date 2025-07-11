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
//     const { utilisateur_id, endpoint, p256dh, auth, user_agent, device_type } = body

//     // Sauvegarder la subscription en base de données
//     const subscription = await pushSubscriptionApi.saveSubscription({
//       utilisateur_id,
//       endpoint,
//       p256dh,
//       auth,
//       user_agent,
//       device_type
//     })

//     return NextResponse.json({ success: true, subscription })
//   } catch (error) {
//     console.error('Erreur lors de la sauvegarde de la subscription:', error)
//     return NextResponse.json(
//       { success: false, error: 'Erreur lors de la sauvegarde' },
//       { status: 500 }
//     )
//   }
// }

// export async function GET(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url)
//     const userId = searchParams.get('userId')

//     if (!userId) {
//       return NextResponse.json(
//         { success: false, error: 'userId requis' },
//         { status: 400 }
//       )
//     }

//     const subscriptions = await pushSubscriptionApi.getUserSubscriptions(parseInt(userId))
//     return NextResponse.json({ success: true, subscriptions })
//   } catch (error) {
//     console.error('Erreur lors de la récupération des subscriptions:', error)
//     return NextResponse.json(
//       { success: false, error: 'Erreur lors de la récupération' },
//       { status: 500 }
//     )
//   }
// } 