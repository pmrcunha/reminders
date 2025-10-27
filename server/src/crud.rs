use super::AppState;
use super::errors::AppError;
use super::models::{CreateTodo, Todo, TodoEvent, TodoRow, UpdateTodo};
use axum::{
    extract::{Path, State},
    http::StatusCode,
    response::Json,
};
use chrono::Utc;
use tracing::info;
use uuid::Uuid;

// Create a new todo
pub async fn create_todo(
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
pub async fn get_todos(State(state): State<AppState>) -> Result<Json<Vec<Todo>>, AppError> {
    let rows = sqlx::query_as::<_, TodoRow>("SELECT * FROM todos ORDER BY created_at DESC")
        .fetch_all(&state.db)
        .await?;

    let todos = rows.into_iter().map(Todo::from).collect();

    Ok(Json(todos))
}

// Get a single todo by ID
pub async fn get_todo(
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
pub async fn update_todo(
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
pub async fn delete_todo(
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
