const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PushSubscription = sequelize.define('PushSubscription', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  utilisateur_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'utilisateurs',
      key: 'id'
    }
  },
  endpoint: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  p256dh: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  auth: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  user_agent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  device_type: {
    type: DataTypes.ENUM('mobile', 'desktop', 'tablet'),
    defaultValue: 'desktop'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'push_subscriptions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Association avec le modèle Utilisateur
PushSubscription.associate = (models) => {
  PushSubscription.belongsTo(models.Utilisateur, {
    foreignKey: 'utilisateur_id',
    as: 'utilisateur'
  });
};

module.exports = PushSubscription; 