---
name: studio-footage
description: "Kiểm kê video thô chỉ đọc, đánh giá chất lượng, trùng lặp và cảnh còn thiếu."
---

# /studio-footage

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 3 — PRE-PRODUCTION`).

## Agent phụ trách chính
- **`visual-director`** (xem `.agents/agents/visual-director.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-footage --project <project-id> --json
```

## Đầu ra mong đợi
- analysis/asset-manifest.json, analysis/footage-analysis.json, analysis/selected-clips.json, analysis/missing-shots.md

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-footage` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
