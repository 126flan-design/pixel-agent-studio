---
name: transcribe-vietnamese
description: Nhận diện giọng nói tiếng Việt offline chạy CPU bằng @remotion/install-whisper-cpp (model small đa ngôn ngữ) và xuất phụ đề đồng bộ từng từ chuẩn TikTok 2 dòng.
---

# Skill: Transcribe Tiếng Việt Đồng Bộ Từng Từ (CPU Offline)

## Khi nào sử dụng
Mỗi khi người dùng cung cấp file voiceover (`public/audio/*.mp3|wav|m4a`) hoặc video thô có lời thoại tiếng Việt cần tạo phụ đề đồng bộ từng từ và khóa timeline cắt cảnh.

## Điều kiện tiên quyết
- `whisper.cpp/main` (v1.5.5 CPU) và `whisper.cpp/ggml-small.bin` (model `small` đa ngôn ngữ).
- Nếu chưa có, chạy một lần (không cần `sudo`, không dùng GPU/WebGPU):
  ```bash
  npm run whisper:setup
  ```

## Lệnh thực thi chuẩn
```bash
node scripts/transcribe-vi.mjs <duong-dan-file-audio-hoac-video> --lang vi --fps 30 [--out out/captions/<ten>]
```

## Kết quả đầu ra (không ghi đè file gốc)
- `captions-words.json`: Mảng `Caption[]` chuẩn `@remotion/captions` có `startMs` / `endMs` theo từng từ/token.
- `tiktok-cues.json`: Mảng `WordSyncedCue[]` đã gom trang TikTok tối đa **2 dòng cân đối** kèm `tokens[]` (`startFrame`, `endFrame`) để nạp thẳng vào `src/captions/WordSyncedCaptions.tsx`.
- `transcript.txt`: Toàn văn bản tiếng Việt để rà soát chính tả, dấu thanh và từ cấm trước khi dựng.

## Kiểm soát chất lượng bắt buộc
1. Kiểm tra lại danh từ riêng tiếng Việt / tên thương hiệu (ví dụ: `Sample Brand`, `Sample Mascot`) trong `tiktok-cues.json` trước khi render.
2. Tuyệt đối không gửi file audio lên bất kỳ dịch vụ đám mây hay API trả phí nào.
