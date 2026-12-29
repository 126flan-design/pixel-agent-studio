# Quality Assurance Report — Báo Cáo Kiểm Duyệt Độc Lập (Agent 08)

- **Project ID:** `{{project_id}}`
- **Review ID:** `{{review_id}}` | **Vòng kiểm duyệt (Revision Loop):** `{{revision_loop}} / 3`
- **Người kiểm duyệt độc lập:** `quality-controller` (Agent 08 — độc lập hoàn toàn với `video-editor`)
- **Đối tượng kiểm định:** `{{target_artifact}}`
- **Thời điểm kiểm duyệt (UTC):** `{{reviewed_at}}`
- **Kết luận cuối cùng (Verdict):** **`{{verdict}}`** *(`PASS` | `CONDITIONAL_OPTIMIZE` | `FAIL`)*
- **Tổng điểm:** **`{{total_score}} / 100`** | **Ngưỡng phân loại:** `{{threshold_band}}` | **Số lỗi nghiêm trọng:** `{{blocking_defects_count}}`

---

## 1. Tuyên Ngôn Kiểm Tra Trung Thực (Honest Inspection Statement — §X)

> **Cam kết bắt buộc của Quality Controller:**
> - **Đã thực sự kiểm tra trực quan khung hình video chưa?** `{{frames_visually_inspected}}` *(Liệt kê tệp frame PNG / `qa-contact-sheet.jpg` đã trích xuất và mở xem trực tiếp. Không khẳng định đã xem video nếu chỉ kiểm tra metadata `ffprobe`.)*
> - **Đã thực sự kiểm tra luồng âm thanh chưa?** `{{audio_actually_verified}}` *(Ghi rõ `PASS` từ đo `ebur128`/`volumedetect` & nghe kiểm chứng, hoặc `NO_AUDIO_TRACK`, hoặc `NOT_TESTED` — không khẳng định đã nghe âm thanh nếu chỉ đọc transcript.)*
> - **Xác nhận không dùng dữ liệu giả:** Báo cáo này dựa 100% trên tệp thực tế trên đĩa; tuyệt đối không nâng điểm chỉ để kết thúc công việc và không dùng dữ liệu kiểm thử giả.

---

## 2. Phân Tách Kiểm Tra Kỹ Thuật vs Đánh Giá Chủ Quan

### A. Kiểm Tra Kỹ Thuật Khách Quan (`technical` — từ `reviews/technical-verification.json`)
- **FFprobe Spec (`9:16`, `1080×1920`, `30 FPS`, `H.264`, `yuv420p`, `MP4`):** `{{ffprobe_check_result}}`
- **Black Frames (`blackdetect`) & Freeze Frames (`freezedetect`):** `{{black_freeze_result}}`
- **Âm thanh (`ebur128` / `volumedetect` — `-14..-16 LUFS`, `<= -1 dBTP`):** `{{audio_tech_result}}`
- **TikTok Safe Zones (`top>=150px, bottom>=380px, left>=60px, right>=160px`) & Dấu tiếng Việt:** `{{safe_zone_and_diacritics_result}}`
- **Bảo toàn tệp nền & quyền tài nguyên:** `{{baseline_and_rights_result}}`

### B. Đánh Giá Nội Dung & Thẩm Mỹ (`subjective` / `hybrid`)
- **Tóm tắt đánh giá sáng tạo, mạch kể chuyện, nhịp dựng và so sánh video mẫu:** `{{subjective_summary}}`

---

## 3. Bảng Chấm Điểm Thang 100 (10 Tiêu Chí Bắt Buộc — §X)

| # | Mã tiêu chí | Tiêu chí đánh giá | Điểm tối đa | Điểm đạt | Phương pháp (`technical`/`subjective`/`hybrid`) | Lý do chấm điểm chi tiết (Bắt buộc) |
| ---: | --- | --- | ---: | ---: | :---: | --- |
| 1 | `hook_first_3s` | Hook và 3 giây đầu | 15 | `{{s1}}` | `subjective` | `{{r1}}` |
| 2 | `storytelling_content` | Storytelling và nội dung | 15 | `{{s2}}` | `subjective` | `{{r2}}` |
| 3 | `retention_potential` | Tiềm năng giữ chân | 15 | `{{s3}}` | `hybrid` | `{{r3}}` |
| 4 | `visual_quality` | Chất lượng hình ảnh | 10 | `{{s4}}` | `technical` | `{{r4}}` |
| 5 | `audio_quality` | Chất lượng âm thanh | 10 | `{{s5}}` | `technical` | `{{r5}}` |
| 6 | `pacing_transitions` | Nhịp dựng và chuyển cảnh | 10 | `{{s6}}` | `hybrid` | `{{r6}}` |
| 7 | `motion_typography` | Motion graphics và typography | 5 | `{{s7}}` | `technical` | `{{r7}}` |
| 8 | `subtitles_spelling` | Phụ đề và chính tả | 5 | `{{s8}}` | `hybrid` | `{{r8}}` |
| 9 | `brand_brief_compliance` | Tuân thủ thương hiệu và brief | 10 | `{{s9}}` | `hybrid` | `{{r9}}` |
| 10 | `cta` | CTA | 5 | `{{s10}}` | `subjective` | `{{r10}}` |
| | **TỔNG CỘNG** | **Tổng điểm (100 điểm)** | **100** | **`{{total_score}}`** | — | **Ngưỡng:** `{{threshold_band}}` |

