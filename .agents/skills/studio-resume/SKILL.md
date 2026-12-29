---
name: studio-resume
description: "Tiếp tục dự án từ checkpoint đã lưu sau khi mất kết nối hoặc hết quota 429."
---

# /studio-resume

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`OPERATIONS — QUOTA RECOVERY`).

## Agent phụ trách chính
- **`executive-producer`** (xem `.agents/agents/executive-producer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-resume --project <project-id> [--clear-quota] --json
```

## Đầu ra mong đợi
- Danh sách nhiệm vụ pending và tác vụ cục bộ có thể chạy offline

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-resume` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
