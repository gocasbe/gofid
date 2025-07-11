const express = require('express');
const router = express.Router();
const pushSubscriptionController = require('../controllers/pushSubscriptionController');
const authMiddleware = require('../middleware/authMiddleware');

// Routes pour les subscriptions push
// Toutes les routes nécessitent une authentification

// POST /api/push-subscriptions - Sauvegarder une nouvelle subscription
router.post('/', authMiddleware, pushSubscriptionController.saveSubscription);

// GET /api/push-subscriptions/user/:userId - Récupérer les subscriptions d'un utilisateur
router.get('/user/:userId', authMiddleware, pushSubscriptionController.getUserSubscriptions);

// DELETE /api/push-subscriptions/:id - Supprimer une subscription
router.delete('/:id', authMiddleware, pushSubscriptionController.deleteSubscription);

// PATCH /api/push-subscriptions/:id/deactivate - Désactiver une subscription
router.patch('/:id/deactivate', authMiddleware, pushSubscriptionController.deactivateSubscription);

// POST /api/push-subscriptions/send-notification - Envoyer une notification à un utilisateur
router.post('/send-notification', authMiddleware, pushSubscriptionController.sendNotificationToUser);

// POST /api/push-subscriptions/send-notification-all - Envoyer une notification à tous les utilisateurs
router.post('/send-notification-all', authMiddleware, pushSubscriptionController.sendNotificationToAll);

// POST /api/push-subscriptions/cleanup - Nettoyer les subscriptions invalides
router.post('/cleanup', authMiddleware, pushSubscriptionController.cleanupInvalidSubscriptions);

module.exports = router; 