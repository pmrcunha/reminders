use axum::{
    Router,
    extract::{Path, State},
    http::StatusCode,
    response::{Json, Sse, sse::Event},
    routing::{get, post},
};
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::sqlite::SqlitePool;
use std::{convert::Infallible, time::Duration};
use tokio::sync::broadcast;
use tokio_stream::{StreamExt as TokioStreamExt, wrappers::BroadcastStream};
use tower_http::cors::{Any, CorsLayer};
use tracing::{error, info};
use uuid::Uuid;

// ============================================================================
// Models
// ============================================================================

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Todo {
    id: String,
    title: String,
    description: Option<String>,
    completed: bool,
    created_at: DateTime<Utc>,
    updated_at: DateTime<Utc>,
}

// Database row structure with String timestamps
#[derive(sqlx::FromRow)]
struct TodoRow {
    id: String,
    title: String,
    description: Option<String>,
    completed: bool,
    created_at: String,
    updated_at: String,
}

impl From<TodoRow> for Todo {
    fn from(row: TodoRow) -> Self {
        Todo {
            id: row.id,
            title: row.title,
            description: row.description,
            completed: row.completed,
            created_at: row.created_at.parse().unwrap_or_else(|_| Utc::now()),
            updated_at: row.updated_at.parse().unwrap_or_else(|_| Utc::now()),
        }
    }
}

#[derive(Debug, Deserialize)]
struct CreateTodo {
    title: String,
    description: Option<String>,
}

#[derive(Debug, Deserialize)]
struct UpdateTodo {
    title: Option<String>,
    description: Option<String>,
    completed: Option<bool>,
}

// SSE Event types
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
enum TodoEvent {
    Created { todo: Todo },
    Updated { todo: Todo },
    Deleted { id: String },
}

// ============================================================================
// Application State
// ============================================================================

#[derive(Clone)]
struct AppState {
    db: SqlitePool,
    tx: broadcast::Sender<TodoEvent>,
}

// ============================================================================
// Error Handling
// ============================================================================

#[derive(Debug, thiserror::Error)]
enum AppError {
    #[error("Database error: {0}")]
    Database(#[from] sqlx::Error),
    #[error("Todo not found")]
    NotFound,
    #[error("Invalid input: {0}")]
    InvalidInput(String),
}

impl axum::response::IntoResponse for AppError {
    fn into_response(self) -> axum::response::Response {
        let (status, message) = match self {
            AppError::Database(e) => {
                error!("Database error: {}", e);
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    "Database error".to_string(),
                )
            }
            AppError::NotFound => (StatusCode::NOT_FOUND, "Todo not found".to_string()),
            AppError::InvalidInput(msg) => (StatusCode::BAD_REQUEST, msg),
        };

        (status, Json(serde_json::json!({ "error": message }))).into_response()
    }
}

// ============================================================================
// CRUD Handlers
// ============================================================================

// Create a new todo
async fn create_todo(
    State(state): State<AppState>,
    Json(payload): Json<CreateTodo>,
) -> Result<(StatusCode, Json<Todo>), AppError> {
    if payload.title.trim().is_empty() {
        return Err(AppError::InvalidInput("Title cannot be empty".to_string()));
    }

    let id = Uuid::new_v4().to_string();
    let now = Utc::now().to_rfc3339();

    let row = sqlx::query_as::<_, TodoRow>(
        r#"
        INSERT INTO todos (id, title, description, completed, created_at, updated_at)
        VALUES (?, ?, ?, false, ?, ?)
        RETURNING *
        "#,
    )
    .bind(&id)
    .bind(&payload.title)
    .bind(&payload.description)
    .bind(&now)
    .bind(&now)
    .fetch_one(&state.db)
    .await?;

    let todo = Todo::from(row);

    // Broadcast the event (ignore if no listeners)
    let _ = state.tx.send(TodoEvent::Created { todo: todo.clone() });

    info!("Created todo: {}", todo.id);
    Ok((StatusCode::CREATED, Json(todo)))
}

// Get all todos
async fn get_todos(State(state): State<AppState>) -> Result<Json<Vec<Todo>>, AppError> {
    let rows = sqlx::query_as::<_, TodoRow>("SELECT * FROM todos ORDER BY created_at DESC")
        .fetch_all(&state.db)
        .await?;

    let todos = rows.into_iter().map(Todo::from).collect();

    Ok(Json(todos))
}

