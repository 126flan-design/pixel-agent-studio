---
name: studio-idea
description: "Phát triển ít nhất 5 hướng concept video TikTok trẻ trung, gần gũi sinh viên VN."
---

# /studio-idea

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 1 — RESEARCH AND IDEATION`).

## Agent phụ trách chính
- **`creative-writer`** (xem `.agents/agents/creative-writer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-idea --project <project-id> --json
```

## Đầu ra mong đợi
- scripts/creative-concepts.md

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-idea` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
