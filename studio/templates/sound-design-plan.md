# Sound Design Plan — Kế Hoạch Giọng Đọc, Âm Thanh & Phụ Đề

- **Project ID:** `{{project_id}}`
- **Phụ trách:** `sound-designer` (Agent 06)
- **Chế độ xử lý:** **100% Cục bộ (Offline Local CPU)** — `whisper.cpp/main` (`v1.5.5`) + model đa ngôn ngữ `whisper.cpp/ggml-small.bin` (`--lang vi`, tối đa 1 tiến trình Whisper đồng thời) + Remotion bundled FFmpeg + Python PyAV.
- **Ràng buộc bảo mật & chi phí:** `paid_api_used: false` — **Tuyệt đối không gọi ElevenLabs hay API trả phí, không tự tải nhạc có bản quyền từ video mẫu, không tự nhân bản giọng nói trái phép.**

---

## 1. Kiểm Kê Nguồn Âm Thanh Đầu Vào (`input/{voiceover,music,sfx}/`)

| Loại âm thanh | Tệp đầu vào (Read-Only) | Quyền sử dụng | Trạng thái kiểm tra |
| --- | --- | --- | --- |
| **Voiceover (user-voice / Giọng thật)** | `{{vo_input_file_or_none}}` | `user-provided` | `{{vo_status}}` *(Nếu trống → ghi `NOT_TESTED` trung thực cho tiếng Việt)* |
| **Nhạc nền (BGM)** | `{{bgm_input_file_or_none}}` | `{{bgm_license}}` | `{{bgm_status}}` |
| **Hiệu ứng âm thanh (SFX)** | `{{sfx_input_files_or_none}}` | `{{sfx_license}}` | `{{sfx_status}}` |

---

## 2. Mục Tiêu Kỹ Thuật Âm Thanh & Audio Ducking (§VIII)

| Thông số kỹ thuật | Mục tiêu chuẩn | Công cụ đo / xử lý cục bộ |
| --- | --- | --- |
| **Integrated Loudness** | **`-14` đến `-16 LUFS`** | PyAV `ebur128` / Remotion FFmpeg `loudnorm` |
| **True Peak tối đa** | **`<= -1.0 dBTP`** | PyAV `ebur128` + `alimiter` (chống clipping) |
| **Làm sạch giọng đọc** | Lọc nhiễu nhẹ khi cần (`highpass`/`lowpass`/`afftdn`), không làm méo giọng | PyAV `libavfilter` → xuất `voice-clean.wav` (nếu có VO đầu vào) |
| **Xử lý khoảng lặng & điểm cắt** | Phát hiện khoảng lặng (`silencedetect`), fade ngắn chống click/pop | Remotion FFmpeg `silencedetect` |
| **Audio Ducking nhạc nền** | Nền `~0.35` → hạ xuống `~0.10–0.14` (mặc định `0.12`, ramp `8 frames`) khi có lời thoại | Đồng bộ theo `audio-timeline.json` |

---

## 3. Bảng Thiết Kế Hiệu Ứng Âm Thanh (SFX Cues) & Đồng Bộ Nhịp (Beat Sync)

| Thời gian (s) | Cảnh | Loại SFX / Nhịp | Mục đích cảm xúc / thị giác | Nguồn tệp hợp lệ | Mức âm lượng tương đối |
| --- | --- | --- | --- | --- | --- |
| `00:00.0` | Scene 1 | `{{sfx_1_type}}` | Mở hook tạo sự chú ý tức thì | `{{sfx_1_file}}` | `-12 dB` |
| `00:03.5` | Scene 1→2 | `{{sfx_2_type}}` | Chuyển cảnh mượt (J-cut / whoosh nhẹ) | `{{sfx_2_file}}` | `-14 dB` |
| `00:07.0` | Scene 2→3 | `{{sfx_3_type}}` | Điểm nhấn cao trào / hiện chữ quan trọng | `{{sfx_3_file}}` | `-12 dB` |
| `00:11.0` | Scene 3→4 | `{{sfx_4_type}}` | Chốt CTA ấm áp, rõ ràng | `{{sfx_4_file}}` | `-14 dB` |

---

## 4. Quy Trình Tạo Phụ Đề Tiếng Việt & Kiểm Tra Chính Tả

1. **Nhận diện cục bộ:** Chạy `whisper.cpp/main` với model đa ngôn ngữ `ggml-small.bin` (`-l vi`) thông qua `studio/tools/transcribe-project.mjs` (có cache `SHA256 + mtime + size`).
2. **Xuất đồng bộ:** Tạo `transcript.json`, `word-timestamps.json`, `captions.srt`, `captions.json`, `audio-timeline.json`, `audio-quality-report.json`.
3. **Hiệu đính chính tả tiếng Việt:** Đối chiếu 100% đầu ra Whisper với `scripts/script-final.md` để sửa dấu tiếng Việt, tên riêng, thuật ngữ thương hiệu; đảm bảo mỗi nhịp phụ đề **tối đa 2 dòng ngắn** và khớp thời điểm nói.
4. **Báo cáo trung thực:** Nếu chưa có file voiceover tiếng Việt, đánh dấu rõ `status: "NOT_TESTED"` trong `audio-quality-report.json` và không giả tạo transcript.
