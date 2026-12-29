# Reference Module: Technical Video QA, Frame Inspection, Vietnamese Proofreading & Audio Verification (`quality-control`)

Tài liệu chuyên sâu cho **Agent 08 (`quality-controller`)** bao phủ 4 sub-skill kiểm định kỹ thuật và xác minh trực quan: **`technical-video-qa`**, **`frame-inspection`**, **`vietnamese-proofreading`**, và **`audio-verification`**.

---

## Sub-skill: `technical-video-qa`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xác minh bằng công cụ đo thực tế toàn bộ thông số kỹ thuật của video đầu ra (độ phân giải, tỷ lệ 9:16, FPS, codec H.264, `yuv420p`, container MP4 phát được, thời lượng, frame đen, frame đứng và chỉ số luồng âm thanh) bằng **Remotion `ffprobe` + PyAV `19.0.2` + Pillow `13.0.0`**, xuất `technical-verification.json`.
- **Kích hoạt**: Bắt buộc chạy đầu tiên mỗi khi nhận `rough-cut.mp4`, `preview-v*.mp4`, hoặc `final.mp4` từ `video-editor`.

### 2. Input / Output & Schema
- **Inputs**: File MP4 mục tiêu (`projects/<id>/{previews,final}/*.mp4`), `studio/config/studio.config.json`, `brief/production-brief.md`.
- **Output sở hữu độc quyền**: `projects/<project-id>/reviews/technical-verification.json` (+ ảnh frame trích xuất trong `projects/<id>/reviews/frames/`).
- **Schema chuẩn `technical-verification.json`**:
  ```json
  {
    "video_path": "projects/sample-brand-studio-12s/final/final.mp4",
    "mode": "final",
    "playable": true,
    "ffprobe": {
      "container": "mp4",
      "width": 1080,
      "height": 1920,
      "aspect_ratio": "9:16",
      "fps": 30.0,
      "video_codec": "h264",
      "pixel_format": "yuv420p",
      "duration_sec": 12.0,
      "has_audio": false,
      "audio_codec": null
    },
    "pyav_checks": {
      "black_segments": [],
      "freeze_segments": [],
      "audio_integrated_lufs": null,
      "audio_true_peak_dbtp": null,
      "audio_clipping_samples": null
    },
    "extracted_frames": [
      "projects/sample-brand-studio-12s/reviews/frames/frame_000.png",
      "projects/sample-brand-studio-12s/reviews/frames/qa-contact-sheet.jpg"
    ],
    "spec_checks_passed": true,
    "blocking_defects_detected": []
  }
  ```

### 3. Quy trình từng bước
1. **Chạy công cụ QA kỹ thuật cục bộ (100% CPU, không dùng `cv2`/`numpy`)**:
   ```bash
   python3 studio/tools/technical-video-qa.py --video <mp4> --out-dir projects/<id>/reviews --expected-min-sec <min> --expected-max-sec <max> --extract-frames --json
   ```
2. **Xác minh 8 cổng cứng (`WRONG_OUTPUT_FORMAT` / `UNPLAYABLE_VIDEO`)**:
   - File tồn tại, giải mã trọn vẹn bằng PyAV từ frame 0 đến frame cuối mà không lỗi decoder (`playable: true`). Nếu hỏng ⇒ phủ quyết **`UNPLAYABLE_VIDEO`**.
   - Với bản **final**: `width === 1080`, `height === 1920` (tỷ lệ `9:16`), `fps` trong `[29.5, 30.5]`, `video_codec === "h264"`, `pixel_format === "yuv420p"`, container `mp4`, và `audio_codec === "aac"` (nếu có luồng âm thanh). Với bản **preview (`--scale=0.5`)**: chấp nhận `540×960` giữ đúng tỷ lệ `9:16`, `30 fps`, `h264`, `yuv420p` và ghi chú rõ cần kiểm lại Full HD ở bản final. Nếu sai định dạng bắt buộc ⇒ phủ quyết **`WRONG_OUTPUT_FORMAT`**.
   - Thời lượng nằm trong `[expected_min_sec, expected_max_sec]` theo brief.
