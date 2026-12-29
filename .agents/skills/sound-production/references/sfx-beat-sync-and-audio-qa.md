# Reference Module: SFX Design, Beat Synchronization & Audio Quality Control (`sound-production`)

Tài liệu chuyên sâu cho **Agent 06 (`sound-designer`)** bao phủ 3 sub-skill hoàn thiện âm thanh và kiểm định kỹ thuật: **`sound-effect-design`**, **`beat-synchronization`**, và **`audio-quality-control`**.

---

## Sub-skill: `sound-effect-design`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế hệ thống hiệu ứng âm thanh (SFX) có chủ đích, tiết chế và tinh tế — tăng sức nặng cảm giác cho chuyển cảnh, chữ xuất hiện, và hành động chính — **chỉ sử dụng nguồn âm thanh hợp lệ** (`input/sfx/` hoặc thư viện có giấy phép rõ ràng, cấm tách âm từ video mẫu).
- **Kích hoạt**: Ở Phase 4 khi đã có `storyboard.json`, `script-timeline.json` và `on-screen-text.json`.

### 2. Input / Output & Schema
- **Inputs**: `storyboard.json`, `script-timeline.json`, `on-screen-text.json`, `projects/<project-id>/input/sfx/` (chỉ đọc).
- **Outputs sở hữu độc quyền**:
  - Mảng `sfx_cues[]` trong `projects/<project-id>/timeline/audio-timeline.json`.
  - Bảng điểm SFX & bản quyền trong `projects/<project-id>/analysis/sound-design-plan.md`.
- **Schema chuẩn mỗi cue SFX**:
  ```json
  {
    "sfx_id": "SFX-01",
    "type": "soft-whoosh",
    "source_path": "projects/sample-brand-demo/input/sfx/soft-whoosh.wav",
    "usage_rights": "licensed",
    "start_frame": 84,
    "duration_frames": 12,
    "volume": 0.45,
    "purpose": "Nhấn chuyển cảnh mượt từ Hook sang Hành động nuôi Sample Mascot"
  }
  ```

### 3. Quy trình từng bước
1. **Phân loại 4 nhóm SFX chuẩn TikTok chuyên nghiệp**:
   - **Hook & Attention**: `riser` nhẹ, `pop` gọn, `camera-shutter` ở 0–3 giây đầu để kích thích chú ý.
   - **Transition**: `soft-whoosh`, `swipe`, `page-turn` đặt trùng trung điểm chuyển cảnh (`transitionStartFrame + Math.floor(transitionDuration / 2)`).
   - **Action / Micro-feedback**: `coin-drop`, `sparkle-chime`, `ui-tap` khớp chính xác khung hình có đồng xu rơi vào Sample Mascot hoặc thẻ số liệu bật lên.
   - **Payoff / CTA**: `warm-chime` hoặc `ding` nhẹ tạo cảm giác hoàn thiện tích cực.
2. **Nguyên tắc tiết chế (Anti-Spam SFX)**:
   - Video 10–15s: chỉ đặt **3–6 SFX** có chủ đích rõ ràng; video 30s: **6–12 SFX**.
   - Không bao giờ chèn hiệu ứng cười giả, tiếng còi hơi chói tai, hay chuỗi pop liên thanh gây rẻ tiền/nhiễu lời thoại.
3. **Kiểm tra nguồn gốc bản quyền SFX**:
   - Chỉ gắn `source_path` tới file thực tế có trong `projects/<id>/input/sfx/` hoặc tài nguyên đã ghi rõ giấy phép (`user_owned` / `brand_provided` / `licensed`).
   - Nếu `input/sfx/` trống, đánh dấu cue trong `sound-design-plan.md` ở trạng thái `"OPTIONAL_NEEDS_LICENSED_ASSET"` (không bịa đường dẫn giả và tuyệt đối không tách âm từ `input/references/`).
