const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const NotificationEvent = sequelize.define('NotificationEvent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  notification_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'notifications',
      key: 'id'
    }
  },
  utilisateur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'utilisateurs',
      key: 'id'
    }
  },
  event_type: {
    type: DataTypes.ENUM('NEW_NOTIFICATION', 'NOTIFICATION_READ', 'NOTIFICATION_SENT'),
    allowNull: false
  },
  processed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  processed_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'notification_events',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false // Pas de updatedAt pour cette table
});

// Associations
NotificationEvent.associate = (models) => {
  NotificationEvent.belongsTo(models.Notification, {
    foreignKey: 'notification_id',
    as: 'notification'
  });
  
  NotificationEvent.belongsTo(models.Utilisateur, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
  });
};

module.exports = NotificationEvent; 