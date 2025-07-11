-- Création de la table push_subscriptions
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  utilisateur_id INT NOT NULL,
  endpoint VARCHAR(500) NOT NULL,
  p256dh VARCHAR(200) NOT NULL,
  auth VARCHAR(100) NOT NULL,
  user_agent TEXT,
  device_type ENUM('mobile', 'desktop', 'tablet') DEFAULT 'desktop',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  -- Index pour améliorer les performances
  INDEX idx_utilisateur_id (utilisateur_id),
  INDEX idx_endpoint (endpoint),
  INDEX idx_is_active (is_active),
  INDEX idx_device_type (device_type),
  
  -- Contrainte de clé étrangère
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Index composite pour éviter les doublons
CREATE UNIQUE INDEX idx_unique_subscription ON push_subscriptions (utilisateur_id, endpoint); 