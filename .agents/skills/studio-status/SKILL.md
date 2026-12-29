---
name: studio-status
description: "Xem trạng thái task board, khóa file, checkpoint, quota và lỗi validate dự án."
---

# /studio-status

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`OPERATIONS`).

## Agent phụ trách chính
- **`executive-producer`** (xem `.agents/agents/executive-producer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-status --project <project-id> --json
```

## Đầu ra mong đợi
- JSON tổng hợp từ task-board.mjs status và validate-studio.mjs --project

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-status` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
