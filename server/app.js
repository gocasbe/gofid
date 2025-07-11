// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/push-subscriptions', require('./routes/pushSubscriptions')); // Ajout des routes push
app.use('/api/notifications', require('./routes/notifications')); // Ajout des routes notifications
app.use('/api/points', require('./routes/points')); // Ajout des routes points 

// Importer le service de traitement des événements
const notificationEventService = require('./services/notificationEventService');

// Démarrer le service de traitement des événements après la connexion à la base de données
sequelize.authenticate()
  .then(() => {
    console.log('✅ Connexion à la base de données établie.');
    
    // Démarrer le service de traitement des événements
    notificationEventService.start();
    
    // Nettoyer les anciens événements toutes les 24h
    setInterval(() => {
      notificationEventService.cleanupOldEvents(30); // Garder 30 jours
    }, 24 * 60 * 60 * 1000);
    
    return sequelize.sync();
  })
  .then(() => {
    console.log('✅ Modèles synchronisés avec la base de données.');
  })
  .catch(err => {
    console.error('❌ Erreur de connexion à la base de données:', err);
  }); 