3. **Kiểm tra khung hình đen & đứng hình bằng PyAV `19.0.2`**:
   - Chạy bộ lọc PyAV **`blackdetect=d=0.1:pix_th=0.10`** để bắt mọi đoạn màn hình đen ngoài ý muốn `>= 0.1s`.
   - Chạy bộ lọc PyAV **`freezedetect=n=-60dB:d=1.5`** để bắt mọi đoạn video bị đứng cứng `>= 1.5s`.
4. **Kiểm tra bảo toàn baseline của studio**:
   - Chạy `node studio/tools/validate-studio.mjs --project <id> --check-baselines --json` để xác nhận quá trình render không làm biến đổi `out/previews/demo.mp4` hay các tệp bảo vệ khác.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `technical-verification.json` được sinh từ lần chạy thật trên chính file MP4 đang kiểm duyệt.
- [ ] 0 frame lỗi giải mã, 0 đoạn đen ngoài ý muốn, 0 đoạn đứng hình bất thường.
- [ ] Toàn bộ 7 thông số container/codec/resolution/fps/pix_fmt/duration/audio đều khớp chuẩn.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Chỉ có `ffprobe` chưa đủ kết luận hình ảnh đạt**: Ngay cả khi `technical-verification.json` trả `spec_checks_passed: true`, QC **vẫn bắt buộc** bước sang `frame-inspection` mở xem PNG thực tế trước khi chấm điểm `visual_quality` và `motion_typography`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi chạy `technical-video-qa.py` trên `projects/sample-brand-studio-12s/final/final.mp4`, công cụ xác nhận `1080×1920`, `30.0 fps`, `h264`, `yuv420p`, `duration_sec: 12.00`, `black_segments: []`, `freeze_segments: []`, đồng thời trích xuất 8 khung hình PNG tại các mốc chính (`0.2s`, `1.5s`, `3.2s`, `5.0s`, `6.8s`, `8.5s`, `10.2s`, `11.5s`) và ghép thành `qa-contact-sheet.jpg`.

---

## Sub-skill: `frame-inspection`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Kiểm tra **trực quan bằng mắt thật** trên các ảnh frame PNG và `qa-contact-sheet.jpg` trích xuất từ video (sử dụng tool `view_file`) nhằm phát hiện lỗi bố cục, vi phạm vùng an toàn TikTok, cắt dấu tiếng Việt, lỗi chuyển cảnh, che mặt nhân vật và lỗi hiển thị font — **tuyệt đối chấm dứt hành vi "khẳng định đã xem video khi mới chỉ đọc metadata"**.
- **Kích hoạt**: Bắt buộc ngay sau `technical-video-qa` đối với mọi bản preview và bản final trước khi chấm `visual_quality` (10) và `motion_typography` (5).

### 2. Input / Output & Schema
- **Inputs**: `projects/<project-id>/reviews/frames/*.png`, `projects/<project-id>/reviews/frames/qa-contact-sheet.jpg` (kèm bản vẽ lưới safe-zone chẩn đoán từ `technical-video-qa.py`), và `analysis/visual-style-guide.md`.
- **Outputs**: Nhật ký khung hình đã kiểm tra (`inspected_frames[]`) trong `qa-report.md`, điểm `visual_quality` (`/10`) & `motion_typography` (`/5`), và mọi lỗi hình ảnh kèm đường dẫn ảnh bằng chứng trong `revision-requests.json`.

### 3. Quy trình từng bước
1. **Bắt buộc gọi `view_file` trên ảnh trích xuất (Zero Metadata-Only Claims)**:
   - Mở xem `qa-contact-sheet.jpg` để quan sát tổng thể toàn bộ diễn biến video (mở đầu, từng cảnh, chuyển cảnh, kết thúc).
   - Mở xem chi tiết từng PNG độ phân giải đầy đủ tại: (a) 3 giây đầu (`0.2s`, `1.5s`), (b) giữa mỗi cảnh, (c) ngay tại trung điểm chuyển cảnh, và (d) cảnh CTA cuối.
