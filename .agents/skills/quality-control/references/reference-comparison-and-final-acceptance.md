# Reference Module: Reference Comparison & Final Acceptance Testing (`quality-control`)

Tài liệu chuyên sâu cho **Agent 08 (`quality-controller`)** bao phủ 2 sub-skill đối chiếu phong cách mẫu và khóa nghiệm thu cuối cùng: **`reference-comparison`** và **`final-acceptance-testing`**.

---

## Sub-skill: `reference-comparison`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Đối chiếu định lượng và trực quan giữa video vừa dựng (`preview-v*.mp4` / `final.mp4`) với hồ sơ phong cách của video mẫu (`analysis/style.json` / `styles/<slug>/style.json`) bằng `scripts/compare-preview.mjs` và kiểm tra trực quan `comparison_hook.jpg` — đồng thời đảm bảo không bao giờ ghi đè thư mục baseline trong `out/previews/`.
- **Kích hoạt**: Ở Phase 5 & Phase 7 đối với mọi dự án có video mẫu tham chiếu hoặc sử dụng một style preset trong `styles/<slug>/`.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/analysis/style.json` (hoặc `styles/<slug>/style.json`), video MP4 cần kiểm duyệt, `scripts/compare-preview.mjs`.
- **Outputs**: Thư mục đối chiếu tách biệt `projects/<project-id>/reviews/compare/{comparison-report.json,comparison-report.md,comparison_hook.jpg}` và nhận định đối chiếu trong `projects/<project-id>/reviews/qa-report.md`.

### 3. Quy trình từng bước
1. **Chạy `scripts/compare-preview.mjs` với `--out` cô lập tuyệt đối**:
   - **CẢNH BÁO (`scripts/compare-preview.mjs:59`)**: Không được bỏ qua cờ `--out` vì giá trị mặc định ghi thẳng vào `out/previews/<slug>-preview-qa` (nguy cơ ghi đè baseline!).
   - Lệnh bắt buộc:
     ```bash
     node scripts/compare-preview.mjs --style projects/<id>/analysis/style.json --preview <mp4> --out projects/<id>/reviews/compare
     ```
2. **Đánh giá đủ 7+1 ngưỡng dung sai định lượng**:
   - `Resolution`: `1080×1920` (bản final; nếu preview `scale=0.5` ghi rõ kiểm tra tỷ lệ `9:16`).
   - `FPS`: `30 FPS ± 0.5`.
   - `Shot Length Median`: sai lệch `±25%` so với video mẫu.
   - `Visual Events / min`: sai lệch `±30%`.
   - `Brightness Mean`: sai lệch `±32` (lưu ý: nếu cố tình đổi bảng màu sang thương hiệu khác, đánh giá theo mức tương phản & hồ sơ thương hiệu thay vì ép giống màu video mẫu!).
   - `Saturation Mean`: sai lệch `±18%`.
   - `Motion Mean Diff`: sai lệch `±35%`.
   - *(Nếu cả 2 video đều có audio)* `Audio RMS`: sai lệch `±5.0 dB`.
3. **So sánh trực quan 2 khung hình cạnh nhau bằng `view_file`**:
   - Mở `projects/<id>/reviews/compare/comparison_hook.jpg` bằng `view_file` để so sánh trực tiếp 3 giây đầu của video mẫu và video mới: kiểm tra cảm giác cao cấp, độ thoáng, độ nổi chữ và độ sáng tổng thể.
4. **Kiểm tra ranh giới sáng tạo (Inspiration vs Plagiarism)**:
   - Xác nhận video mới chỉ học **nhịp độ, cấu trúc và ngôn ngữ hình ảnh**, hoàn toàn không sao chép footage, nhân vật, logo, hay câu chữ bản quyền từ video mẫu.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Lệnh `compare-preview.mjs` luôn truyền tường minh `--out projects/<id>/reviews/compare`.
- [ ] Đã mở xem `comparison_hook.jpg` bằng `view_file` và phân tích cả 7+1 chỉ số trong `comparison-report.json`.
- [ ] 0 hành vi sao chép trực tiếp tài nguyên video mẫu; mọi sai lệch màu có chủ đích theo thương hiệu đều được giải thích minh bạch.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Dự án không dùng video mẫu**: Ghi rõ trong `qa-report.md` mục đối chiếu video mẫu là `NOT APPLICABLE (No Reference Video)` — không chạy so sánh giả với video không liên quan.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi đối chiếu `StudioShowcaseDemo` 12s với preset `styles/sample-style/style.json`: `compare-preview.mjs --out projects/sample-brand-studio-12s/reviews/compare` xác nhận 7/7 chỉ số nằm gọn trong dung sai (`1080×1920`, `30.0 FPS`, `Brightness Mean` chênh `+6`, `Shot Median` chênh `-8%`), và ảnh `comparison_hook.jpg` cho thấy bố cục mới sắc nét, hiện đại tương đương nhưng nội dung 4 cảnh là hoàn toàn nguyên bản.

---

## Sub-skill: `final-acceptance-testing`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tổng hợp toàn bộ bằng chứng kiểm định vào `quality-score.json` và `revision-requests.json`, chạy bộ chấm tự động **`studio/tools/qa-scorer.mjs`** để xác thực tổng điểm `= 100`, 4 ngưỡng duyệt, quy tắc phủ quyết 9 lỗi nghiêm trọng và định dạng 8 mục / 9 khóa JSON mỗi lỗi, từ đó phát hành **`final-approval.json`** và **`qa-report.md`** làm chốt chặn cuối cùng trước khi trình người dùng duyệt.
- **Kích hoạt**: Bước kết thúc bắt buộc ở Phase 7 (và sau mỗi vòng sửa lỗi `revision_count = 1..3`).

### 2. Input / Output & Schema
- **Inputs**: Kết quả của toàn bộ 9 sub-skill QC trước đó, `studio/schemas/{quality-score,revision-requests}.schema.json`, và `studio/tools/qa-scorer.mjs`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/reviews/quality-score.json`
  - `projects/<project-id>/reviews/revision-requests.json`
  - `projects/<project-id>/reviews/final-approval.json`
  - `projects/<project-id>/reviews/qa-report.md`

