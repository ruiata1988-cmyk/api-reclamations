-- =========================================================
--  Base de données : gestion des réclamations et incidents
--  Exécution : psql -U rec_user -d reclamations_db -h localhost -f database/schema.sql
-- =========================================================

DROP TABLE IF EXISTS notifications, comments, attachments, interventions, incidents, categories, users CASCADE;

-- Utilisateurs et rôles
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    nom           VARCHAR(100) NOT NULL,
    prenom        VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    telephone     VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'utilisateur'
                  CHECK (role IN ('admin', 'superviseur', 'technicien', 'utilisateur')),
    actif         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Catégories de problèmes
CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    nom  VARCHAR(100) NOT NULL UNIQUE
);

-- Réclamations / incidents
CREATE TABLE incidents (
    id             SERIAL PRIMARY KEY,
    titre          VARCHAR(200) NOT NULL,
    description    TEXT NOT NULL,
    categorie_id   INTEGER REFERENCES categories(id),
    priorite       VARCHAR(20) NOT NULL DEFAULT 'moyenne'
                   CHECK (priorite IN ('basse', 'moyenne', 'haute', 'critique')),
    statut         VARCHAR(20) NOT NULL DEFAULT 'nouveau'
                   CHECK (statut IN ('nouveau', 'assigne', 'en_cours', 'resolu', 'ferme', 'rejete')),
    createur_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    technicien_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    resolved_at    TIMESTAMP
);

-- Historique des interventions (chaque action sur un incident)
CREATE TABLE interventions (
    id             SERIAL PRIMARY KEY,
    incident_id    INTEGER NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    auteur_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action         VARCHAR(50) NOT NULL,
    ancien_statut  VARCHAR(20),
    nouveau_statut VARCHAR(20),
    commentaire    TEXT,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Pièces jointes
CREATE TABLE attachments (
    id            SERIAL PRIMARY KEY,
    incident_id   INTEGER NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    fichier       VARCHAR(255) NOT NULL,
    nom_original  VARCHAR(255) NOT NULL,
    type_mime     VARCHAR(100),
    taille        INTEGER,
    auteur_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Commentaires (échanges utilisateurs / techniciens)
CREATE TABLE comments (
    id           SERIAL PRIMARY KEY,
    incident_id  INTEGER NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    auteur_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    contenu      TEXT NOT NULL,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    incident_id  INTEGER REFERENCES incidents(id) ON DELETE CASCADE,
    message      TEXT NOT NULL,
    lu           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_incidents_statut     ON incidents(statut);
CREATE INDEX idx_incidents_technicien ON incidents(technicien_id);
CREATE INDEX idx_notifications_user   ON notifications(user_id, lu);

INSERT INTO categories (nom) VALUES
('Matériel informatique'), ('Réseau et Internet'), ('Logiciel'),
('Électricité'), ('Bâtiment et locaux'), ('Scolarité et administration');
