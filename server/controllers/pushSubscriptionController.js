const PushSubscription = require('../models/PushSubscription');
const webpush = require('web-push');

// Configuration VAPID
webpush.setVapidDetails(
  'mailto:ferdinandtokoss@gmail.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const pushSubscriptionController = {
  // Sauvegarder une nouvelle subscription
  async saveSubscription(req, res) {
    try {
      const { utilisateur_id, endpoint, p256dh, auth, user_agent, device_type } = req.body;

      // Vérifier si une subscription existe déjà pour cet utilisateur et cet endpoint
      const existingSubscription = await PushSubscription.findOne({
        where: {
          utilisateur_id,
          endpoint,
          is_active: true
        }
      });

      if (existingSubscription) {
        // Mettre à jour la subscription existante
        await existingSubscription.update({
          p256dh,
          auth,
          user_agent,
          device_type,
          is_active: true
        });

        return res.status(200).json({
          success: true,
          message: 'Subscription mise à jour',
          subscription: existingSubscription
        });
      }

      // Créer une nouvelle subscription
      const subscription = await PushSubscription.create({
        utilisateur_id,
        endpoint,
        p256dh,
        auth,
        user_agent,
        device_type,
        is_active: true
      });

      res.status(201).json({
        success: true,
        message: 'Subscription créée avec succès',
        subscription
      });
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la subscription:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la sauvegarde de la subscription'
      });
    }
  },

  // Récupérer les subscriptions d'un utilisateur
  async getUserSubscriptions(req, res) {
    try {
      const { userId } = req.params;

      const subscriptions = await PushSubscription.findAll({
        where: {
          utilisateur_id: userId,
          is_active: true
        },
        include: [{
          model: require('../models/Utilisateur'),
          as: 'utilisateur',
          attributes: ['id', 'nom', 'email']
        }]
      });

      res.status(200).json({
        success: true,
        subscriptions
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des subscriptions:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des subscriptions'
      });
    }
  },

  // Supprimer une subscription
  async deleteSubscription(req, res) {
    try {
      const { id } = req.params;

      const subscription = await PushSubscription.findByPk(id);
      if (!subscription) {
        return res.status(404).json({
          success: false,
          error: 'Subscription non trouvée'
        });
      }

      await subscription.destroy();

      res.status(200).json({
        success: true,
        message: 'Subscription supprimée avec succès'
      });
    } catch (error) {
      console.error('Erreur lors de la suppression de la subscription:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la suppression de la subscription'
      });
    }
  },

  // Désactiver une subscription (soft delete)
  async deactivateSubscription(req, res) {
    try {
      const { id } = req.params;

      const subscription = await PushSubscription.findByPk(id);
      if (!subscription) {
        return res.status(404).json({
          success: false,
          error: 'Subscription non trouvée'
        });
      }

      await subscription.update({ is_active: false });

      res.status(200).json({
        success: true,
        message: 'Subscription désactivée avec succès'
      });
    } catch (error) {
      console.error('Erreur lors de la désactivation de la subscription:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la désactivation de la subscription'
      });
    }
  },

  // Envoyer une notification à un utilisateur spécifique
  async sendNotificationToUser(req, res) {
    try {
      const { userId, notification } = req.body;

      if (!userId || !notification) {
        return res.status(400).json({
          success: false,
          error: 'userId et notification requis'
        });
      }

      // Récupérer toutes les subscriptions actives de l'utilisateur
      const subscriptions = await PushSubscription.findAll({
        where: {
          utilisateur_id: userId,
          is_active: true
        }
      });

      if (subscriptions.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Aucune subscription active trouvée pour cet utilisateur'
        });
      }

      // Envoyer la notification à toutes les subscriptions actives
      const results = [];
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
            JSON.stringify({
              title: notification.title,
              body: notification.body,
              icon: notification.icon || '/images/logoMaduka.png',
              url: notification.url,
              data: notification.data || {}
            })
          );

          results.push({ subscriptionId: subscription.id, success: true });
        } catch (error) {
          console.error(`Erreur lors de l'envoi à la subscription ${subscription.id}:`, error);
          
          // Si l'erreur indique que la subscription n'est plus valide, la désactiver
          if (error.statusCode === 410) {
            await subscription.update({ is_active: false });
          }
          
          results.push({ subscriptionId: subscription.id, success: false, error: error.message });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const totalCount = results.length;

      res.status(200).json({
        success: true,
        message: `Notification envoyée à ${successCount}/${totalCount} appareils`,
        results
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'envoi de la notification'
      });
    }
  },

  // Envoyer une notification à tous les utilisateurs abonnés
  async sendNotificationToAll(req, res) {
    try {
      const { notification } = req.body;

      if (!notification) {
        return res.status(400).json({
          success: false,
          error: 'notification requis'
        });
      }

      // Récupérer toutes les subscriptions actives
      const subscriptions = await PushSubscription.findAll({
        where: { is_active: true }
      });

      if (subscriptions.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Aucune subscription active trouvée'
        });
      }

      // Envoyer la notification à toutes les subscriptions actives
      const results = [];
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
            JSON.stringify({
              title: notification.title,
              body: notification.body,
              icon: notification.icon || '/images/logoMaduka.png',
              url: notification.url,
              data: notification.data || {}
            })
          );

          results.push({ subscriptionId: subscription.id, success: true });
        } catch (error) {
          console.error(`Erreur lors de l'envoi à la subscription ${subscription.id}:`, error);
          
          // Si l'erreur indique que la subscription n'est plus valide, la désactiver
          if (error.statusCode === 410) {
            await subscription.update({ is_active: false });
          }
          
          results.push({ subscriptionId: subscription.id, success: false, error: error.message });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const totalCount = results.length;

      res.status(200).json({
        success: true,
        message: `Notification envoyée à ${successCount}/${totalCount} appareils`,
        results
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'envoi de la notification'
      });
    }
  },

  // Nettoyer les subscriptions invalides
  async cleanupInvalidSubscriptions(req, res) {
    try {
      const subscriptions = await PushSubscription.findAll({
        where: { is_active: true }
      });

      let cleanedCount = 0;
      for (const subscription of subscriptions) {
        try {
          const pushSubscription = {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth
            }
          };

          // Tester la subscription avec une notification vide
          await webpush.sendNotification(pushSubscription, '');
        } catch (error) {
          if (error.statusCode === 410) {
            await subscription.update({ is_active: false });
            cleanedCount++;
          }
        }
      }

      res.status(200).json({
        success: true,
        message: `${cleanedCount} subscriptions invalides nettoyées`
      });
    } catch (error) {
      console.error('Erreur lors du nettoyage des subscriptions:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors du nettoyage des subscriptions'
      });
    }
  }
};

module.exports = pushSubscriptionController; 