### 3. Quy trình từng bước
1. **Lập `quality-score.json` đúng tuyệt đối 10 tiêu chí (tổng trọng số = 100)**:
   - Kiểm đủ đúng 10 ID chuẩn: `hook_first_3s` (15), `storytelling_content` (15), `retention_potential` (15), `visual_quality` (10), `audio_quality` (10), `pacing_transitions` (10), `motion_typography` (5), `subtitles_spelling` (5), `brand_brief_compliance` (10), `cta` (5).
   - Mỗi tiêu chí ghi rõ `{ id, max_score, score, method: "technical"|"subjective"|"hybrid", rationale }`.
   - `total_score` phải bằng chính xác tổng 10 giá trị `score`.
   - Gắn `threshold_band` chính xác:
     - `0–79` → `"MAJOR_REVISION"` (Yêu cầu sửa lớn)
     - `80–89` → `"REVISION_REQUIRED"` (Yêu cầu chỉnh sửa)
     - `90–94` → `"NEARLY_READY"` (Gần đạt, ưu tiên tối ưu)
     - `95–100` → `"ELIGIBLE_FOR_USER_APPROVAL"` (Đủ điều kiện trình người dùng duyệt)
2. **Áp dụng Luật Phủ Quyết Tuyệt Đối (Zero-Tolerance Veto trên 9 lỗi nghiêm trọng)**:
   - Liệt kê mọi lỗi nghiêm trọng xuất hiện trong `blocking_defects[]` từ đúng tập 9 mã:
     `WRONG_BRAND_INFO`, `WRONG_PROMO_OR_FACT`, `PII_LEAK`, `MISSING_MANDATORY_ASSET`, `CORRUPTED_AUDIO`, `UNPLAYABLE_VIDEO`, `SEVERE_SUBTITLE_ERROR`, `UNAUTHORIZED_ASSET`, `WRONG_OUTPUT_FORMAT`.
   - **Quy tắc cứng**:
     - Nếu `blocking_defects.length > 0` ⇒ `verdict = "FAIL"` (BẤT KỂ `total_score` là 96 hay 99!).
     - Nếu `blocking_defects.length === 0` và `total_score >= 95` ⇒ `verdict = "PASS"` (đủ điều kiện trình người dùng duyệt & render Full HD final).
     - Nếu `blocking_defects.length === 0` và `90 <= total_score <= 94` ⇒ `verdict = "CONDITIONAL_OPTIMIZE"` (gần đạt, ưu tiên tối ưu thêm 1 vòng nếu còn lượt trong trần 3 vòng).
     - Nếu `total_score < 90` ⇒ `verdict = "FAIL"`.
