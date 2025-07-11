const PointTransaction = require('../models/PointTransaction');
const Utilisateur = require('../models/Utilisateur');
const Notification = require('../models/Notification');
const notificationEventService = require('../services/notificationEventService');

const pointsController = {
  // Ajouter des points via QR code
  async addPointsByQRCode(req, res) {
    try {
      const { qrData, montant, magasin_id } = req.body;
      const operateur_id = req.user.id; // ID de l'opérateur connecté

      // Logique existante pour traiter le QR code et récupérer l'utilisateur
      // ... votre logique existante ...

      // Exemple de logique (à adapter selon votre implémentation)
      const utilisateur = await Utilisateur.findOne({
        where: { /* votre logique pour trouver l'utilisateur */ }
      });

      if (!utilisateur) {
        return res.status(404).json({
          success: false,
          error: 'Utilisateur non trouvé'
        });
      }

      // Calculer les points à ajouter (exemple: 1 point par euro)
      const pointsToAdd = Math.floor(montant);

      // Créer la transaction
      const transaction = await PointTransaction.create({
        client_id: utilisateur.id,
        magasin_id: magasin_id,
        points: pointsToAdd,
        type: 'GAIN',
        description: `Achat de ${montant}€ - ${pointsToAdd} points gagnés`,
        operateur_id: operateur_id
      });

      // Mettre à jour les points de l'utilisateur
      await utilisateur.update({
        points: utilisateur.points + pointsToAdd
      });

      // CRÉER AUTOMATIQUEMENT LA NOTIFICATION
      const notification = await Notification.create({
        utilisateur_id: utilisateur.id,
        titre: 'Points ajoutés !',
        message: `Félicitations ! Vous avez gagné ${pointsToAdd} points pour votre achat de ${montant}€.`,
        type_notification: 'REWARD',
        lien: `/transactions/${transaction.id}`,
        lue: false,
        date_envoi: new Date()
      });

      // Créer l'événement pour déclencher la notification push
      await notificationEventService.createEvent(
        notification.id,
        utilisateur.id,
        'NEW_NOTIFICATION'
      );

      res.status(200).json({
        success: true,
        message: 'Points ajoutés avec succès',
        data: {
          points_added: pointsToAdd,
          new_balance: utilisateur.points + pointsToAdd,
          transaction: transaction,
          user: {
            id: utilisateur.id,
            nom: utilisateur.nom,
            prenom: utilisateur.prenom
          }
        }
      });

    } catch (error) {
      console.error('Erreur lors de l\'ajout des points:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'ajout des points'
      });
    }
  },

  // Ajouter des points via SKU
  async addPointsBySKU(req, res) {
    try {
      const { sku, montant, magasin_id } = req.body;
      const operateur_id = req.user.id;

      // Trouver l'utilisateur par SKU
      const utilisateur = await Utilisateur.findOne({
        where: { sku: sku }
      });

      if (!utilisateur) {
        return res.status(404).json({
          success: false,
          error: 'Utilisateur non trouvé avec ce SKU',
          error_code: 'USER_NOT_FOUND'
        });
      }

      const pointsToAdd = Math.floor(montant);

      // Créer la transaction
      const transaction = await PointTransaction.create({
        client_id: utilisateur.id,
        magasin_id: magasin_id,
        points: pointsToAdd,
        type: 'GAIN',
        description: `Achat de ${montant}€ - ${pointsToAdd} points gagnés`,
        operateur_id: operateur_id
      });

      // Mettre à jour les points
      await utilisateur.update({
        points: utilisateur.points + pointsToAdd
      });

      // CRÉER AUTOMATIQUEMENT LA NOTIFICATION
      const notification = await Notification.create({
        utilisateur_id: utilisateur.id,
        titre: 'Points ajoutés !',
        message: `Félicitations ! Vous avez gagné ${pointsToAdd} points pour votre achat de ${montant}€.`,
        type_notification: 'REWARD',
        lien: `/transactions/${transaction.id}`,
        lue: false,
        date_envoi: new Date()
      });

      // Créer l'événement pour déclencher la notification push
      await notificationEventService.createEvent(
        notification.id,
        utilisateur.id,
        'NEW_NOTIFICATION'
      );

      res.status(200).json({
        success: true,
        message: 'Points ajoutés avec succès',
        data: {
          points_added: pointsToAdd,
          new_balance: utilisateur.points + pointsToAdd,
          transaction: transaction,
          user: {
            id: utilisateur.id,
            nom: utilisateur.nom,
            prenom: utilisateur.prenom
          }
        }
      });

    } catch (error) {
      console.error('Erreur lors de l\'ajout des points:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de l\'ajout des points'
      });
    }
  },

  // Retirer des points via SKU
  async removePointsBySKU(req, res) {
    try {
      const { sku, points, magasin_id, raison } = req.body;
      const operateur_id = req.user.id;

      const utilisateur = await Utilisateur.findOne({
        where: { sku: sku }
      });

      if (!utilisateur) {
        return res.status(404).json({
          success: false,
          error: 'Utilisateur non trouvé avec ce SKU',
          error_code: 'USER_NOT_FOUND'
        });
      }

      if (utilisateur.points < points) {
        return res.status(400).json({
          success: false,
          error: 'Solde de points insuffisant',
          error_code: 'INSUFFICIENT_POINTS'
        });
      }

      // Créer la transaction de retrait
      const transaction = await PointTransaction.create({
        client_id: utilisateur.id,
        magasin_id: magasin_id,
        points: -points, // Points négatifs pour le retrait
        type: 'UTILISATION',
        description: raison || 'Retrait de points',
        operateur_id: operateur_id
      });

      // Mettre à jour les points
      await utilisateur.update({
        points: utilisateur.points - points
      });

      // CRÉER AUTOMATIQUEMENT LA NOTIFICATION
      const notification = await Notification.create({
        utilisateur_id: utilisateur.id,
        titre: 'Points retirés',
        message: `${points} points ont été retirés de votre compte. Raison: ${raison || 'Retrait de points'}`,
        type_notification: 'TRANSACTION',
        lien: `/transactions/${transaction.id}`,
        lue: false,
        date_envoi: new Date()
      });

      // Créer l'événement pour déclencher la notification push
      await notificationEventService.createEvent(
        notification.id,
        utilisateur.id,
        'NEW_NOTIFICATION'
      );

      res.status(200).json({
        success: true,
        message: 'Points retirés avec succès',
        data: {
          points_removed: points,
          new_balance: utilisateur.points - points,
          transaction: transaction,
          user: {
            id: utilisateur.id,
            nom: utilisateur.nom,
            prenom: utilisateur.prenom
          }
        }
      });

    } catch (error) {
      console.error('Erreur lors du retrait des points:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors du retrait des points'
      });
    }
  },

  // Obtenir le solde de points d'un utilisateur
  async getUserPoints(req, res) {
    try {
      const { userId } = req.params;

      const utilisateur = await Utilisateur.findByPk(userId);
      if (!utilisateur) {
        return res.status(404).json({
          success: false,
          error: 'Utilisateur non trouvé'
        });
      }

      res.status(200).json({
        success: true,
        totalPoints: utilisateur.points
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des points:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des points'
      });
    }
  },

  // Obtenir l'historique des transactions d'un utilisateur
  async getUserTransactions(req, res) {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const transactions = await PointTransaction.findAndCountAll({
        where: { client_id: userId },
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: (parseInt(page) - 1) * parseInt(limit),
        include: [{
          model: require('../models/Magasin'),
          as: 'magasin',
          attributes: ['id', 'nom']
        }]
      });

      res.status(200).json({
        success: true,
        transactions: transactions.rows,
        total: transactions.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(transactions.count / parseInt(limit))
      });

    } catch (error) {
      console.error('Erreur lors de la récupération des transactions:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur lors de la récupération des transactions'
      });
    }
  }
};

module.exports = pointsController; 