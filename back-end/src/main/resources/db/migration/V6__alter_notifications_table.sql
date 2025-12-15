-- Extend notifications table to support in-app notification payloads
ALTER TABLE Notifications ADD COLUMN IF NOT EXISTS Title VARCHAR(255) NOT NULL DEFAULT 'New Notification';
ALTER TABLE Notifications ADD COLUMN IF NOT EXISTS Body VARCHAR(1000) NOT NULL DEFAULT 'Notification body';
ALTER TABLE Notifications ADD COLUMN IF NOT EXISTS IsRead BOOLEAN NOT NULL DEFAULT FALSE;
