const Notification = require('../models/Notification');
const NotificationEvent = require('../models/NotificationEvent');
const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');

// Configuration VAPID
webpush.setVapidDetails(
  'mailto:ferdinandtokoss@gmail.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

class NotificationEventService {
  constructor() {
    this.isProcessing = false;
    this.processingInterval = null;
  }

  // Démarrer le service de traitement
  start() {
    if (this.processingInterval) {
      return; // Déjà démarré
    }

    console.log('🚀 Démarrage du service de traitement des événements de notifications');
    
    // Traiter les événements toutes les 5 secondes
    this.processingInterval = setInterval(() => {
      this.processEvents();
    }, 5000);
  }

  // Arrêter le service
  stop() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
      console.log('⏹️ Arrêt du service de traitement des événements');
    }
  }

  // Traiter les événements non traités
  async processEvents() {
    if (this.isProcessing) {
      return; // Éviter les traitements simultanés
    }

    this.isProcessing = true;

    try {
      // Récupérer les événements non traités
      const events = await NotificationEvent.findAll({
        where: {
          processed: false
        },
        include: [{
          model: Notification,
          as: 'notification',
          attributes: ['id', 'titre', 'message', 'type_notification', 'lien']
        }],
        order: [['created_at', 'ASC']],
        limit: 10 // Traiter par lots de 10
      });

      for (const event of events) {
        await this.processEvent(event);
      }
    } catch (error) {
      console.error('❌ Erreur lors du traitement des événements:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // Traiter un événement spécifique
  async processEvent(event) {
    try {
      console.log(`📧 Traitement de l'événement ${event.event_type} pour l'utilisateur ${event.utilisateur_id}`);

      switch (event.event_type) {
        case 'NEW_NOTIFICATION':
          await this.sendPushNotification(event);
          break;
        
        case 'NOTIFICATION_READ':
          // Optionnel : envoyer une confirmation de lecture
          await this.handleNotificationRead(event);
          break;
        
        default:
          console.log(`⚠️ Type d'événement non géré: ${event.event_type}`);
      }

      // Marquer l'événement comme traité
      await event.update({
        processed: true,
        processed_at: new Date()
      });

    } catch (error) {
      console.error(`❌ Erreur lors du traitement de l'événement ${event.id}:`, error);
      
      // Marquer l'événement comme traité même en cas d'erreur pour éviter les boucles
      await event.update({
        processed: true,
        processed_at: new Date()
      });
    }
  }

  // Envoyer une notification push
  async sendPushNotification(event) {
    try {
      const notification = event.notification;
      
      // Récupérer les subscriptions actives de l'utilisateur
      const subscriptions = await PushSubscription.findAll({
        where: {
          utilisateur_id: event.utilisateur_id,
          is_active: true
        }
      });

      if (subscriptions.length === 0) {
        console.log(`📱 Aucune subscription active pour l'utilisateur ${event.utilisateur_id}`);
        return;
      }

      // Préparer le contenu de la notification
      const notificationData = {
        title: notification.titre,
        body: notification.message,
        icon: '/images/logoMaduka.png',
        url: notification.lien || '/notifications',
        data: {
          notificationId: notification.id,
          type: notification.type_notification,
          timestamp: new Date().toISOString()
        }
      };

      // Envoyer à toutes les subscriptions de l'utilisateur
      let successCount = 0;
      for (const subscription of subscriptions) {
        try {
          const pushSubscription = {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth
            }
          };

          await webpush.sendNotification(
            pushSubscription,
            JSON.stringify(notificationData)
          );

          successCount++;
          console.log(`✅ Notification envoyée à la subscription ${subscription.id}`);
        } catch (error) {
          console.error(`❌ Erreur lors de l'envoi à la subscription ${subscription.id}:`, error);
          
          // Si la subscription n'est plus valide, la désactiver
          if (error.statusCode === 410) {
            await subscription.update({ is_active: false });
            console.log(`🔒 Subscription ${subscription.id} désactivée (invalide)`);
          }
        }
      }

      console.log(`📤 Notification envoyée à ${successCount}/${subscriptions.length} appareils pour l'utilisateur ${event.utilisateur_id}`);

    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de la notification push:', error);
      throw error;
    }
  }

  // Gérer la lecture d'une notification
  async handleNotificationRead(event) {
    // Optionnel : logique pour gérer la lecture
    console.log(`📖 Notification ${event.notification_id} marquée comme lue par l'utilisateur ${event.utilisateur_id}`);
  }

  // Créer un événement manuellement (pour les tests)
  async createEvent(notificationId, utilisateurId, eventType) {
    try {
      const event = await NotificationEvent.create({
        notification_id: notificationId,
        utilisateur_id: utilisateurId,
        event_type: eventType
      });

      console.log(`📝 Événement créé: ${eventType} pour l'utilisateur ${utilisateurId}`);
      return event;
    } catch (error) {
      console.error('❌ Erreur lors de la création de l\'événement:', error);
      throw error;
    }
  }

  // Nettoyer les anciens événements traités (maintenance)
  async cleanupOldEvents(daysToKeep = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const deletedCount = await NotificationEvent.destroy({
        where: {
          processed: true,
          processed_at: {
            [require('sequelize').Op.lt]: cutoffDate
          }
        }
      });

      console.log(`🧹 ${deletedCount} anciens événements supprimés`);
    } catch (error) {
      console.error('❌ Erreur lors du nettoyage des événements:', error);
    }
  }
}

// Instance singleton
const notificationEventService = new NotificationEventService();

module.exports = notificationEventService; 