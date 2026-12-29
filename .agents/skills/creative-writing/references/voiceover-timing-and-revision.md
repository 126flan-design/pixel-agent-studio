# Reference Module: Voiceover, Script Timing, 9-Col Table & Revision (`creative-writing`)

Tài liệu chuyên sâu cho **Agent 04 (`creative-writer`)** bao phủ 3 sub-skill kỹ thuật hoàn thiện kịch bản: **`voiceover-scriptwriting`**, **`script-timing`**, và **`script-revision`**.

---

## Sub-skill: `voiceover-scriptwriting`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuyển hóa cột lời thoại từ `script-final.md` thành bản lời đọc sạch dấu, đúng nhịp ngắt hơi, sẵn sàng cho **giọng đọc do người dùng cung cấp do người dùng cung cấp** (`voiceover-script.txt`), đồng thời xuất bản kịch bản đầy đủ **9 cột bắt buộc (§VI)** và các file cấu trúc `script-timeline.json` & `on-screen-text.json`.
- **Kích hoạt**: Cuối Phase 2 khi chốt `script-final.md`, và mỗi khi sửa lời thoại ở Phase 5 hoặc Phase 7.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/scripts/script-v1.md`, phản hồi của `film-director` & `quality-controller`, `VIDEO_STYLE_GUIDE.md`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/scripts/script-v1.md` & `script-final.md` (bắt buộc đủ **9 cột §VI**)
  - `projects/<project-id>/scripts/voiceover-script.txt`
  - `projects/<project-id>/scripts/on-screen-text.json`
- **Cấu trúc Bảng Kịch Bản 9 Cột Bắt Buộc (`script-v1.md` & `script-final.md`)**:
  ```markdown
  | Thời gian | Nội dung lời thoại | Hình ảnh tương ứng | Hành động nhân vật | Cảm xúc | Chữ hiển thị trên màn hình | Chuyển cảnh | Gợi ý âm thanh | Mục đích của từng cảnh |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | 00:00.0–00:03.0 | Chỉ vài giây mỗi ngày... | Thẻ 3D nền hồng phấn #FFF6FA, đồng xu vàng rơi nổi bật | Đồng xu đáp xuống bật vòng sáng mềm | Tò mò, tươi sáng | Chỉ vài giây mỗi ngày / nuôi Sample Campaign lớn dần | Fade 10f | Coin drop nhẹ tại 0.6s | Hook 3 giây đầu kéo chú ý tức thì |
  ```
- **Quy chuẩn `voiceover-script.txt` (Sẵn sàng cho giọng đọc do người dùng cung cấp / người dùng tự thu)**:
  - Phần đầu (`CLEAN READ`): văn bản thuần không lẫn ký hiệu markdown, không lẫn ghi chú đạo diễn, dấu câu rõ ràng (`,` nghỉ nhẹ `0.2s`, `.` nghỉ `0.35s`, xuống đoạn nghỉ `0.45s`), chuẩn 100% dấu tiếng Việt và viết hoa thương hiệu (`Sample Brand`, `Sample Mascot`).
  - Phần sau (tùy chọn, ngăn cách rõ bởi `--- ANNOTATED TIMING NOTES ---`): ghi chú nhấn âm, tốc độ và mốc giây tham khảo để người thu âm/giọng đọc do người dùng cung cấp đọc khớp nhịp dựng.
