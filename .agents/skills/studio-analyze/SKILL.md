---
name: studio-analyze
description: "Phân tích video mẫu offline (14 đặc điểm), trích xuất style.json và contact sheets."
---

# /studio-analyze

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 1 — REFERENCE ANALYSIS`).

## Agent phụ trách chính
- **`film-director`** (xem `.agents/agents/film-director.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-analyze --project <project-id> --file <video.mp4> [--slug <slug>] --json
```

## Đầu ra mong đợi
- analysis/style.json, analysis/reference-analysis.json, analysis/reference-<slug>/frames/

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-analyze` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