2. **Kiểm tra 6 hạng mục hình ảnh trên từng frame**:
   - **Vùng an toàn TikTok (`150 / 380 / 60 / 160`)**: Có chữ, logo, con số, nút CTA hoặc phụ đề nào lấn vào vùng trên (`y < 150`), vùng dưới (`y > 1540`), lề trái (`x < 60`), hoặc cụm nút phải (`x > 920`) không?
   - **Dấu tiếng Việt & Fallback Font**: Quan sát kỹ các chữ có dấu kép (`Ắ/Ệ/Ổ/Ử/Ặ/Đ`) xem đỉnh dấu hoặc dấu nặng bên dưới có bị cắt cụt, dính sát dòng kế bên, hay bị nhảy sang font lỗi nét không? (Ghi nhận trung thực nếu render offline rơi về `DejaVu Sans` / `Liberation Sans`.)
   - **Chồng lấn & Che mặt**: Chữ/phụ đề có đè lên khuôn mặt nhân vật, đè lên nhân vật `PixelMascot`, hay hai lớp tiêu đề đè lên nhau giữa chuyển cảnh không?
   - **Tương phản & Độ sạch nền**: Chữ có nổi rõ dễ đọc trên màn hình điện thoại không? Có vết đen hở mép khi `slide` không?
   - **Màu thương hiệu & Chống Fake UI**: Màu sắc có đúng hồ sơ thương hiệu không? Có yếu tố giao diện app giả lập nào lọt vào không?
   - **Frame đen / hỏng / trùng đứng**: Đối chiếu lại mọi điểm nghi ngờ từ `technical-verification.json`.
3. **Ghi bằng chứng cụ thể cho mọi kết luận**:
   - Mọi lỗi hình ảnh trong `revision-requests.json` phải dẫn chính xác tên file ảnh bằng chứng (ví dụ `evidence: "projects/<id>/reviews/frames/frame_003_00m04s.png — phụ đề nằm sát đáy y=1640px vượt ngưỡng safeBottom 1540px"`).

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Đã thực sự gọi `view_file` trên `qa-contact-sheet.jpg` và ít nhất 1 PNG chi tiết cho mỗi cảnh chính.
- [ ] Liệt kê chính xác danh sách tệp PNG đã kiểm tra trong `qa-report.md`.
- [ ] 0 vi phạm vùng an toàn TikTok, 0 cắt dấu tiếng Việt, 0 chữ đè mặt/đè nhau ở bản đạt duyệt.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Không thể trích xuất hoặc mở ảnh frame**: Đánh dấu mục kiểm tra hình ảnh là `BLOCKED` (không bao giờ đánh dấu `PASS` chỉ dựa trên `ffprobe`!).

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong bài test vòng sửa lỗi (`TEST 6`), `frame-inspection` mở `frame_002_00m03s.png` bằng `view_file` và thấy rõ đỉnh dấu mũ chữ `"Tiếp sức"` bị cắt phẳng 4px do container đặt nhầm `overflow: hidden` — lập tức lập `QA-001` dẫn đường dẫn PNG cụ thể để `video-editor` sửa `overflow: "visible"` và `paddingTop: 12`, sau đó mở lại PNG của `v2` xác nhận chóp dấu tròn đầy 100%.

---

## Sub-skill: `vietnamese-proofreading`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Soát lỗi chính tả, dấu thanh, ngữ pháp tự nhiên, danh từ riêng thương hiệu và quy tắc ngắt dòng tiếng Việt trên **toàn bộ chữ hiển thị** (`script-final.md`, `on-screen-text.json`, `captions.srt`, `captions.json`, và chữ hiển thị thực tế trên ảnh PNG frame) để chấm tiêu chí `subtitles_spelling` (`/5`) và kích hoạt phủ quyết **`SEVERE_SUBTITLE_ERROR`** khi sai nghĩa nghiêm trọng.
- **Kích hoạt**: Ở Phase 2 (soát kịch bản), Phase 6 (soát phụ đề) và Phase 7 (đối chiếu chữ hiển thị thực tế trên video).

### 2. Input / Output & Schema
- **Inputs**: `scripts/{script-final.md,on-screen-text.json}`, `timeline/{captions.srt,captions.json}`, và các frame PNG trích xuất từ video.
- **Outputs**: Danh sách lỗi chính tả/dấu trong `revision-requests.json`, mục kiểm định tiếng Việt trong `qa-report.md`, và điểm `subtitles_spelling` (`/5`, `method: "technical"`).

