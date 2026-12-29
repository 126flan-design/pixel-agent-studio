---
name: studio-learn
description: "Ghi nhớ feedback đã xác nhận vào bộ nhớ dài hạn (không dữ liệu giả/secret)."
---

# /studio-learn

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 9 — CONTINUOUS IMPROVEMENT`).

## Agent phụ trách chính
- **`executive-producer`** (xem `.agents/agents/executive-producer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-learn --project <project-id> --brand <brand-id> --type user|brand|lesson|mistake --summary "<nội dung>" --confirmed --json
```

## Đầu ra mong đợi
- studio/memory/feedback-history.json, studio/memory/lessons-learned.md

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-learn` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
