# Example: Simulated Events for Live Mode Testing

Use `simulate-live-events.py` strictly for **testing** the Live Mode SQLite plumbing against a temporary database or local test server. Do NOT represent simulated events as real AI agent executions.

```bash
python3 pixel-office/backend/office.py serve --mode live --port 8765
# In another terminal:
python3 examples/pixel-office-demo/simulate-live-events.py --project test-pipe-01
```
