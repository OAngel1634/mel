-- =============================================================================
-- V1: Esquema base de Mel (Multi-disco, arbol de carpetas, auditoria Disc)
-- =============================================================================

-- 1. Carpetas maestras configuradas por el usuario (discos internos, externos, Disc)
CREATE TABLE watched_roots (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    label        TEXT    NOT NULL,
    root_path    TEXT    NOT NULL UNIQUE,
    role         TEXT    NOT NULL DEFAULT 'LIBRARY'
                         CHECK (role IN ('LIBRARY', 'DEVICE')),
    enabled      INTEGER NOT NULL DEFAULT 1
                         CHECK (enabled IN (0, 1)),
    last_status  TEXT    NOT NULL DEFAULT 'NEVER_SCANNED'
                         CHECK (last_status IN ('ONLINE', 'OFFLINE', 'NEVER_SCANNED')),
    created_at   TEXT    NOT NULL,
    last_scan_at TEXT
);

-- 2. Bitacora de auditoria de cada corrida de "Actualizar"
-- Se declara antes de tracks porque tracks referencia a scan_runs(id)
CREATE TABLE scan_runs (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    root_id             INTEGER,
    started_at          TEXT    NOT NULL,
    finished_at         TEXT,
    status              TEXT    NOT NULL
                                CHECK (status IN ('RUNNING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED')),
    roots_offline_count INTEGER NOT NULL DEFAULT 0,
    folders_scanned     INTEGER NOT NULL DEFAULT 0,
    added_count         INTEGER NOT NULL DEFAULT 0,
    modified_count      INTEGER NOT NULL DEFAULT 0,
    removed_count       INTEGER NOT NULL DEFAULT 0,
    error_count         INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT fk_scan_runs_root
        FOREIGN KEY (root_id) REFERENCES watched_roots(id) ON DELETE SET NULL
);

-- 3. Arbol completo de carpetas descubiertas dentro de cada disco maestro
CREATE TABLE folders (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    root_id          INTEGER NOT NULL,
    parent_folder_id INTEGER,
    name             TEXT    NOT NULL,
    relative_path    TEXT    NOT NULL,
    track_count      INTEGER NOT NULL DEFAULT 0,
    last_modified_ms INTEGER NOT NULL,

    CONSTRAINT fk_folders_root
        FOREIGN KEY (root_id) REFERENCES watched_roots(id) ON DELETE CASCADE,
    CONSTRAINT fk_folders_parent
        FOREIGN KEY (parent_folder_id) REFERENCES folders(id) ON DELETE CASCADE,
    CONSTRAINT uq_folders_root_relative
        UNIQUE (root_id, relative_path)
);

-- 4. Pistas de audio con metadatos crudos (sin sobre-normalizar texto variable)
CREATE TABLE tracks (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    folder_id         INTEGER NOT NULL,
    file_name         TEXT    NOT NULL,
    file_size_bytes   INTEGER NOT NULL,
    last_modified_ms  INTEGER NOT NULL,
    format            TEXT    NOT NULL,
    duration_seconds  INTEGER,
    bitrate_kbps      INTEGER,
    sample_rate_hz    INTEGER,

    -- Metadatos crudos de etiquetas
    title             TEXT,
    artist            TEXT,
    album_artist      TEXT,
    album             TEXT,
    genre             TEXT,
    track_number      INTEGER,
    disc_number       INTEGER,
    release_year      INTEGER,

    -- Trazabilidad contra la bitacora de escaneos
    first_scan_run_id INTEGER,
    last_scan_run_id  INTEGER,
    first_seen_at     TEXT    NOT NULL,
    updated_at        TEXT    NOT NULL,

    CONSTRAINT fk_tracks_folder
        FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE CASCADE,
    CONSTRAINT fk_tracks_first_scan
        FOREIGN KEY (first_scan_run_id) REFERENCES scan_runs(id) ON DELETE SET NULL,
    CONSTRAINT fk_tracks_last_scan
        FOREIGN KEY (last_scan_run_id) REFERENCES scan_runs(id) ON DELETE SET NULL,
    CONSTRAINT uq_tracks_folder_file
        UNIQUE (folder_id, file_name)
);

-- 5. Aislamiento de portadas (hasta 2 filas por pista: EMBEDDED y/o EXTERNAL)
CREATE TABLE track_covers (
    id                 INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id           INTEGER NOT NULL,
    source             TEXT    NOT NULL
                               CHECK (source IN ('EMBEDDED', 'EXTERNAL')),
    external_file_name TEXT,
    mime_type          TEXT,
    width              INTEGER,
    height             INTEGER,
    size_bytes         INTEGER,
    is_progressive     INTEGER NOT NULL DEFAULT 0
                               CHECK (is_progressive IN (0, 1)),
    content_hash       TEXT,
    compatible_disc    INTEGER NOT NULL DEFAULT 0
                               CHECK (compatible_disc IN (0, 1)),

    CONSTRAINT fk_track_covers_track
        FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
    CONSTRAINT uq_track_covers_track_source
        UNIQUE (track_id, source)
);

-- 6. Aislamiento de letras (hasta 2 filas por pista: EMBEDDED y/o EXTERNAL_LRC)
CREATE TABLE track_lyrics (
    id                     INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id               INTEGER NOT NULL,
    source                 TEXT    NOT NULL
                                   CHECK (source IN ('EMBEDDED', 'EXTERNAL_LRC')),
    external_file_name     TEXT,
    is_synced              INTEGER NOT NULL DEFAULT 0
                                   CHECK (is_synced IN (0, 1)),
    encoding               TEXT,
    line_count             INTEGER,
    last_timestamp_seconds INTEGER,
    has_enhanced_tags      INTEGER NOT NULL DEFAULT 0
                                   CHECK (has_enhanced_tags IN (0, 1)),
    compatible_disc        INTEGER NOT NULL DEFAULT 0
                                   CHECK (compatible_disc IN (0, 1)),

    CONSTRAINT fk_track_lyrics_track
        FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE,
    CONSTRAINT uq_track_lyrics_track_source
        UNIQUE (track_id, source)
);

-- 7. Hallazgos de comparacion / compatibilidad contra reglas del Snowsky Disc
CREATE TABLE track_issues (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id INTEGER NOT NULL,
    category TEXT    NOT NULL
                     CHECK (category IN ('COVER', 'LYRICS', 'AUDIO', 'METADATA')),
    code     TEXT    NOT NULL,
    severity TEXT    NOT NULL
                     CHECK (severity IN ('INFO', 'WARNING', 'ERROR')),
    detail   TEXT    NOT NULL,

    CONSTRAINT fk_track_issues_track
        FOREIGN KEY (track_id) REFERENCES tracks(id) ON DELETE CASCADE
);

-- =============================================================================
-- Indices para escalar a decenas de miles de carpetas y pistas sin volverse lento
-- =============================================================================
CREATE INDEX idx_scan_runs_root_id           ON scan_runs(root_id);
CREATE INDEX idx_folders_root_id             ON folders(root_id);
CREATE INDEX idx_folders_parent_id           ON folders(parent_folder_id);
CREATE INDEX idx_folders_track_count         ON folders(track_count);
CREATE INDEX idx_tracks_folder_id            ON tracks(folder_id);
CREATE INDEX idx_tracks_last_scan_run        ON tracks(last_scan_run_id);
CREATE INDEX idx_track_covers_hash           ON track_covers(content_hash);
CREATE INDEX idx_track_issues_track_id       ON track_issues(track_id);
CREATE INDEX idx_track_issues_cat_severity   ON track_issues(category, severity);