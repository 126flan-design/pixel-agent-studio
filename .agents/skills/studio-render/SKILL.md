---
name: studio-render
description: "Render preview (0.5x) hoặc final Full HD H.264 MP4 an toàn qua render-manager.mjs."
---

# /studio-render

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 8 — FINAL DELIVERY`).

## Agent phụ trách chính
- **`video-editor`** (xem `.agents/agents/video-editor.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-render --project <project-id> --composition <CompId> --out <mp4> --mode preview|final --json
```

## Đầu ra mong đợi
- previews/*.mp4 hoặc final/*.mp4, timeline/render-report.json

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-render` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
