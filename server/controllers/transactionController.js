const Transaction = require('../models/Transaction');
const Utilisateur = require('../models/Utilisateur');
const Notification = require('../models/Notification');
const notificationEventService = require('../services/notificationEventService');

const transactionController = {
  // Créer une nouvelle transaction
  async createTransaction(req, res) {
    try {
      const { utilisateur_id, montant, magasin_id, description } = req.body;
      const operateur_id = req.user.id;

      // Créer la transaction
      const transaction = await Transaction.create({
        utilisateur_id,
        montant,
        magasin_id,
        description,
        operateur_id,
        statut: 'COMPLETEE'
      });

      // CRÉER AUTOMATIQUEMENT LA NOTIFICATION
      const notification = await Notification.create({
        utilisateur_id: utilisateur_id,
        titre: 'Nouvelle transaction',
        message: `Votre transaction de ${montant}€ a été enregistrée avec succès.`,
        type_notification: 'TRANSACTION',
        lien: `/transactions/${transaction.id}`,
        lue: false,
        date_envoi: new Date()
      });

      // Créer l'événement pour déclencher la notification push
      await notificationEventService.createEvent(
        notification.id,
        utilisateur_id,
        'NEW_NOTIFICATION'
      );

      res.status(201).json({
        success: true,
        message: 'Transaction créée avec succès',
        transaction
      });

    } catch (error) {
      console.error('Erreur lors de la création de la transaction:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la création de la transaction'
      });
    }
  },

  // Annuler une transaction
  async cancelTransaction(req, res) {
    try {
      const { id } = req.params;
      const operateur_id = req.user.id;

      const transaction = await Transaction.findByPk(id);
      if (!transaction) {
        return res.status(404).json({
          success: false,
          error: 'Transaction non trouvée'
        });
      }

      // Annuler la transaction
      await transaction.update({
        statut: 'ANNULEE',
        operateur_annulation_id: operateur_id,
        date_annulation: new Date()
      });

      // CRÉER AUTOMATIQUEMENT LA NOTIFICATION
      const notification = await Notification.create({
        utilisateur_id: transaction.utilisateur_id,
        titre: 'Transaction annulée',
        message: `Votre transaction de ${transaction.montant}€ a été annulée.`,
        type_notification: 'TRANSACTION',
        lien: `/transactions/${transaction.id}`,
        lue: false,
        date_envoi: new Date()
      });

      // Créer l'événement pour déclencher la notification push
      await notificationEventService.createEvent(
        notification.id,
        transaction.utilisateur_id,
        'NEW_NOTIFICATION'
      );

      res.status(200).json({
        success: true,
        message: 'Transaction annulée avec succès',
        transaction
      });

    } catch (error) {
      console.error('Erreur lors de l\'annulation de la transaction:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'annulation de la transaction'
      });
    }
  }
};

module.exports = transactionController; 