4. **Cân chỉnh âm lượng SFX**: Đặt `volume` trong khoảng `0.30–0.65` (thấp hơn giọng đọc `6–10 dB`) để SFX nâng đỡ hình ảnh mà không giật mình hay làm nhảy True Peak vượt `-1.0 dBTP`.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Mỗi SFX đều gắn lý do cụ thể (`purpose`) khớp chính xác với 1 sự kiện thị giác trong `storyboard.json`.
- [ ] 100% file SFX tham chiếu đều có nguồn bản quyền rõ ràng; 0 file tách từ video mẫu.
- [ ] Không có 2 SFX lớn chồng cùng một frame gây quá tải đỉnh sóng (peak clipping).

### 5. Xử lý lỗi & Rào chắn an toàn
- **Không có thư viện SFX cục bộ**: Tuyệt đối không chạy lệnh tải ngẫu nhiên từ trang web không kiểm chứng; giữ video sạch với giọng đọc + BGM (hoặc báo rõ trong `sound-design-plan.md` danh sách 3–5 SFX gợi ý để người dùng đặt vào `input/sfx/`).

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong demo Sample Campaign 12 giây (4 cảnh): chỉ điểm đúng 4 SFX tinh tế — `SFX-01` `soft-pop` tại frame 12 (tiêu đề Hook bật ra), `SFX-02` `soft-whoosh` tại frame 88 (chuyển cảnh 1→2), `SFX-03` `coin-chime` tại frame 150 (đồng xu vàng rơi vào Sample Mascot), `SFX-04` `warm-ding` tại frame 305 (thẻ CTA hiện sáng).

---

## Sub-skill: `beat-synchronization`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Phân tích năng lượng âm thanh (RMS envelope và đỉnh transient) của nhạc nền hoặc giọng đọc để xác định chính xác các mốc nhịp (`beat_frames` ở `30 FPS`), giúp `video-editor` khóa điểm cắt cảnh, phóng camera và bật chữ đúng phách âm thanh.
- **Kích hoạt**: Ở Phase 4 khi dự án có file nhạc nền trong `input/music/` hoặc cần học tỷ lệ đồng bộ cắt–nhịp (`cutToAudioTransientSyncPct`) từ `analysis/style.json`.

### 2. Input / Output & Schema
- **Inputs**: File nhạc nền trong `projects/<id>/input/music/*` (chỉ đọc), `analysis/style.json` (mục `audioAndSfx`), `fps = 30`.
- **Output sở hữu độc quyền**: Mảng `beat_markers[]` và `cut_sync_targets[]` trong `projects/<project-id>/timeline/audio-timeline.json`.
- **Schema chuẩn `beat_markers[]`**:
  ```json
  {
    "fps": 30,
    "estimated_bpm": 116,
    "beat_markers": [
      { "time_sec": 0.52, "frame": 16, "strength_db_over_rms": 8.4, "type": "strong_beat" },
      { "time_sec": 2.58, "frame": 77, "strength_db_over_rms": 9.1, "type": "cut_anchor" }
    ]
  }
  ```

### 3. Quy trình từng bước
1. **Giải mã PCM thuần trên CPU bằng PyAV `19.0.2` (không cần `numpy`/`librosa`)**:
   - Đọc luồng âm thanh ở `16 kHz` mono dạng mảng mẫu `array('h')` (stdlib `array` + `math`), chia cửa sổ khung năng lượng `33.33ms` (khớp đúng 1 frame ở `30 FPS`).
2. **Phát hiện đỉnh transient theo chuẩn đã kiểm chứng của repo (`scripts/analyze-reference.py`)**:
   - Tính mức năng lượng trung bình cục bộ (local RMS trong cửa sổ `0.5s`) và đánh dấu điểm transient khi năng lượng tức thời vượt **`+7.0 dB` so với local RMS** (cùng ngưỡng đã kiểm chứng trong `analyze-reference.py`).
   - Lọc tối thiểu khoảng cách giữa 2 beat `>= 0.25s` (`7–8 frames`) để không bắt trùng sóng dội.
