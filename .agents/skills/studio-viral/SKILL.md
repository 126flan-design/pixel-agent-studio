---
name: studio-viral
description: "Phân tích insight, tạo 10 chọn 3 hook, A/B testing và kế hoạch giữ chân người xem."
---

# /studio-viral

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 1 — RESEARCH AND IDEATION`).

## Agent phụ trách chính
- **`viral-strategist`** (xem `.agents/agents/viral-strategist.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-viral --project <project-id> --json
```

## Đầu ra mong đợi
- analysis/audience-insight.md, analysis/trend-report.md, analysis/hook-candidates.json, analysis/retention-plan.json, analysis/viral-strategy.md

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-viral` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
