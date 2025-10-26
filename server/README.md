# Axum SSE + CRUD Example

A complete example of a CRUD application with Server-Sent Events (SSE) using Axum, demonstrating real-time event broadcasting.

## Features

- ✅ Full CRUD operations (Create, Read, Update, Delete) for Todos
- 📡 Real-time SSE broadcasting of all changes
- 🔄 Automatic UI updates across multiple clients
- 💾 SQLite database with SQLx
- 🎯 Type-safe error handling
- 🔌 CORS enabled for web clients
- ❤️ Keep-alive heartbeats for SSE connections

## Architecture

### How It Works

1. **CRUD Operations**: Standard REST API endpoints modify the database
2. **Broadcasting**: After each operation, an event is broadcast via `tokio::sync::broadcast`
3. **SSE Stream**: Connected clients receive events in real-time via `/events` endpoint
4. **Client Updates**: Clients automatically update their UI based on SSE events

### Key Components

- **AppState**: Shared state containing database pool and broadcast channel
- **TodoEvent**: Enum representing different event types (Created, Updated, Deleted)
- **SSE Handler**: Subscribes to broadcast channel and streams events to clients
- **CRUD Handlers**: Standard REST handlers that also broadcast events

## Running the Example

### 1. Start the Server

```bash
cargo run
```

The server will start on `http://127.0.0.1:3000`

### 2. Test with the Web Client

Open `client.html` in your browser(s). The client will:
- Connect to the SSE endpoint automatically
- Display the connection status
- Show all todos with real-time updates
- Log all events in the Events panel

Try opening multiple browser windows to see real-time synchronization!

### 3. Test with cURL

**Create a todo:**
```bash
curl -X POST http://127.0.0.1:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Axum", "description": "Master SSE patterns"}'
```

**Get all todos:**
```bash
curl http://127.0.0.1:3000/todos
```

**Update a todo:**
```bash
curl -X PUT http://127.0.0.1:3000/todos/{id} \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

**Delete a todo:**
```bash
curl -X DELETE http://127.0.0.1:3000/todos/{id}
```

**Listen to SSE events:**
```bash
curl -N http://127.0.0.1:3000/events
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/todos` | Create a new todo |
| GET | `/todos` | Get all todos |
| GET | `/todos/:id` | Get a specific todo |
| PUT | `/todos/:id` | Update a todo |
| DELETE | `/todos/:id` | Delete a todo |
| GET | `/events` | SSE endpoint for real-time updates |

## SSE Event Format

Events are sent as JSON with the following structure:

**Created Event:**
```json
{
  "type": "created",
  "todo": {
    "id": "...",
    "title": "...",
    "description": "...",
    "completed": false,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

**Updated Event:**
```json
{
  "type": "updated",
  "todo": { /* full todo object */ }
}
```

**Deleted Event:**
```json
{
  "type": "deleted",
  "id": "todo-id"
}
```

## Key Patterns

### 1. Broadcasting Events

```rust
// Create broadcast channel (in main)
let (tx, _rx) = broadcast::channel(100);

// Broadcast after CRUD operation
let _ = state.tx.send(TodoEvent::Created { todo: todo.clone() });
```

### 2. SSE Stream Setup

```rust
async fn sse_handler(State(state): State<AppState>) -> Sse<impl Stream<...>> {
    let rx = state.tx.subscribe();
    let stream = BroadcastStream::new(rx);
    
    let event_stream = stream
        .filter_map(|result| /* convert to SSE events */)
        .timeout(Duration::from_secs(15))  // heartbeat
        .map(/* handle timeouts */);
    
    Sse::new(event_stream).keep_alive(...)
}
```

### 3. Type-Safe Error Handling

```rust
#[derive(Debug, thiserror::Error)]
enum AppError {
    #[error("Database error: {0}")]
    Database(#[from] sqlx::Error),
    // ...
}

impl axum::response::IntoResponse for AppError {
    fn into_response(self) -> axum::response::Response {
        // Convert to appropriate HTTP response
    }
}
```

## Adapting for Production

For a production app, consider:

1. **Database**: Replace in-memory SQLite with PostgreSQL/MySQL
   ```toml
   sqlx = { version = "0.8", features = ["runtime-tokio-rustls", "postgres"] }
   ```

2. **Authentication**: Add JWT or session-based auth
   ```rust
   use axum_extra::extract::cookie::CookieJar;
   use tower_sessions::SessionManagerLayer;
   ```

3. **Rate Limiting**: Prevent abuse of SSE connections
   ```rust
   use tower::limit::RateLimitLayer;
   ```

4. **Channel Size**: Adjust based on expected load
   ```rust
   broadcast::channel(1000)  // larger buffer
   ```

5. **Persistence**: Consider Redis for pub/sub in multi-instance deployments

6. **Monitoring**: Add metrics and tracing
   ```rust
   use tower_http::metrics::HttpMetricsLayer;
   ```

## Why This Pattern?

**Benefits:**
- Real-time updates without polling
- Efficient one-way communication from server to client
- Simple to implement compared to WebSockets
- Works with standard HTTP infrastructure
- Automatic reconnection in browsers

**When to Use:**
- Dashboards and monitoring tools
- Live notifications and feeds
- Real-time collaborative applications
- Activity streams

**When Not to Use:**
- Two-way real-time communication (use WebSockets)
- Binary data streaming (use WebSockets)
- Very high-frequency updates (>1/sec per client)

## License

MIT
