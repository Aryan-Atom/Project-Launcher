use serde::{Deserialize, Serialize};

/// Core project record — mirrors the SQLite `projects` table (Phase 03).
#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub id: i64,
    pub name: String,
    pub path: String,
    pub language: Option<String>,
    pub framework: Option<String>,
    pub project_type: Option<String>,
    pub thumbnail_path: Option<String>,
    pub default_ide: Option<String>,
    pub pinned: bool,
    pub favorite: bool,
    pub archived: bool,
    pub notes: Option<String>,
    pub last_opened: Option<String>,
    pub total_opens: i64,
    pub created_at: String,
}
