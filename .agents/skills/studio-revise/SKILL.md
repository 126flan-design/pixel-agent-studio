---
name: studio-revise
description: "Sửa lỗi theo revision-requests.json của QC (tối đa 3 vòng sửa tự động)."
---

# /studio-revise

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 7 — REVISION LOOP`).

## Agent phụ trách chính
- **`video-editor`** (xem `.agents/agents/video-editor.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-revise --project <project-id> --json
```

## Đầu ra mong đợi
- previews/preview-v2.mp4, timeline/render-report.json

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-revise` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
