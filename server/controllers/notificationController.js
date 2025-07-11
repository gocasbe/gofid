const Notification = require('../models/Notification');
const notificationEventService = require('../services/notificationEventService');

const notificationController = {
  // Créer une nouvelle notification
  async createNotification(req, res) {
    try {
      const { utilisateur_id, titre, message, type_notification, lien } = req.body;

      // Créer la notification
      const notification = await Notification.create({
        utilisateur_id,
        titre,
        message,
        type_notification,
        lien,
        lue: false,
        date_envoi: new Date()
      });

      // L'événement sera automatiquement créé par le trigger MySQL
      // Mais on peut aussi le créer manuellement pour être sûr
      await notificationEventService.createEvent(
        notification.id,
        utilisateur_id,
        'NEW_NOTIFICATION'
      );

      res.status(201).json({
        success: true,
        message: 'Notification créée avec succès',
        notification
      });
    } catch (error) {
      console.error('Erreur lors de la création de la notification:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la création de la notification'
      });
    }
  },

  // Marquer une notification comme lue
  async markAsRead(req, res) {
    try {
      const { id } = req.params;

      const notification = await Notification.findByPk(id);
      if (!notification) {
        return res.status(404).json({
          success: false,
          error: 'Notification non trouvée'
        });
      }

      await notification.update({
        lue: true,
        date_lecture: new Date()
      });

      // L'événement sera automatiquement créé par le trigger MySQL
      await notificationEventService.createEvent(
        notification.id,
        notification.utilisateur_id,
        'NOTIFICATION_READ'
      );

      res.status(200).json({
        success: true,
        message: 'Notification marquée comme lue',
        notification
      });
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la notification:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la mise à jour de la notification'
      });
    }
  },

  // Créer une notification pour tous les utilisateurs (broadcast)
  async createBroadcastNotification(req, res) {
    try {
      const { titre, message, type_notification, lien } = req.body;

      // Récupérer tous les utilisateurs actifs
      const Utilisateur = require('../models/Utilisateur');
      const utilisateurs = await Utilisateur.findAll({
        where: { is_active: true }
      });

      const notifications = [];
      for (const utilisateur of utilisateurs) {
        const notification = await Notification.create({
          utilisateur_id: utilisateur.id,
          titre,
          message,
          type_notification,
          lien,
          lue: false,
          date_envoi: new Date()
        });

        notifications.push(notification);

        // Créer l'événement pour chaque utilisateur
        await notificationEventService.createEvent(
          notification.id,
          utilisateur.id,
          'NEW_NOTIFICATION'
        );
      }

      res.status(201).json({
        success: true,
        message: `Notification envoyée à ${notifications.length} utilisateurs`,
        count: notifications.length
      });
    } catch (error) {
      console.error('Erreur lors de la création de la notification broadcast:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la création de la notification broadcast'
      });
    }
  },

  // Récupérer les notifications d'un utilisateur
  async getUserNotifications(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20, unreadOnly = false } = req.query;

      const whereClause = {
        utilisateur_id: userId
      };

      if (unreadOnly === 'true') {
        whereClause.lue = false;
      }

      const notifications = await Notification.findAndCountAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit)
      });

      res.status(200).json({
        success: true,
        notifications: notifications.rows,
        total: notifications.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(notifications.count / parseInt(limit))
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des notifications'
      });
    }
  }
};

module.exports = notificationController; 