3. **Ước lượng BPM & chọn điểm neo cắt cảnh (`cut_anchor`)**:
   - Tính trung vị khoảng cách giữa các đỉnh mạnh để ước lượng nhịp `BPM` (ghi rõ nhãn `"estimated"`).
   - Ưu tiên chọn các đỉnh mạnh gần mốc chuyển cảnh dự kiến trong `storyboard.json` (lệch trong khoảng `±10 frames`) để dịch điểm cắt về đúng phách mà không phá vỡ thời lượng lời thoại.
4. **Quy tắc ưu tiên lời thoại trên nhịp nhạc**:
   - Trong video có voiceover tiếng Việt, **nhịp kết thúc câu thoại và khoảng thở tự nhiên luôn được ưu tiên cao hơn beat nhạc**; chỉ căn chỉnh cắt theo beat nhạc trong biên độ `±4–6 frames` hoặc tại các đoạn không có thoại.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Toàn bộ `frame` trong `beat_markers[]` là số nguyên hợp lệ trong `[0, totalFrames]`.
- [ ] Tỷ lệ chuyển cảnh khớp nhịp đạt mục tiêu (nếu có nhạc nền: đặt cắt cảnh trong phạm vi `±2 frames` so với `cut_anchor` gần nhất khi không làm cụt thoại).
- [ ] Nếu không có nhạc nền, ghi `"beat_markers": []` và `"sync_mode": "speech_pacing_only"` (không bịa BPM).

### 5. Xử lý lỗi & Rào chắn an toàn
- **Nhạc nền ambient / không có trống rõ ràng**: Giảm ngưỡng phát hiện xuống `+4.5 dB` cho điểm chuyển hòa âm hoặc chuyển sang đồng bộ theo nhịp câu thoại (`speech_pacing_only`), ghi rõ lý do trong `sound-design-plan.md`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Với bản nhạc nền acoustic tươi vui `116 BPM` cho video Sample Campaign 12s, `beat-synchronization` phát hiện các phách mạnh tại frame `16`, `77`, `155`, `248`, `310` và đề xuất `video-editor` đặt chuyển cảnh 1→2 tại frame `77`, đồng xu rơi tại frame `155`, và thẻ CTA bật sáng tại frame `248` — tạo cảm giác video "ăn nhịp" chuyên nghiệp.

---

## Sub-skill: `audio-quality-control`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tự kiểm định định lượng toàn bộ sản phẩm âm thanh và phụ đề trước khi bàn giao sang `video-editor` và `quality-controller`, phát hiện sớm clipping, sai LUFS, lệch độ dài A/V, tiếng ồn/khoảng lặng bất thường, và xuất báo cáo `audio-quality-report.json` trung thực tuyệt đối.
- **Kích hoạt**: Bắt buộc chạy ở bước cuối cùng của `sound-designer` (Phase 4 & Phase 6) và sau mỗi vòng sửa lỗi âm thanh từ `quality-controller`.

