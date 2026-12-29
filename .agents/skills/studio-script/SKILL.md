---
name: studio-script
description: "Viết kịch bản tiếng Việt 9 cột và lời đọc voiceover tự nhiên khớp thời lượng."
---

# /studio-script

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 2 — CREATIVE DEVELOPMENT`).

## Agent phụ trách chính
- **`creative-writer`** (xem `.agents/agents/creative-writer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-script --project <project-id> --json
```

## Đầu ra mong đợi
- scripts/script-v1.md, scripts/script-final.md, scripts/voiceover-script.txt, scripts/script-timeline.json, scripts/on-screen-text.json

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-script` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
