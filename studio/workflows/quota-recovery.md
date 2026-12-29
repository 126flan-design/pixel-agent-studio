# Quy Trình Tạm Dừng & Phục Hồi Khi Hết Quota (HTTP 429 / Quota Recovery)

Hệ thống tuân thủ chặt chẽ chính sách **`retryOn429: false`**, **`autoUpgradePlan: false`**, **`autoBuyCredits: false`**.

## 1. Khi gặp lỗi Quota / `resource_exhausted` / HTTP 429
1. **Dừng ngay lập tức** các lệnh gọi model bị giới hạn — **KHÔNG** retry liên tục trong vòng lặp.
2. Lưu trạng thái checkpoint ngay bằng CLI:
   ```bash
   node studio/tools/task-board.mjs quota-pause --project <project-id> --reason "HTTP 429 quota reached" --json
   ```
3. Checkpoint được ghi tại `projects/<project-id>/timeline/checkpoint.json` kèm danh sách các **tác vụ cục bộ có thể tiếp tục chạy offline** (`local_runnable_tasks`) mà không tốn token model (ví dụ: `ingest-footage.py`, `audio-pipeline.py`, `technical-video-qa.py`, `render-manager.mjs`, `validate-studio.mjs`).
4. Ở chế độ **Gemini Only**, tuyệt đối không tự động chuyển sang model bên thứ ba (Claude Opus/Sonnet).

## 2. Tiếp tục công việc (Resume)
1. Kiểm tra trạng thái hiện tại:
   ```bash
   node studio/tools/studio-cli.mjs studio-status --project <project-id> --json
   ```
2. Khi quota hồi phục hoặc người dùng đã đổi sang model Gemini còn quota:
   ```bash
   node studio/tools/task-board.mjs resume --project <project-id> --clear-quota --json
   ```
   Hoặc dùng lệnh tổng hợp `node studio/tools/studio-cli.mjs studio-resume --project <project-id> --json`.
3. Không chạy lại các bước đã `COMPLETED` và có sẵn artifact hợp lệ trong cache (`studio/memory/.cache/`).