### 2. Input / Output & Schema
- **Inputs**: `voice-clean.wav` (nếu có), `transcript.json`, `word-timestamps.json`, `captions.srt`, `captions.json`, `audio-timeline.json`, và `studio/config/studio.config.json`.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/audio-quality-report.json`.
- **Schema chuẩn `audio-quality-report.json`**:
  ```json
  {
    "project_id": "sample-brand-demo",
    "status": "PASS | FAIL | NOT_TESTED",
    "audio_present": true,
    "vietnamese_transcription_status": "PASS | NOT_TESTED",
    "measured_metrics": {
      "integrated_lufs": -14.9,
      "true_peak_dbtp": -1.25,
      "lra_lu": 6.2,
      "clipping_samples": 0,
      "duration_sec": 12.14,
      "sample_rate_hz": 48000,
      "channels": 1,
      "unexpected_silence_segments": []
    },
    "targets": { "lufs_min": -16.0, "lufs_max": -14.0, "true_peak_max_dbtp": -1.0 },
    "caption_checks": {
      "max_lines_le_2": true,
      "vietnamese_diacritics_intact": true,
      "timestamp_monotonic": true
    },
    "disclosure": "Đo kiểm định lượng bằng PyAV ebur128/volumedetect + Remotion FFprobe/silencedetect; không giả lập nghe trực tiếp bằng tai người."
  }
  ```

### 3. Quy trình từng bước
1. **Xử lý nhánh không có âm thanh đầu vào (Honest `NOT_TESTED` Gate)**:
   - Nếu không có file voiceover/nhạc trong `input/`, ghi `"status": "NOT_TESTED"`, `"audio_present": false`, `"vietnamese_transcription_status": "NOT_TESTED"`, `"measured_metrics": null`, giải thích rõ nguyên nhân. **Cấm tuyệt đối** điền số LUFS giả để làm đẹp báo cáo.
2. **Chạy công cụ đo định lượng cục bộ**:
   `python3 studio/tools/audio-pipeline.py --input projects/<id>/analysis/voice-clean.wav --out-dir projects/<id>/analysis --json`
   Kết hợp `npx remotion ffprobe -v quiet -print_format json -show_format -show_streams` để xác minh định dạng, `sample_rate`, `channels`, `duration`.
3. **Kiểm định 6 cổng kỹ thuật bắt buộc**:
   - Integrated Loudness nằm trong `[-16.0, -14.0] LUFS`.
   - True Peak `<= -1.0 dBTP`.
   - `clipping_samples === 0`.
   - Không có khoảng lặng bất thường `> 1.0s` giữa lời thoại hoặc mất tiếng ở cuối câu.
   - Độ dài audio khớp khung thời lượng của `audio-timeline.json` và `captions.json` (sai số `<= 0.1s`).
   - Toàn bộ file trong `audio-timeline.json` có `usage_rights` hợp lệ.
4. **Ghi chú trung thực giới hạn kiểm tra (Anti-Hallucination Disclosure)**:
   - Luôn ghi rõ trong `disclosure` những gì đã đo bằng công cụ kỹ thuật (`ebur128`, `volumedetect`, `silencedetect`, `ffprobe`) và không bao giờ khẳng định "đã nghe bằng tai" nếu chỉ phân tích số liệu/transcript.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `audio-quality-report.json` hợp lệ JSON, phản ánh đúng 100% số đo thực tế từ PyAV + FFprobe.
- [ ] Mọi vi phạm vượt `-1.0 dBTP` hoặc ngoài dải `-16..-14 LUFS` đều bị đánh dấu `FAIL` và sửa ngay trước khi giao `video-editor`.
- [ ] Không chứa bất kỳ chỉ số giả lập nào khi thiếu file đầu vào.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Phát hiện clipping hoặc sai LUFS sau chuẩn hóa**: Quay lại `loudness-normalization` giảm target xuống `-15.2 LUFS` và đặt PyAV `alimiter=limit=-1.3dB`, rồi đo lại cho đến khi `PASS`.
- **Phát hiện sai sót không thể tự khắc phục (voiceover gốc bị rè nặng/cắt cụt câu)**: Đánh dấu `status: "FAIL"` kèm bằng chứng đo đạc và báo `executive-producer` yêu cầu người dùng cung cấp file sạch.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi kiểm tra dự án `sample-brand-studio-12s` ở chế độ chưa có voiceover tiếng Việt (`input/voiceover/` trống), `audio-quality-control` xuất `audio-quality-report.json` với `"status": "NOT_TESTED"`, `"vietnamese_transcription_status": "NOT_TESTED"`, kèm xác nhận riêng rằng `whisper.cpp/main` và `ggml-small.bin` đã sẵn sàng trên máy cho đợt thu âm tiếp theo — đảm bảo 100% minh bạch với `quality-controller` và người dùng.