### 4 Ngưỡng Phân Loại Bắt Buộc (§X)
- **Dưới 80 (`0–79`):** `MAJOR_REVISION` — Yêu cầu sửa lớn (`FAIL`).
- **80 đến 89 (`80–89`):** `REVISION_REQUIRED` — Yêu cầu chỉnh sửa (`FAIL`).
- **90 đến 94 (`90–94`):** `NEARLY_READY` — Gần đạt, ưu tiên tối ưu (`CONDITIONAL_OPTIMIZE` nếu 0 lỗi nghiêm trọng).
- **95 đến 100 (`95–100`):** `ELIGIBLE_FOR_USER_APPROVAL` — Đủ điều kiện trình người dùng duyệt (`PASS` **chỉ khi** 0 lỗi nghiêm trọng).

---

## 4. Kiểm Tra 9 Lỗi Nghiêm Trọng (Blocking Defects — Quyền Phủ Quyết Tuyệt Đối)

> **Quy tắc Veto:** Nếu tồn tại **bất kỳ** lỗi nào trong 9 lỗi sau → **KHÔNG ĐƯỢC ĐÁNH DẤU `PASS`**, bất kể tổng điểm thang 100.

| # | Mã lỗi nghiêm trọng | Mô tả | Phát hiện? (`NONE` / `DETECTED`) | Bằng chứng |
| ---: | --- | --- | :---: | --- |
| 1 | `WRONG_BRAND_INFO` | Sai thông tin thương hiệu | `{{bd_1}}` | `{{bd_1_ev}}` |
| 2 | `WRONG_PROMO_OR_FACT` | Sai nội dung ưu đãi hoặc thông tin thực tế | `{{bd_2}}` | `{{bd_2_ev}}` |
| 3 | `PII_LEAK` | Lộ dữ liệu cá nhân (PII / bí mật) | `{{bd_3}}` | `{{bd_3_ev}}` |
| 4 | `MISSING_MANDATORY_ASSET` | Thiếu tài nguyên bắt buộc theo brief | `{{bd_4}}` | `{{bd_4_ev}}` |
| 5 | `CORRUPTED_AUDIO` | Âm thanh bị lỗi (méo, clipping nặng, mất đồng bộ) | `{{bd_5}}` | `{{bd_5_ev}}` |
| 6 | `UNPLAYABLE_VIDEO` | Video không phát được hoặc hỏng luồng | `{{bd_6}}` | `{{bd_6_ev}}` |
| 7 | `SEVERE_SUBTITLE_ERROR` | Phụ đề sai nội dung nghiêm trọng / mất dấu gây hiểu lầm | `{{bd_7}}` | `{{bd_7_ev}}` |
| 8 | `UNAUTHORIZED_ASSET` | Tài nguyên chưa được phép sử dụng / vi phạm bản quyền | `{{bd_8}}` | `{{bd_8_ev}}` |
| 9 | `WRONG_OUTPUT_FORMAT` | Sai định dạng đầu ra bắt buộc (tỷ lệ, độ phân giải, codec, FPS) | `{{bd_9}}` | `{{bd_9_ev}}` |

---

## 5. Danh Sách Lỗi & Yêu Cầu Chỉnh Sửa (Định Dạng 8 Thành Phần Chuẩn §X — `reviews/revision-requests.json`)

Mỗi lỗi bắt buộc đầy đủ 8 thành phần sau (đồng bộ 1-1 với `reviews/revision-requests.json`):

### Issue `{{issue_id}}`
1. **Issue ID:** `{{issue_id}}`
2. **Mức độ nghiêm trọng (Severity):** `{{severity}}` *(`BLOCKING` | `MAJOR` | `MINOR`)*
3. **Timestamp bắt đầu & kết thúc:** `{{timestamp_start}}` → `{{timestamp_end}}` *(hoặc `null` nếu lỗi toàn cục/tài liệu)*
4. **Mô tả lỗi (Description):** `{{description}}`
5. **Bằng chứng cụ thể (Evidence):** `{{evidence}}` *(đường dẫn frame, dòng kịch bản, kết quả `ffprobe`/`ebur128`)*
6. **Agent chịu trách nhiệm (Responsible Agent):** `{{responsible_agent}}`
7. **Hướng dẫn chỉnh sửa (Fix Instructions):** `{{fix_instructions}}`
8. **Điều kiện xác nhận đã sửa (Verification Condition):** `{{verification_condition}}`

---

## 6. Quyết Định Nghiệm Thu & Bước Tiếp Theo

- **Tệp JSON đồng bộ:** `reviews/quality-score.json`, `reviews/revision-requests.json`, `reviews/technical-verification.json`, `reviews/final-approval.json`.
- **Hành động chuyển tiếp:** `{{next_action}}` *(Nếu vượt quá 3 vòng sửa tự động vẫn chưa đạt: báo cáo trung thực nguyên nhân gốc và đề xuất phương án cho người dùng quyết định.)*