- **Schema `on-screen-text.json` (Chống cắt dấu & tràn dòng theo `VIDEO_STYLE_GUIDE.md`)**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "max_lines": 2,
    "typography_rules": {
      "prefer_sentence_or_title_case": true,
      "avoid_multiline_all_caps": true,
      "safe_zone": { "top": 150, "right": 160, "left": 60, "bottom": 380 }
    },
    "items": [
      {
        "id": "OST-01",
        "scene_id": "S01",
        "start_sec": 0.0,
        "end_sec": 3.0,
        "role": "headline_and_caption",
        "headline": "Chỉ vài giây mỗi ngày",
        "caption_lines": ["Chỉ vài giây mỗi ngày", "nuôi Sample Campaign lớn dần"],
        "line_count": 2,
        "diacritics_checked": true
      }
    ]
  }
  ```

### 3. Quy trình từng bước
1. Rà toàn bộ 9 cột trong `script-final.md`, bảo đảm không cột nào để trống hoặc viết chung chung kiểu `"tùy editor"`.
2. Trích xuất lời thoại sang `voiceover-script.txt`: thay viết tắt khó đọc thành chữ đầy đủ (ví dụ `"3s"` → `"ba giây"` nếu đọc, `"100%"` → `"một trăm phần trăm"`, giữ nguyên `"Sample Brand"`).
3. Kiểm tra `on-screen-text.json`: mỗi khối phụ đề tối đa **2 dòng**, độ dài 2 dòng cân đối (tránh dòng 1 dài 7 từ, dòng 2 trơ trọi 1 từ), **không ngắt giữa từ ghép tiếng Việt** (không tách `"Heo / Đất"` hay `"tiết / kiệm"` sang 2 dòng), hạn chế `ALL CAPS` nhiều dòng để bảo vệ dấu chồng (`Ắ, Ẳ, Ế, Ổ, Ử, Ặ`).
4. Rà soát chính tả toàn bộ văn bản 2 lượt trước khi bàn giao sang `sound-designer` và `video-editor`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Đủ 9/9 cột bắt buộc; `voiceover-script.txt` sạch dấu & sẵn sàng đọc ngay không còn ký hiệu thừa; 100% mục trong `on-screen-text.json` có `line_count <= 2`, cân đối, không cắt từ ghép, đúng chính tả tên thương hiệu.

### 5. Edge Cases & Guardrails
- **Dự án không thu voiceover (Silent Motion-Graphics Demo)**: Vẫn tạo `voiceover-script.txt` với dòng ghi chú đầu file `[OPTIONAL_VO_READY — Dự án hiện chạy chế độ không voiceover; bản lời dẫn này sẵn sàng nếu người dùng thu giọng đọc người dùng sau]` và đồng bộ `on-screen-text.json` để video đọc hiểu trọn vẹn ngay cả khi không có tiếng.

### 6. Ví dụ thực tế Việt Nam
- Dòng phụ đề đạt chuẩn `on-screen-text.json`:
  - ❌ Ngắt xấu: `["Chỉ vài giây mỗi ngày nuôi Heo", "Đất Sample Brand lớn dần"]` (cắt đôi từ ghép `"Sample Mascot"`, lệch độ dài 2 dòng).
  - ✅ Ngắt chuẩn: `["Chỉ vài giây mỗi ngày", "nuôi Sample Campaign lớn dần"]` (5 từ / 6 từ, tròn nghĩa, cân đối hoàn hảo).

---

## Sub-skill: `script-timing`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tính toán và cân chỉnh độ dài kịch bản chính xác theo tốc độ nói tiếng Việt tự nhiên để video không bao giờ bị hụt hơi, đọc quá nhanh hoặc thừa thời lượng so với brief, đồng thời xuất `script-timeline.json` tương thích trực tiếp với `remotion/components/AutoTimeline.ts`.
- **Kích hoạt**: Ngay khi viết xong `script-v1.md`, sau mỗi lần chỉnh sửa lời thoại, và khi đồng bộ với độ dài audio thật từ `sound-designer`.

### 2. Input / Output & Schema
- **Inputs**: `script-v1.md` / `script-final.md`, thời lượng mục tiêu trong `production-brief.md`, `audio-timeline.json` (nếu đã có voiceover thực tế).
- **Output sở hữu độc quyền**: `projects/<project-id>/scripts/script-timeline.json`.
- **Công thức định mức tốc độ tiếng Việt TikTok chuẩn**:
  - Nhịp nói tự nhiên, rõ chữ, trẻ trung: **`140–170 từ/phút` ≈ `2.3–2.8 âm tiết tiếng Việt/giây`** (với tiếng Việt đơn âm tiết, 1 tiếng = 1 âm tiết).
  - Luôn trừ **`0.3–0.5 giây`** tail mượt ở cuối video (`VIDEO_STYLE_GUIDE.md:16`) trước khi tính tổng ngân sách âm tiết:
    - **Video `12 giây`** (11.5s thoại/nhịp + 0.5s tail): **`26–34 âm tiết`**
    - **Video `15 giây`** (14.5s + 0.5s tail): **`34–42 âm tiết`**
    - **Video `30 giây`** (29.5s + 0.5s tail): **`68–84 âm tiết`**
    - **Video `45 giây`** (44.5s + 0.5s tail): **`102–125 âm tiết`**
    - **Video `60 giây`** (59.5s + 0.5s tail): **`136–165 âm tiết`**
- **Schema `script-timeline.json` (tương thích `ScriptBeat[]` trong `remotion/components/AutoTimeline.ts`)**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "target_duration_sec": 12.0,
    "end_tail_sec": 0.4,
    "speaking_rate_syllables_per_sec": 2.59,
    "total_syllables": 30,
    "beats": [
      {
        "id": "beat-01",
        "scene_id": "S01",
        "startSec": 0.0,
        "endSec": 3.0,
        "text": "Chỉ vài giây mỗi ngày",
        "syllableCount": 5,
        "assetType": "motion-graphics",
        "assetPath": null
      }
    ]
  }
  ```

