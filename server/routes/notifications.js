const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');

// Routes pour les notifications
// Toutes les routes nécessitent une authentification

// POST /api/notifications - Créer une nouvelle notification
router.post('/', authMiddleware, notificationController.createNotification);

// POST /api/notifications/broadcast - Créer une notification pour tous les utilisateurs
router.post('/broadcast', authMiddleware, notificationController.createBroadcastNotification);

// GET /api/notifications/user/:userId - Récupérer les notifications d'un utilisateur
router.get('/user/:userId', authMiddleware, notificationController.getUserNotifications);

// PATCH /api/notifications/:id/read - Marquer une notification comme lue
router.patch('/:id/read', authMiddleware, notificationController.markAsRead);

module.exports = router; 