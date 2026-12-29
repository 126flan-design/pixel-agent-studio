---
name: studio-director
description: "Lập storyboard, shot-list và hướng dẫn quay chi tiết khi chưa có video thô."
---

# /studio-director

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 2–3 — PRE-PRODUCTION`).

## Agent phụ trách chính
- **`film-director`** (xem `.agents/agents/film-director.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-director --project <project-id> --json
```

## Đầu ra mong đợi
- storyboard/director-treatment.md, storyboard/storyboard.json, storyboard/shot-list.csv, storyboard/filming-guide.md

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-director` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
