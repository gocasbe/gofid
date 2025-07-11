-- Trigger pour détecter l'insertion d'une nouvelle notification
DELIMITER $$

CREATE TRIGGER after_notification_insert
AFTER INSERT ON notifications
FOR EACH ROW
BEGIN
    -- Insérer un événement dans la table des événements pour traitement
    INSERT INTO notification_events (
        notification_id,
        utilisateur_id,
        event_type,
        created_at
    ) VALUES (
        NEW.id,
        NEW.utilisateur_id,
        'NEW_NOTIFICATION',
        NOW()
    );
END$$

-- Trigger pour détecter la mise à jour d'une notification
CREATE TRIGGER after_notification_update
AFTER UPDATE ON notifications
FOR EACH ROW
BEGIN
    -- Si la notification devient lue, créer un événement
    IF NEW.lue = 1 AND OLD.lue = 0 THEN
        INSERT INTO notification_events (
            notification_id,
            utilisateur_id,
            event_type,
            created_at
        ) VALUES (
            NEW.id,
            NEW.utilisateur_id,
            'NOTIFICATION_READ',
            NOW()
        );
    END IF;
END$$

DELIMITER ; 