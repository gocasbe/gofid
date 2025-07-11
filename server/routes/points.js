const express = require('express');
const router = express.Router();
const pointsController = require('../controllers/pointsController');
const authMiddleware = require('../middleware/authMiddleware');

// Routes pour les points
// Toutes les routes nécessitent une authentification

// POST /api/points/add-by-qrcode - Ajouter des points via QR code
router.post('/add-by-qrcode', authMiddleware, pointsController.addPointsByQRCode);

// POST /api/points/add-by-sku - Ajouter des points via SKU
router.post('/add-by-sku', authMiddleware, pointsController.addPointsBySKU);

// POST /api/points/remove-by-sku - Retirer des points via SKU
router.post('/remove-by-sku', authMiddleware, pointsController.removePointsBySKU);

// GET /api/points/user/:userId - Obtenir les points d'un utilisateur
router.get('/user/:userId', authMiddleware, pointsController.getUserPoints);

// GET /api/points/user/:userId/transactions - Obtenir l'historique des transactions
router.get('/user/:userId/transactions', authMiddleware, pointsController.getUserTransactions);

module.exports = router; 