### 3. Quy trình từng bước
1. **Đếm chính xác số âm tiết tiếng Việt của từng cảnh** (cộng thêm `0.25–0.4s` cho mỗi dấu chấm/chuyển cảnh cần khoảng thở).
2. **Kiểm tra tốc độ cục bộ từng cảnh**: Đảm bảo không có cảnh nào vượt quá `3.2 âm tiết/giây` (gây đọc gấp, khán giả không kịp đọc phụ đề) hoặc tụt quá `1.5 âm tiết/giây` (trừ khi cố ý tạo khoảng lặng hình ảnh có chủ đích).
3. **Cân chỉnh nếu lệch ngân sách**: Nếu vượt >10% ngân sách âm tiết → cắt bớt từ thừa/tính từ lặp trước, tuyệt đối không cắt mất hook hay thông điệp chính.
4. **Xuất `script-timeline.json`** đảm bảo các beat nối tiếp khít từ `0.0s` đến `target_duration_sec` (để `film-director` ánh xạ sang `30 FPS` và `video-editor` nạp vào `AutoTimeline.ts`).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Tổng thời lượng các beat bằng đúng `target_duration_sec` (±0.1s); `speaking_rate_syllables_per_sec` nằm trong dải `2.3–2.8` (khi có lời thoại đầy đủ); có `end_tail_sec` `0.3–0.5s`; 100% beat có đủ `id`, `text`, `startSec`, `endSec`, `assetType`.

### 5. Edge Cases & Guardrails
- **Voiceover thực tế của người dùng dài/ngắn hơn dự kiến**: Khi `sound-designer` trả về `word-timestamps.json` từ `whisper.cpp`, ưu tiên cập nhật `script-timeline.json` khớp chính xác theo audio thực tế (hoặc đề xuất cắt gọn thoại nếu vượt giới hạn brief).

### 6. Ví dụ thực tế Việt Nam
- Dự án **Sample Campaign 12.0s**: 4 beat (`0.0–3.0s`, `3.0–6.2s`, `6.2–9.4s`, `9.4–12.0s`, trong đó `11.6–12.0s` là `0.4s` end tail), tổng `30 âm tiết` (~`2.59 âm tiết/giây`) — vừa vặn hoàn hảo để cả người nghe lẫn người đọc phụ đề 2 dòng đều tiếp nhận nhẹ nhàng.

---

## Sub-skill: `script-revision`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tiếp nhận phản hồi có cấu trúc từ `film-director` (tính khả thi Phase 2), `viral-strategist` (hook/retention), `quality-controller` (`revision-requests.json` theo `issue_id` & timestamp) hoặc người dùng, thực hiện chỉnh sửa **chính xác, tối thiểu, có dấu vết** mà không phá hỏng phần đã đạt và không đưa thêm thông tin chưa xác minh.
- **Kích hoạt**: Chuyển từ `script-v1.md` → `script-final.md` ở cuối Phase 2, hoặc khi nhận lệnh sửa `/studio-revise` ở Phase 5 / Phase 7.

