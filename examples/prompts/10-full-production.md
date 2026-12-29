# Full Production / Quy trình đầy đủ 8 agent

## English Prompt (Copy & Paste into Antigravity)

```text
Run the full 10-phase Pixel Agent Studio workflow for project `campaign-01` (`creator-default`).

- **With `/teamwork` (if supported by your plan):** Start with `/teamwork` so `executive-producer` coordinates up to 2–3 specialists concurrently.
- **Low-quota / Gemini Only:** Run `node studio/tools/model-config.mjs apply --preset gemini-only` (or `low-quota`) and execute phases sequentially one agent at a time, checkpointing before heavy renders.
```

## Prompt Tiếng Việt (Copy & Dán vào Antigravity)

```text
Chạy trọn vẹn quy trình 10 giai đoạn Pixel Agent Studio cho dự án `campaign-01` (`creator-default`).

- **Khi tài khoản hỗ trợ `/teamwork`:** Gọi kèm `/teamwork` để `executive-producer` điều phối 2–3 chuyên gia song song.
- **Tài khoản ít quota / Gemini Only:** Chạy `node studio/tools/model-config.mjs apply --preset gemini-only` (hoặc `low-quota`) và chạy tuần tự từng agent một, lưu checkpoint trước khi render nặng.
```
