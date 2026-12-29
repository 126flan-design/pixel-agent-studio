---
name: studio-auto
description: "Điều phối tự động toàn bộ quy trình 10 phase từ brief đến gói bàn giao cuối."
---

# /studio-auto

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 0 → PHASE 9`).

## Agent phụ trách chính
- **`executive-producer`** (xem `.agents/agents/executive-producer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-auto --project <project-id> --json
```

## Đầu ra mong đợi
- Kế hoạch điều phối đầy đủ 10 phase và gợi ý bước tiếp theo

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-auto` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
