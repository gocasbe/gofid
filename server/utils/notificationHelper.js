const Notification = require('../models/Notification');
const notificationEventService = require('../services/notificationEventService');

/**
 * Fonction utilitaire pour créer automatiquement une notification
 * @param {Object} params - Paramètres de la notification
 * @param {number} params.utilisateur_id - ID de l'utilisateur
 * @param {string} params.titre - Titre de la notification
 * @param {string} params.message - Message de la notification
 * @param {string} params.type_notification - Type de notification (SYSTEM, STORE, REWARD, TRANSACTION)
 * @param {string} params.lien - Lien optionnel
 * @param {boolean} params.sendPush - Si true, envoie une notification push (défaut: true)
 * @returns {Promise<Object>} - La notification créée
 */
async function createNotification(params) {
  try {
    const {
      utilisateur_id,
      titre,
      message,
      type_notification,
      lien = null,
      sendPush = true
    } = params;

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

    // Si sendPush est true, créer l'événement pour déclencher la notification push
    if (sendPush) {
      await notificationEventService.createEvent(
        notification.id,
        utilisateur_id,
        'NEW_NOTIFICATION'
      );
    }

    console.log(`📧 Notification créée pour l'utilisateur ${utilisateur_id}: ${titre}`);
    return notification;

  } catch (error) {
    console.error('❌ Erreur lors de la création de la notification:', error);
    throw error;
  }
}

/**
 * Créer une notification de points ajoutés
 */
async function createPointsAddedNotification(utilisateur_id, points, montant, transaction_id) {
  return await createNotification({
    utilisateur_id,
    titre: 'Points ajoutés !',
    message: `Félicitations ! Vous avez gagné ${points} points pour votre achat de ${montant}€.`,
    type_notification: 'REWARD',
    lien: `/transactions/${transaction_id}`
  });
}

/**
 * Créer une notification de points retirés
 */
async function createPointsRemovedNotification(utilisateur_id, points, raison, transaction_id) {
  return await createNotification({
    utilisateur_id,
    titre: 'Points retirés',
    message: `${points} points ont été retirés de votre compte. Raison: ${raison || 'Retrait de points'}`,
    type_notification: 'TRANSACTION',
    lien: `/transactions/${transaction_id}`
  });
}

/**
 * Créer une notification de nouvelle transaction
 */
async function createTransactionNotification(utilisateur_id, montant, transaction_id) {
  return await createNotification({
    utilisateur_id,
    titre: 'Nouvelle transaction',
    message: `Votre transaction de ${montant}€ a été enregistrée avec succès.`,
    type_notification: 'TRANSACTION',
    lien: `/transactions/${transaction_id}`
  });
}

/**
 * Créer une notification de transaction annulée
 */
async function createTransactionCancelledNotification(utilisateur_id, montant, transaction_id) {
  return await createNotification({
    utilisateur_id,
    titre: 'Transaction annulée',
    message: `Votre transaction de ${montant}€ a été annulée.`,
    type_notification: 'TRANSACTION',
    lien: `/transactions/${transaction_id}`
  });
}

/**
 * Créer une notification système
 */
async function createSystemNotification(utilisateur_id, titre, message, lien = null) {
  return await createNotification({
    utilisateur_id,
    titre,
    message,
    type_notification: 'SYSTEM',
    lien
  });
}

/**
 * Créer une notification de magasin
 */
async function createStoreNotification(utilisateur_id, titre, message, lien = null) {
  return await createNotification({
    utilisateur_id,
    titre,
    message,
    type_notification: 'STORE',
    lien
  });
}

module.exports = {
  createNotification,
  createPointsAddedNotification,
  createPointsRemovedNotification,
  createTransactionNotification,
  createTransactionCancelledNotification,
  createSystemNotification,
  createStoreNotification
}; 