3. **Chuẩn hóa `revision-requests.json` đủ 8 hạng mục ngữ nghĩa / 9 khóa JSON mỗi lỗi**:
   ```json
   {
     "project_id": "sample-brand-revision-test",
     "revision_round": 1,
     "max_auto_loops": 3,
     "issues": [
       {
         "issue_id": "QA-001",
         "severity": "BLOCKING",
         "timestamp_start": "00:02.000",
         "timestamp_end": "00:04.500",
         "description": "Phụ đề bị tụt xuống vùng UI dưới của TikTok và cắt chóp dấu chữ Ế",
         "evidence": "projects/sample-brand-revision-test/reviews/frames/frame_002.png (y=1640px > 1540px)",
         "responsible_agent": "video-editor",
         "fix_instructions": "Đặt bottom >= 408px (TIKTOK_SAFE_ZONE.bottom + 28), đổi overflow thành visible và paddingTop >= 12px.",
         "verification_condition": "Trích lại frame tại 00:03.000 bằng technical-video-qa.py và xác nhận bằng view_file toàn bộ chữ nằm trên y=1540px và chóp dấu Ế nguyên vẹn."
       }
     ]
   }
   ```
4. **Chạy công cụ kiểm toán `qa-scorer.mjs` để xuất `final-approval.json`**:
   ```bash
   node studio/tools/qa-scorer.mjs \
     --score-file projects/<id>/reviews/quality-score.json \
     --revisions projects/<id>/reviews/revision-requests.json \
     --out-approval projects/<id>/reviews/final-approval.json \
     --json
   ```
5. **Viết `qa-report.md` theo chuẩn báo cáo trung thực 4 trạng thái & 6 phân biệt**:
   - Chỉ dùng đúng 4 nhãn trạng thái: **`PASS`**, **`FAIL`**, **`BLOCKED`**, **`NOT TESTED`**.
   - Nêu rạch ròi 6 phân biệt bắt buộc (`ORIGINAL_REQUEST.md §XXI`): (1) đã cấu hình vs đã chạy thực tế, (2) đã chạy nội bộ vs đã chạy qua cơ chế giao tiếp của Antigravity, (3) model mong muốn vs model cấu hình vs model thực tế nếu xác minh được, (4) video mới tạo vs video cũ, (5) chỉ số đo được vs chỉ số ước lượng, (6) lỗi đã sửa vs giới hạn còn tồn tại.
6. **Kiểm soát trần 3 vòng chỉnh sửa tự động (`maxAutoLoops: 3`)**:
   - Nếu `revision_round >= 3` mà `verdict` vẫn chưa đạt `PASS`, dừng vòng lặp tự động và ghi rõ trong `final-approval.json` (`escalate_to_user: true`) cùng nguyên nhân gốc và các lựa chọn xử lý để người dùng quyết định.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `qa-scorer.mjs` thoát mã `0`, xác nhận tổng 10 tiêu chí `=== total_score`, đúng `threshold_band`, đúng luật phủ quyết 9 lỗi và đủ 9 khóa JSON cho mọi lỗi trong `revision-requests.json`.
- [ ] `final-approval.json` phản ánh đúng thực tế, 0 hiện tượng nâng điểm giả để chốt sớm.
- [ ] `qa-report.md` dùng chuẩn 4 nhãn trạng thái và không có tuyên bố ảo giác về xem video/nghe âm thanh.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Sai lệch số học tổng điểm trong `quality-score.json`**: `qa-scorer.mjs` sẽ từ chối (exit code `1`); bắt buộc tính lại đúng từng tiêu chí dựa trên bằng chứng thực tế rồi chạy lại `qa-scorer.mjs`.
- **Phát hiện baseline `out/previews/demo.mp4` bị thay đổi trong lúc kiểm duyệt**: Gắn ngay cảnh báo nghiêm trọng chặn phát hành và yêu cầu khôi phục/báo người dùng ngay lập tức.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi nghiệm thu bản `final.mp4` 12 giây của `StudioShowcaseDemo`: `quality-score.json` chấm `15+14+14+10+9+10+5+5+10+4 = 96/100` (`ELIGIBLE_FOR_USER_APPROVAL`), `blocking_defects: []`, `revision-requests.json` có `issues: []`, `qa-scorer.mjs` xuất `final-approval.json` với `verdict: "PASS"` kèm ghi chú minh bạch rằng phần voiceover tiếng Việt ở trạng thái `NOT TESTED` do chưa có file thu âm đầu vào, và `out/previews/demo.mp4` nguyên vẹn SHA256.
