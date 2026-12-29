---
name: studio-review
description: "Kiểm duyệt độc lập theo rubric 100 điểm, 9 lỗi veto và technical-video-qa.py."
---

# /studio-review

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 7 — INDEPENDENT REVIEW`).

## Agent phụ trách chính
- **`quality-controller`** (xem `.agents/agents/quality-controller.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-review --project <project-id> [--video <mp4>|--score-file <json>] --json
```

## Đầu ra mong đợi
- reviews/technical-verification.json, reviews/qa-contact-sheet.jpg, reviews/quality-score.json, reviews/final-approval.json

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-review` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
