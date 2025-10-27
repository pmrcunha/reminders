use super::AppState;
use axum::{
    extract::State,
    response::{Sse, sse::Event},
};
use std::{convert::Infallible, time::Duration};
use tokio_stream::{StreamExt as TokioStreamExt, wrappers::BroadcastStream};
use tracing::error;

pub async fn sse_handler(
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
