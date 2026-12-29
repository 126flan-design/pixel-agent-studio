# Reference Module: Audio Cleaning, Loudness Normalization & Audio Ducking (`sound-production`)

Tài liệu chuyên sâu cho **Agent 06 (`sound-designer`)** bao phủ 3 sub-skill về xử lý tín hiệu âm thanh cục bộ trên CPU: **`audio-cleaning`**, **`loudness-normalization`**, và **`audio-ducking`**.

---

## Sub-skill: `audio-cleaning`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Làm sạch file giọng đọc đầu vào (cắt khoảng lặng chết, giảm ù nền/nhiễu nhẹ, triệt tiếng click tại điểm cắt) bằng **PyAV `19.0.2`** (`highpass`, `lowpass`, `afftdn`, `acompressor`) và **Remotion FFmpeg `n7.1`** (`silencedetect`, `atrim`), xuất `voice-clean.wav` trong trẻo mà **tuyệt đối không làm méo giọng nói tự nhiên**.
- **Kích hoạt**: Ở Phase 4 sau khi có file voiceover hợp lệ trong `projects/<id>/input/voiceover/`, trước bước `loudness-normalization`.

### 2. Input / Output & Schema
- **Inputs (Read-Only)**: File giọng đọc gốc trong `projects/<project-id>/input/voiceover/*`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/analysis/voice-clean.wav` (48kHz / 44.1kHz, 16-bit PCM WAV, chỉ tạo khi có file đầu vào).
  - Mục `cleaning_steps` & `silence_segments` trong `projects/<project-id>/analysis/audio-quality-report.json`.

### 3. Quy trình từng bước
1. **Phân tách đúng bộ lọc giữa Remotion FFmpeg và PyAV (Bắt buộc)**:
   - *Remotion FFmpeg `n7.1`* có sẵn: `silencedetect`, `loudnorm`, `volume`, `atrim`, `adelay`, `apad`, `amix`, `aformat`, `aresample`.
   - *PyAV `19.0.2` (`libavfilter 12.1.102`)* cung cấp các bộ lọc mà Remotion FFmpeg CLI không biên dịch: **`highpass`**, **`lowpass`**, **`afftdn`**, **`acompressor`**, **`alimiter`**, **`sidechaincompress`**, **`ebur128`**, **`volumedetect`**.
   - Chạy qua lệnh thống nhất: `python3 studio/tools/audio-pipeline.py --input <audio> --out-dir projects/<id>/analysis --json`.
2. **Phát hiện khoảng lặng (`silencedetect`)**:
   - Dùng `npx remotion ffmpeg -i <audio> -af silencedetect=noise=-38dB:d=0.45 -f null -` (hoặc PyAV `silencedetect`) để liệt kê mọi khoảng lặng `>= 0.45s`.
   - Rút gọn khoảng lặng chết giữa câu xuống nhịp thở tự nhiên `0.15s–0.25s`, giữ khoảng trống đầu clip `<= 0.10s` để 3 giây đầu TikTok vào giọng ngay lập tức. **Lưu ý**: nếu cắt khoảng lặng làm thay đổi độ dài file, PHẢI chạy `transcribe-project.mjs` trên `voice-clean.wav` (hoặc ánh xạ lại offset) để phụ đề không bị lệch nhịp!
3. **Lọc ù tần số thấp & khử nhiễu nhẹ qua PyAV**:
   - `highpass=f=80`: Cắt tiếng ù quạt/điều hòa/đụng chân micro dưới 80Hz mà không ảnh hưởng độ ấm giọng nam/nữ.
   - `afftdn=nf=-25:nr=8` (chỉ bật khi đo thấy nền nhiễu `> -45 dBFS`): Khử nhiễu FFT mức nhẹ `6–10 dB`, **cấm đẩy `nr > 16`** vì sẽ gây tiếng kim loại méo giọng (robotic artifacts).
   - `acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120`: Nén nhẹ độ động để các âm tiết nhỏ không bị chìm khi nghe bằng loa điện thoại.
4. **Chống tiếng click tại mọi điểm cắt (De-click Micro-Fades)**:
   - Áp dụng fade-in / fade-out `8–15ms` (hoặc cắt tại điểm giao 0 — zero-crossing) ở mọi đoạn nối cắt khoảng lặng để loại bỏ 100% tiếng tách/click.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] File gốc trong `input/voiceover/` hoàn toàn không bị chỉnh sửa (SHA256 không đổi).
- [ ] Khoảng trống đầu giọng nói `<= 0.15s`; không còn khoảng lặng chết `> 0.6s` ngoài ý muốn.
- [ ] Giọng nói tự nhiên, không tiếng ù nền, không méo giọng kim loại, không có tiếng click tại điểm nối.

### 5. Xử lý lỗi & Rào chắn an toàn
- **File gốc đã sạch sẵn (như giọng đọc người dùng thu phòng chuẩn, nền nhiễu `< -55 dBFS`)**: Bỏ qua `afftdn` (chỉ áp `highpass=80Hz` nhẹ nếu cần và chuẩn hóa LUFS) để giữ nguyên 100% chất giọng gốc trung thực.
- **Đầu vào có clipping nặng từ lúc thu**: Báo rõ `CORRUPTED_AUDIO` trong `audio-quality-report.json` và đề nghị người dùng thu/xuất lại thay vì che giấu bằng giảm âm lượng (giảm gain không phục hồi được đỉnh sóng đã bị cắt phẳng).

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi sinh viên thu giọng trong phòng trọ có tiếng quạt máy (`-34 dBFS` nền ồn) và 1.2 giây im lặng trước câu hook: `audio-cleaning` chạy `highpass=f=80` + `afftdn=nf=-28:nr=9` + nén nhẹ `2.5:1` + cắt đoạn im lặng đầu kèm fade-in `10ms`, tạo ra `voice-clean.wav` sắc nét, vào ngay câu đầu tại `0.08s` và không còn tiếng quạt rè.

---

## Sub-skill: `loudness-normalization`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuẩn hóa mức âm lượng tổng thể của giọng đọc và bản phối cuối theo chuẩn phát sóng ngắn TikTok: **Integrated Loudness từ `-14` đến `-16 LUFS`** và **True Peak không vượt quá `-1.0 dBTP`**, tránh hiện tượng video quá nhỏ bị người xem lướt qua hoặc quá to bị nén méo tiếng.
- **Kích hoạt**: Ở Phase 4 (chuẩn hóa `voice-clean.wav`) và Phase 6 (kiểm chuẩn âm lượng bản phối cuối trước khi bàn giao QC).

### 2. Input / Output & Schema
- **Inputs**: `voice-clean.wav` (hoặc bản phối audio dự án), `studio/config/studio.config.json` (`audioTargets`: `lufsMin: -16`, `lufsMax: -14`, `truePeakMaxDbtp: -1.0`).
- **Outputs**: File WAV chuẩn hóa (`projects/<project-id>/analysis/voice-clean.wav`) và số đo xác nhận trong `projects/<project-id>/analysis/audio-quality-report.json`.

### 3. Quy trình từng bước
1. **Đo trước chuẩn hóa (Pass 1 — Measurement)**:
   - Dùng **PyAV `19.0.2` (`ebur128` + `volumedetect`)** hoặc Remotion FFmpeg `loudnorm=I=-15:TP=-1.2:LRA=9:print_format=json` để lấy 4 thông số thực tế: `input_i` (Integrated LUFS), `input_tp` (True Peak dBTP), `input_lra` (Loudness Range), và `input_thresh`.
2. **Áp dụng chuẩn hóa 2 lượt (Pass 2 — Linear Normalization)**:
   - Chạy `python3 studio/tools/audio-pipeline.py --input <audio> --out-dir projects/<id>/analysis --normalize --json` (bên trong sử dụng Remotion FFmpeg `loudnorm` 2-pass với đích `I=-15.0:TP=-1.2:LRA=9:linear=true` hoặc PyAV `alimiter=limit=-1.2dB`).
   - Chọn mục tiêu trung tâm **`-15.0 LUFS`** và trần **`-1.2 dBTP`** để tạo biên an toàn `±1.0 LUFS` và `0.2 dB` dưới ngưỡng cứng `-1.0 dBTP` sau khi mã hóa AAC trong MP4.
3. **Đo hậu kiểm bắt buộc (Post-Normalization Verification)**:
   - Chạy lại PyAV `ebur128` + `volumedetect` trực tiếp trên file đầu ra để xác nhận:
     - `-16.0 <= integrated_lufs <= -14.0`
     - `true_peak_dbtp <= -1.0`
     - `clipping_samples === 0`
4. **Cân bằng tương đối giữa các lớp (Gain Staging cho `video-editor`)**:
   - Voiceover chuẩn hóa ở `-15 LUFS` → phát trong Remotion ở `volume = 1.0`.
   - BGM chuẩn hóa hoặc quy đổi hệ số sao cho khi không có thoại nằm khoảng `-20 đến -22 LUFS` (`baseVolume: 0.35`) và khi có thoại hạ xuống `-28 đến -32 LUFS` (`duckedVolume: 0.12`).
   - SFX nhấn ngắn đặt mức đỉnh `-12 đến -6 dBFS` (`volume: 0.45–0.70`) để nổi rõ nhưng không át giọng.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Integrated Loudness thực đo nằm chính xác trong khoảng **`-14.0` đến `-16.0 LUFS`**.
- [ ] True Peak thực đo **`<= -1.0 dBTP`** (khuyến nghị `<= -1.2 dBTP` trước khi nén AAC).
- [ ] `0` mẫu clipping (`max_volume <= -1.0 dB`).
- [ ] Ghi đầy đủ chỉ số trước và sau chuẩn hóa vào `audio-quality-report.json`.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Clip quá ngắn (< 3 giây)**: Thuật toán EBU R128 integrated gating có thể trả `-70 LUFS` trên tín hiệu quá ngắn; dùng kết hợp `momentary`/`short-term LUFS` + `volumedetect` RMS/peak và ghi chú minh bạch trong báo cáo.
- **LRA (Loudness Range) quá rộng (> 14 LU)**: Chạy nén nhẹ `acompressor` qua PyAV trước bước `loudnorm` để lời nói nhỏ và lớn đều rõ trên loa điện thoại.

### 6. Ví dụ thực tế TikTok Việt Nam
- Bản thu thô `sample-vo-raw.wav` đo được `-21.4 LUFS` và đỉnh `-3.8 dBTP` (quá nhỏ so với mặt bằng TikTok). Sau 2-pass `loudnorm` + kiểm chứng PyAV `ebur128`, `voice-clean.wav` đạt **`-14.9 LUFS`**, True Peak **`-1.25 dBTP`**, `LRA = 6.2 LU`, `0` clipping — sẵn sàng đưa vào Remotion và vượt mượt tiêu chuẩn QA.

---

## Sub-skill: `audio-ducking`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế đường cong tự động giảm âm lượng nhạc nền (BGM) mỗi khi có giọng đọc (voiceover) để **nhạc nền giữ được năng lượng nhưng tuyệt đối không che lời thoại**, kết hợp kỹ thuật chuyển âm J-cut / L-cut mượt mà bằng `src/transitions/presets.ts` và/hoặc PyAV `sidechaincompress`.
- **Kích hoạt**: Ở Phase 4/6 khi dự án có đồng thời giọng đọc và nhạc nền (`music`), hoặc khi `quality-controller` phản ánh nhạc nền lấn lời thoại.

### 2. Input / Output & Schema
- **Inputs**: `analysis/word-timestamps.json` (hoặc `transcript.json`), `input/music/*`, `src/transitions/presets.ts` (`calculateAudioDuckingVolume`, `computeCutOverlapFrames`), `VIDEO_STYLE_GUIDE.md`.
- **Output sở hữu độc quyền**: Trường `speech_intervals[]`, `ducking_config`, và `jl_cuts[]` trong `projects/<project-id>/timeline/audio-timeline.json`.
- **Schema chuẩn `audio-timeline.json` (mục ducking)**:
  ```json
  {
    "fps": 30,
    "ducking_config": {
      "method": "remotion_calculateAudioDuckingVolume",
      "baseVolume": 0.35,
      "duckedVolume": 0.12,
      "rampFrames": 8,
      "mergeGapFrames": 12
    },
    "speech_intervals": [
      { "startFrame": 4, "endFrame": 92 },
      { "startFrame": 106, "endFrame": 248 },
      { "startFrame": 262, "endFrame": 348 }
    ],
    "jl_cuts": [
      { "cutIndex": 1, "type": "j-cut", "overlapFrames": 9, "note": "Vào thoại cảnh 2 sớm 9f trước khi chuyển hình" }
    ]
  }
  ```

### 3. Quy trình từng bước
1. **Tổng hợp khoảng có giọng nói (`speech_intervals`) từ `word-timestamps.json`**:
   - Gom các từ liên tiếp cách nhau `< 400ms` (`12 frames @ 30 FPS`) thành một `speech_interval` liền mạch. Việc gộp khoảng nghỉ nhỏ này giúp tránh hiện tượng nhạc nền bị "thở/giật lên xuống liên tục" (pumping) giữa từng từ.
2. **Thiết lập đường cong ducking tương thích trực tiếp Remotion (`src/transitions/presets.ts:23-62`)**:
   - Thông số chuẩn khớp `VIDEO_STYLE_GUIDE.md`: `baseVolume = 0.35` (lúc không có thoại), `duckedVolume = 0.12` (khoảng `0.10–0.14` lúc có thoại), `rampFrames = 8` (`~267ms` giảm/tăng mượt không giật cục).
   - Công thức `calculateAudioDuckingVolume(frame, speechIntervals, duckingConfig)` hoàn toàn tất định theo `frame`, sẵn sàng cho `video-editor` gắn trực tiếp vào `<Audio volume={(f) => ...} />`.
3. **Phương án nén sidechain nướng cứng (Optional Baked Stem bằng PyAV)**:
   - Khi cần xuất một stem BGM đã ducking sẵn ngoài Remotion, dùng bộ lọc PyAV **`sidechaincompress=threshold=0.03:ratio=4:attack=25:release=280`** (lưu ý: bộ lọc này có trên PyAV `19.0.2`, không có trên Remotion FFmpeg CLI).
4. **Thiết kế J-cut & L-cut tự nhiên (`computeCutOverlapFrames`)**:
   - Dùng `J-cut` (âm thanh cảnh sau vào sớm `6–10 frames` trước khi cắt hình) cho các cú chuyển nhịp giữ chân ở giây thứ 3 và giây thứ 7; dùng `L-cut` (âm thanh cảnh trước vương lại `6–9 frames`) cho các đoạn chuyển cảm xúc ấm áp.
5. **Tạo đệm mượt đầu/cuối nhạc nền**: Fade-in BGM `10–15 frames` ở mở đầu (trừ khi brief cần drop beat ngay khung 0) và fade-out `15–20 frames` ở cuối video để không bị cụt tiếng.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `speech_intervals` được gộp sạch mọi khoảng hở `< 12 frames`, tránh nhạc nền nhấp nhô liên tục.
- [ ] Mức nhạc khi có thoại nằm trong khoảng `0.10–0.14` (thấp hơn giọng đọc ít nhất `12–16 dB`).
- [ ] Ramp chuyển âm mượt `6–10 frames`, 0 tiếng giật mức âm lượng đột ngột.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Nhạc nền có lời hát (vocal BGM) đè lên giọng đọc tiếng Việt**: Từ chối dùng nhạc có lời hát chen vào đoạn thoại — yêu cầu đổi sang bản instrumental/không lời có giấy phép hợp lệ trong `input/music/`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong video 15 giây giới thiệu Sample Campaign: giây `0.0–0.3s` mở intro có nhạc nền tươi vui mức `0.35`, ngay khi giọng đọc người dùng bắt đầu tại frame `9` (`0.3s`), đường cong `calculateAudioDuckingVolume` hạ mượt trong `8 frames` xuống `0.12` suốt đoạn thoại, rồi nhích lên `0.35` trong `0.8s` cuối cùng tại khung CTA đóng kết kèm fade-out êm `15 frames`.
