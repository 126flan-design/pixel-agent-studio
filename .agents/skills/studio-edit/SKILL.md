---
name: studio-edit
description: "Dựng timeline, motion graphics, phụ đề 2 dòng và bản rough cut bằng Remotion."
---

# /studio-edit

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 4–6 — PRODUCTION & POST`).

## Agent phụ trách chính
- **`video-editor`** (xem `.agents/agents/video-editor.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-edit --project <project-id> --json
```

## Đầu ra mong đợi
- timeline/edit-decision-list.json, timeline/timeline.json, remotion/compositions/*

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-edit` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
