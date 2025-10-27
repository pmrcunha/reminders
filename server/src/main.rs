mod crud;
mod database;
mod errors;
mod models;
mod sse;

use crud::{create_todo, delete_todo, get_todo, get_todos, update_todo};
use database::setup_database;
use models::TodoEvent;
use sse::sse_handler;

use axum::{
    Router,
    routing::{get, post},
};
use sqlx::sqlite::SqlitePool;
use tokio::sync::broadcast;
use tower_http::cors::{Any, CorsLayer};
use tracing::info;

// ============================================================================
// Application State
// ============================================================================

#[derive(Clone)]
pub struct AppState {
    db: SqlitePool,
    tx: broadcast::Sender<TodoEvent>,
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
