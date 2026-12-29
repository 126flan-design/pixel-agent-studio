---
name: studio-start
description: "Khởi tạo dự án TikTok mới với đủ 9+7 thư mục, brief, task board và checkpoint."
---

# /studio-start

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 0 — INTAKE`).

## Agent phụ trách chính
- **`executive-producer`** (xem `.agents/agents/executive-producer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-start --id <project-id> --title "<tên>" --brand <brand-id> --brief "<brief>" --json
```

## Đầu ra mong đợi
- brief/production-brief.md, timeline/production-plan.json, timeline/task-board.json, timeline/checkpoint.json

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-start` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
