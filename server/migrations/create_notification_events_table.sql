-- Table pour stocker les événements de notifications
CREATE TABLE IF NOT EXISTS notification_events (
  id INT PRIMARY KEY AUTO_INCREMENT,
  notification_id INT NOT NULL,
  utilisateur_id INT NOT NULL,
  event_type ENUM('NEW_NOTIFICATION', 'NOTIFICATION_READ', 'NOTIFICATION_SENT') NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  processed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Index pour améliorer les performances
  INDEX idx_event_type (event_type),
  INDEX idx_processed (processed),
  INDEX idx_utilisateur_id (utilisateur_id),
  INDEX idx_created_at (created_at),
  
  -- Contraintes de clé étrangère
  FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci; 