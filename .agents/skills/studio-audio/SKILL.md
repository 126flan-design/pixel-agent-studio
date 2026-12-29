---
name: studio-audio
description: "Xử lý voiceover offline bằng Whisper.cpp CPU, tạo phụ đề SRT và đo LUFS/clipping."
---

# /studio-audio

Lệnh vận hành thuộc **Pixel Agent Studio v1.0.0** (`PHASE 4 — PRODUCTION`).

## Agent phụ trách chính
- **`sound-designer`** (xem `.agents/agents/sound-designer.md`)

## Thực thi bằng CLI cục bộ (Zero Paid API)
```bash
node studio/tools/studio-cli.mjs studio-audio --project <project-id> [--input <audio>] [--lang vi] --json
```

## Đầu ra mong đợi
- analysis/audio-quality-report.json (+ transcript.json, word-timestamps.json, captions.srt khi có audio)

## Lưu ý bảo mật & nền tảng
- Chạy 100% cục bộ, không dùng `sudo`, không gọi API trả phí, không ghi đè `out/previews/demo.mp4` hoặc tài nguyên gốc trong `input/`.
- Tự động gợi ý slash command `/studio-audio` trong giao diện Antigravity chỉ khả dụng khi mở trực tiếp thư mục `.` làm workspace root; trong mọi môi trường đều có thể gọi trực tiếp qua `studio/tools/studio-cli.mjs`.
