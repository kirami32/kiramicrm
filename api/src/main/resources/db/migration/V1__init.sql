-- KİRAMİ CRM — initial schema (PostgreSQL).
-- Ids are client-assigned strings so records created offline keep their links.

CREATE TABLE companies (
    id               VARCHAR(64) PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    sector           VARCHAR(255),
    employees        INTEGER,
    contact_person   VARCHAR(255),
    phone            VARCHAR(255),
    email            VARCHAR(255),
    address          VARCHAR(512),
    maps_url         VARCHAR(1024),
    website          VARCHAR(512),
    current_provider VARCHAR(255),
    status           VARCHAR(32) NOT NULL,
    next_visit_at    DATE,
    notes            VARCHAR(4000),
    deal_value       NUMERIC(14, 2),
    created_at       TIMESTAMP WITH TIME ZONE,
    updated_at       TIMESTAMP WITH TIME ZONE
);

CREATE TABLE company_tags (
    company_id VARCHAR(64) NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
    tag        VARCHAR(255)
);
CREATE INDEX ix_company_tags_company ON company_tags (company_id);

CREATE TABLE visit_reports (
    id               VARCHAR(64) PRIMARY KEY,
    company_id       VARCHAR(64) NOT NULL,
    visit_date       TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 0,
    met_person       VARCHAR(255),
    purpose          VARCHAR(32),
    summary          VARCHAR(4000),
    problems         VARCHAR(4000),
    opportunities    VARCHAR(4000),
    next_action      VARCHAR(1000),
    next_visit_date  DATE,
    score            INTEGER NOT NULL DEFAULT 0,
    probability      INTEGER NOT NULL DEFAULT 0,
    notes            VARCHAR(4000),
    created_at       TIMESTAMP WITH TIME ZONE,
    updated_at       TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_visit_company ON visit_reports (company_id);
CREATE INDEX ix_visit_date ON visit_reports (visit_date DESC);

CREATE TABLE planned_visits (
    id               VARCHAR(64) PRIMARY KEY,
    company_id       VARCHAR(64) NOT NULL,
    visit_day        DATE NOT NULL,
    start_time       VARCHAR(5),
    duration_minutes INTEGER NOT NULL DEFAULT 0,
    purpose          VARCHAR(32),
    note             VARCHAR(1000),
    status           VARCHAR(32),
    sort_order       INTEGER NOT NULL DEFAULT 0,
    visit_report_id  VARCHAR(64),
    created_at       TIMESTAMP WITH TIME ZONE,
    updated_at       TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_plan_date ON planned_visits (visit_day);
CREATE INDEX ix_plan_company ON planned_visits (company_id);

CREATE TABLE tasks (
    id           VARCHAR(64) PRIMARY KEY,
    title        VARCHAR(1000) NOT NULL,
    company_id   VARCHAR(64),
    due_date     DATE,
    priority     VARCHAR(32),
    done         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP WITH TIME ZONE,
    updated_at   TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_task_company ON tasks (company_id);
CREATE INDEX ix_task_due ON tasks (due_date);

CREATE TABLE notes (
    id         VARCHAR(64) PRIMARY KEY,
    title      VARCHAR(255) NOT NULL,
    content    TEXT,
    company_id VARCHAR(64),
    pinned     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX ix_note_company ON notes (company_id);

CREATE TABLE activities (
    id          VARCHAR(64) PRIMARY KEY,
    company_id  VARCHAR(64),
    type        VARCHAR(40) NOT NULL,
    title       VARCHAR(500) NOT NULL,
    description VARCHAR(2000),
    happened_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ref_id      VARCHAR(64)
);
CREATE INDEX ix_activity_company ON activities (company_id);
CREATE INDEX ix_activity_at ON activities (happened_at DESC);