### 3. Quy trình từng bước
1. **Kiểm tra 5 nhóm lỗi chính tả tiếng Việt phổ biến nhất trên TikTok**:
   - **Sai dấu thanh làm đổi nghĩa**: `sẽ/sẻ`, `hỏi/ngã`, `tr/ch`, `s/x`, `d/gi/r`, `n/l`, `c/t` cuối từ (ví dụ `"góp"` vs `"góc"`, `"bữa"` vs `"bửa"`, `"mỗi"` vs `"mỏi"`).
   - **Sai chuẩn chính tả thương hiệu & từ tiếng Anh**: `Sample Brand` (không viết `sample-brand` hay `tên thương hiệu sai`), `Sample Mascot`, `TikTok`.
   - **Lỗi gõ máy / thiếu dấu / mã hóa Unicode hỏng**: chữ mất dấu (`"chuoi ki tu thieu dau"`), ký tự hộp vuông hoặc tách dấu tổ hợp NFD gây lệch dấu (luôn ưu tiên Unicode NFC chuẩn).
   - **Ngắt dòng phụ đề gãy nghĩa**: phụ đề vượt quá 2 dòng, tràn mép màn hình, hoặc ngắt đôi từ ghép như `"Heo" / "Đất"` hay `"tiết" / "kiệm"`.
   - **Lệch giữa phụ đề và lời thoại / kịch bản**: kiểm tra phụ đề có khớp nội dung thật sự đang nói (khi có voiceover) và khớp `on-screen-text.json`.
2. **Phân cấp mức độ nghiêm trọng**:
   - **`BLOCKING` (`SEVERE_SUBTITLE_ERROR`)**: Sai nội dung làm hiểu lầm thông điệp/thương hiệu, cắt cụt dấu khiến sai nghĩa, tràn mất chữ ra ngoài màn hình, hoặc lộ chữ tiếng Anh lỗi từ Whisper.
   - **`MAJOR`**: Lỗi chính tả 1–2 chữ dễ thấy, ngắt dòng 3 dòng rối mắt, sai viết hoa tên thương hiệu.
   - **`MINOR`**: Lỗi dấu câu nhỏ hoặc cân dòng chưa đều dù vẫn đọc hiểu rõ.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 0 lỗi sai chính tả, 0 thiếu/sai dấu thanh, 0 lỗi Unicode NFD lệch dấu trên tất cả tiêu đề và phụ đề.
- [ ] 100% tên thương hiệu viết đúng chuẩn (`Sample Brand`, `Sample Mascot`).
- [ ] Phụ đề tối đa 2 dòng cân đối, không tràn màn hình, không cắt dấu trên ảnh PNG trích xuất.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Đối chiếu ảnh PNG song song với file JSON/SRT**: Một số lỗi không tồn tại trong `captions.json` nhưng lại xuất hiện trên màn hình (do font thiếu glyph hoặc cắt khung CSS) — luôn soát cả file nguồn lẫn chữ hiển thị trong frame PNG.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi phát hiện dòng chữ trên màn hình ghi `"chuoi ki tu thieu dau sample-brand moi ngay"` thiếu dấu và sai chuẩn chữ `Sample Brand`, `vietnamese-proofreading` gắn ngay `SEVERE_SUBTITLE_ERROR` (`BLOCKING`, `responsible_agent: "video-editor"` hoặc `"sound-designer"`), yêu cầu chuẩn hóa Unicode NFC thành `"Nuôi Sample Campaign mỗi ngày"` và xác nhận lại trực tiếp trên ảnh PNG mới.

---

## Sub-skill: `audio-verification`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xác minh độc lập chất lượng kỹ thuật âm thanh của video thành phẩm (Integrated Loudness `-14..-16 LUFS`, True Peak `<= -1.0 dBTP`, 0 clipping, đồng bộ độ dài A/V, không tiếng click/im lặng bất thường, bản quyền âm thanh hợp lệ) bằng đo đạc thực tế — **tuyệt đối không khẳng định đã nghe âm thanh nếu mới đọc transcript, và báo cáo `NOT TESTED` trung thực khi video không có luồng âm thanh/voiceover**.
- **Kích hoạt**: Ở Phase 7 trên file MP4 đầu ra (`preview-v*.mp4` / `final.mp4`) cùng `analysis/audio-quality-report.json`.