// Get a single todo by ID
async fn get_todo(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<Json<Todo>, AppError> {
    let row = sqlx::query_as::<_, TodoRow>("SELECT * FROM todos WHERE id = ?")
        .bind(&id)
        .fetch_optional(&state.db)
        .await?
        .ok_or(AppError::NotFound)?;

    Ok(Json(Todo::from(row)))
}

// Update a todo
async fn update_todo(
    State(state): State<AppState>,
    Path(id): Path<String>,
    Json(payload): Json<UpdateTodo>,
) -> Result<Json<Todo>, AppError> {
    // First, check if todo exists
    let existing_row = sqlx::query_as::<_, TodoRow>("SELECT * FROM todos WHERE id = ?")
        .bind(&id)
        .fetch_optional(&state.db)
        .await?
        .ok_or(AppError::NotFound)?;

    let existing = Todo::from(existing_row);

    // Update only provided fields
    let title = payload.title.unwrap_or(existing.title);
    let description = payload.description.or(existing.description);
    let completed = payload.completed.unwrap_or(existing.completed);
    let now = Utc::now().to_rfc3339();

    let row = sqlx::query_as::<_, TodoRow>(
        r#"
        UPDATE todos 
        SET title = ?, description = ?, completed = ?, updated_at = ?
        WHERE id = ?
        RETURNING *
        "#,
    )
    .bind(&title)
    .bind(&description)
    .bind(completed)
    .bind(&now)
    .bind(&id)
    .fetch_one(&state.db)
    .await?;

    let todo = Todo::from(row);

    // Broadcast the event
    let _ = state.tx.send(TodoEvent::Updated { todo: todo.clone() });

    info!("Updated todo: {}", todo.id);
    Ok(Json(todo))
}

// Delete a todo
async fn delete_todo(
    State(state): State<AppState>,
    Path(id): Path<String>,
) -> Result<StatusCode, AppError> {
    let result = sqlx::query("DELETE FROM todos WHERE id = ?")
        .bind(&id)
        .execute(&state.db)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound);
    }

    // Broadcast the event
    let _ = state.tx.send(TodoEvent::Deleted { id: id.clone() });

    info!("Deleted todo: {}", id);
    Ok(StatusCode::NO_CONTENT)
}

// ============================================================================
// SSE Handler
// ============================================================================

async fn sse_handler(
    State(state): State<AppState>,
) -> Sse<impl tokio_stream::Stream<Item = Result<Event, Infallible>>> {
    let rx = state.tx.subscribe();
    let stream = BroadcastStream::new(rx);

    let event_stream = stream
        .filter_map(|result| match result {
            Ok(event) => {
                // Serialize the event to JSON
                match serde_json::to_string(&event) {
                    Ok(json) => Some(Ok(Event::default().data(json))),
                    Err(e) => {
                        error!("Failed to serialize event: {}", e);
                        None
                    }
                }
            }
            Err(e) => {
                error!("Broadcast error: {}", e);
                None
            }
        })
        // Send a heartbeat every 15 seconds to keep connection alive
        .timeout(Duration::from_secs(15))
        .map(|result| match result {
            Ok(event) => event,
            Err(_) => Ok(Event::default().comment("heartbeat")),
        });

    Sse::new(event_stream).keep_alive(
        axum::response::sse::KeepAlive::new()
            .interval(Duration::from_secs(15))
            .text("keep-alive"),
    )
}

// ============================================================================
// Database Setup
// ============================================================================

async fn setup_database() -> Result<SqlitePool, sqlx::Error> {
    let pool = SqlitePool::connect("sqlite:todos.db").await?;

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS todos (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            completed BOOLEAN NOT NULL DEFAULT false,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        "#,
    )
    .execute(&pool)
    .await?;

    info!("Database initialized");
    Ok(pool)
}

// ============================================================================
// Application Setup
// ============================================================================

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Initialize tracing
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,tower_http=debug".into()),
        )
        .init();

    // Setup database
    let db = setup_database().await?;

    // Create broadcast channel for SSE events
    // Buffer size of 100 events
    let (tx, _rx) = broadcast::channel(100);

    let state = AppState { db, tx };

    // Configure CORS
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    // Build the router
    let app = Router::new()
        .route("/todos", post(create_todo).get(get_todos))
        .route(
            "/todos/:id",
            get(get_todo).put(update_todo).delete(delete_todo),
        )
        .route("/events", get(sse_handler))
        .layer(cors)
        .layer(tower_http::trace::TraceLayer::new_for_http())
        .with_state(state);

    // Start server
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;

    info!("Server running on http://127.0.0.1:3000");
    info!("SSE endpoint: http://127.0.0.1:3000/events");
    info!("API endpoints:");
    info!("  POST   /todos");
    info!("  GET    /todos");
    info!("  GET    /todos/:id");
    info!("  PUT    /todos/:id");
    info!("  DELETE /todos/:id");

    axum::serve(listener, app).await?;

    Ok(())
}
