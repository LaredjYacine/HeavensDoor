import asyncio
import json
import time
import uuid

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from upstash_redis import Redis

from ..services.celery import celery_app
from ..services.credentials import AgentRequest
from ..services.limiter import limiter

redis = Redis.from_env()
stream_router = APIRouter(prefix="/v2")

# /v2/result holds the request open while the job is pending, so the client
# makes one call instead of polling. If nothing shows up within this window
# it answers PENDING and the client simply asks again.
RESULT_WAIT_SECONDS = 25.0
RESULT_CHECK_INTERVAL = 1.0


def stream_result(job_id):
    last_id = "0-0"
    max_empty_polls = 60
    empty_polls = 0

    while empty_polls < max_empty_polls:
        try:
            stream = redis.xread({job_id: last_id}, count=10)
        except Exception:  # noqa: BLE001
            stream = None

        if not stream:
            empty_polls += 1
            time.sleep(0.5)
            continue

        empty_polls = 0
        for stream_name, messages in stream:
            for message_id, data in messages:
                last_id = message_id

                if isinstance(data, list):
                    data_dict = {data[i]: data[i + 1] for i in range(0, len(data), 2)}
                elif isinstance(data, dict):
                    data_dict = data
                else:
                    continue

                token = data_dict.get("token")
                done = str(data_dict.get("done", "false")).lower() == "true"

                if token is None:
                    continue

                # Properly format as an SSE data event
                payload = json.dumps({"token": token, "done": done})
                yield f"data: {payload}\n\n"

                if done or token == "[DONE]":
                    return


@stream_router.post("/agent")
@limiter.limit("50/minute")
async def agent(request: Request, body: AgentRequest):
    idempotency_key = body.idempotency_key
    query = body.query
    session_id = body.session_id
    if not idempotency_key:
        idempotency_key = str(uuid.uuid4())
    try:
        claimed = redis.set(f"idem_id : {idempotency_key}", "pending", nx=True, ex=3600)
        if not claimed:
            job_id = redis.get(f"idem_id : {idempotency_key}")
            return {
                "Status": "Duplicate",
                "job_id": job_id,
                "idempotency_key": idempotency_key,
                "message": "Duplicate request. Job is already in progress.",
            }
        task = celery_app.send_task("stream", args=(session_id, query))
        redis.set(f"idem_id : {idempotency_key}", task.id, ex=3600)
        return {
            "Status": "202 Accepted",
            "job_id": task.id,
            "idempotency_key": idempotency_key,
            "message": "Task submitted successfully.",
        }
    except Exception as e:  # noqa: BLE001
        # Clean up idempotency key so retries don't get stuck on "pending"
        redis.delete(f"idem_id : {idempotency_key}")
        return {"Status": "Error", "message": str(e)}


def _check_job(job_id):
    """One look at the job: ("stream", None) | ("done", result) | ("pending", None)."""
    if redis.xrange(job_id, "-", "+"):
        return "stream", None
    celery_result = celery_app.AsyncResult(job_id)
    if celery_result.ready():
        return "done", celery_result.get()
    return "pending", None


@stream_router.get("/result")
@limiter.limit("50/minute")
async def result(request: Request, job_id: str):
    try:
        deadline = time.monotonic() + RESULT_WAIT_SECONDS
        while True:
            state, value = await asyncio.to_thread(_check_job, job_id)
            if state == "stream":
                return StreamingResponse(
                    stream_result(job_id), media_type="text/event-stream"
                )
            if state == "done":
                return {"status": "202 Accepted", "job_id": job_id, "result": value}
            if time.monotonic() >= deadline:
                return {
                    "status": "PENDING",
                    "job_id": job_id,
                    "message": "Task is still in progress.",
                }
            # Pending: hold the request instead of answering PENDING.
            await asyncio.sleep(RESULT_CHECK_INTERVAL)

    except Exception as e:  # noqa: BLE001
        return {"status": "Error", "message": str(e)}