### 2. Input / Output & Schema
- **Inputs**: `reviews/technical-verification.json`, `analysis/audio-quality-report.json`, `timeline/audio-timeline.json`, `brief/production-brief.md`, và file MP4 mục tiêu.
- **Outputs**: Mục xác minh âm thanh trong `qa-report.md`, điểm tiêu chí `audio_quality` (`/10`, `method: "technical"`) trong `quality-score.json`, và gắn cờ **`CORRUPTED_AUDIO`** (`BLOCKING`) nếu phát hiện lỗi nghiêm trọng.

### 3. Quy trình từng bước
1. **Kiểm tra sự tồn tại của luồng âm thanh trong MP4 (`ffprobe` `nb_streams` / `audio_codec`)**:
   - **Trường hợp A — Có luồng âm thanh (`has_audio: true`)**:
     - Xác minh codec là `aac` (theo chuẩn MP4 TikTok).
     - Kiểm tra số đo độc lập từ PyAV `ebur128` + `volumedetect` trong `technical-video-qa.py`:
       - Integrated Loudness nằm trong **`-16.0` đến `-14.0 LUFS`**.
       - True Peak **`<= -1.0 dBTP`**.
       - `clipping_samples === 0`.
       - Độ lệch thời lượng giữa luồng video và luồng audio `<= 0.15s`.
       - Không có đoạn mất tiếng bất thường (`silencedetect` kéo dài `> 1.5s` giữa lời thoại).
     - Nếu có clipping nặng, méo tiếng, sai codec hoặc mất tiếng đột ngột trái brief ⇒ gắn ngay **`CORRUPTED_AUDIO`** (`BLOCKING`).
   - **Trường hợp B — Video không có luồng âm thanh (`has_audio: false`, như chế độ Motion Graphics demo khi chưa có voiceover tiếng Việt)**:
     - Kiểm tra `production-brief.md`:
       - Nếu brief **bắt buộc** phải có voiceover/âm thanh ⇒ gắn **`MISSING_MANDATORY_ASSET`** hoặc **`CORRUPTED_AUDIO`** (`BLOCKING`).
       - Nếu brief chấp nhận bản demo hình ảnh không lời (hoặc đang chờ người dùng cung cấp voiceover tiếng Việt) ⇒ ghi trạng thái **`NOT TESTED`** cho kiểm tra giọng đọc/LUFS, **tuyệt đối không bịa số `-15.0 LUFS`**, và nêu rõ giới hạn này trong `qa-report.md` & `rationale` của tiêu chí `audio_quality`.
2. **Xác minh bản quyền âm thanh**: Kiểm tra `sound-design-plan.md` và `audio-timeline.json` bảo đảm 0 nhạc tách từ video mẫu, 0 gọi API trả phí trái phép, 0 nhân bản giọng nói trái phép.
3. **Tuyên bố trung thực phạm vi kiểm tra**: Luôn ghi rõ *"Âm thanh được xác minh bằng công cụ đo định lượng (ffprobe + PyAV ebur128/volumedetect/silencedetect), không có kiểm thính trực tiếp bằng tai người trên môi trường máy chủ không loa"*.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Khi có audio: `aac`, `-16.0 <= LUFS <= -14.0`, `true_peak <= -1.0 dBTP`, `clipping === 0`, lệch A/V `<= 0.15s`.
- [ ] Khi không có audio tiếng Việt: ghi rõ `NOT TESTED` / silent video theo đúng thực tế, 0 chỉ số bịa đặt.
- [ ] Không bao giờ khẳng định đã nghe âm thanh chỉ dựa trên việc đọc `transcript.json`.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Sự khác biệt LUFS giữa `voice-clean.wav` và `final.mp4` sau khi phối nhạc nền**: Vì cộng thêm BGM và nén AAC có thể làm tăng tổng mức năng lượng `+0.5..+1.5 dB`, QC luôn đo trực tiếp trên **file MP4 cuối cùng**, không tin số đo của riêng file WAV trước khi ghép!

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi kiểm duyệt `projects/sample-brand-studio-12s/final/final.mp4` (chưa có voiceover tiếng Việt trong `public/` hay `input/voiceover/`): `audio-verification` xác nhận `ffprobe` trả `has_audio: false` (khớp đúng brief demo hình ảnh cục bộ), ghi trạng thái kiểm tra giọng đọc tiếng Việt là `NOT TESTED` trong `qa-report.md` và `technical-verification.json`, minh bạch tuyệt đối để người dùng biết cần nạp file giọng đọc người dùng nếu muốn xuất bản bản có lời thoại.