### 2. Input / Output & Schema
- **Inputs**: `script-v1.md` / `script-final.md`, `projects/<id>/reviews/revision-requests.json` (lọc các lỗi có `responsible_agent === "creative-writer"`), phản hồi của `film-director`/`viral-strategist`/người dùng.
- **Outputs**: Cập nhật `script-final.md` (có bảng `Revision Changelog`), đồng bộ lại `voiceover-script.txt`, `script-timeline.json`, và `on-screen-text.json`.
- **Bảng Changelog bắt buộc ở cuối `script-final.md`**:
  ```markdown
  ## Nhật Ký Chỉnh Sửa (Revision Changelog)
  | Phiên bản | Nguồn / Issue ID | Timestamp / Cảnh | Nội dung trước sửa | Nội dung sau sửa | Xác nhận kiểm tra lại |
  | --- | --- | --- | --- | --- | --- |
  | v2 | QA-002 | 00:03.0–00:06.2 (S02) | "Tích góp ngay để nhận ưu đãi cực lớn" | "Từ những khoản nhỏ đều đặn mỗi ngày" | Đã xóa ưu đãi không có trong brief; số âm tiết giữ nguyên 8 âm tiết |
  ```

### 3. Quy trình từng bước
1. **Đọc chính xác từng `issue_id` được giao**: Xem kỹ `severity`, `timestamp_start..end`, `evidence`, `fix_instructions` và `verification_condition` trong `revision-requests.json`.
2. **Sửa phẫu thuật (Surgical Edit)**: Chỉ sửa đúng cảnh/câu bị lỗi và các mối nối logic chịu ảnh hưởng trực tiếp — không tự ý viết lại toàn bộ kịch bản đã được duyệt ở những cảnh không có lỗi.
3. **Đồng bộ dây chuyền 4 tệp**: Mỗi khi sửa câu trong `script-final.md`, bắt buộc cập nhật đồng bộ ngay sang `voiceover-script.txt`, `script-timeline.json` (tính lại số âm tiết & thời lượng) và `on-screen-text.json` (kiểm tra lại giới hạn 2 dòng và dấu tiếng Việt).
4. **Kiểm tra hồi quy (Regression Check)**: Rà lại cả 4 chốt chặn (sự thật thương hiệu, 9 cột đầy đủ, tốc độ âm tiết, chính tả tiếng Việt) để bảo đảm sửa lỗi A không đẻ ra lỗi B.
5. **Ghi Changelog và báo `executive-producer`** kèm bằng chứng đáp ứng `verification_condition` của từng `issue_id`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 100% `issue_id` giao cho `creative-writer` đều có dòng đối chiếu trong `Revision Changelog` và đáp ứng đúng `verification_condition`; cả 4 tệp (`script-final.md`, `voiceover-script.txt`, `script-timeline.json`, `on-screen-text.json`) khớp nội dung nhau 100%; không phát sinh lỗi thương hiệu hay tràn thời lượng mới.

### 5. Edge Cases & Guardrails
- **Yêu cầu sửa làm thay đổi tổng thời lượng > 0.5s**: Ghi cảnh báo rõ trong báo cáo gửi `executive-producer` để `film-director` (`storyboard.json`, `timeline-plan.json`) và `sound-designer` (`captions.json`) cập nhật theo trước khi `video-editor` render lại.

### 6. Ví dụ thực tế Việt Nam
- Trong bài test vòng sửa lỗi, giả sử `quality-controller` gắn lỗi `QA-003` (`MAJOR`, `00:06.2–00:09.4`, `responsible_agent: "creative-writer"`) vì dòng chữ màn hình bị dài 3 dòng và viết sai `"sample-brand"` thành thường: `creative-writer` sửa đúng cảnh `S03` thành 2 dòng cân đối `["Tích tiểu thành đại", "cùng Sample Campaign lớn dần"]`, đồng bộ 4 file và ghi rõ vào `Revision Changelog` để QC kiểm tra lại nhanh chóng.
