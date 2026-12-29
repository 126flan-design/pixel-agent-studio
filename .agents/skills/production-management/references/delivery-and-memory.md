# Reference Module: Production Delivery & Project Memory (`production-management`)

Tài liệu chuyên sâu cho **Agent 01 (`executive-producer`)** bao phủ 2 sub-skill khép vòng sản xuất ở Phase 8–9: **`production-delivery`** và **`project-memory-management`**.

---

## Sub-skill: `production-delivery`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Kiểm chứng toàn bộ gói bàn giao cuối cùng của dự án theo đủ **10 hạng mục bắt buộc của Phase 8 (§XII)**, lập `final-delivery-report.md` trung thực bằng tiếng Việt và trình người dùng duyệt — tuyệt đối không tự đăng bài lên TikTok hay tự push lên GitHub.
- **Kích hoạt**: Ở **Phase 8 — FINAL DELIVERY** sau khi `quality-controller` hoàn tất kiểm duyệt độc lập (`final-approval.json`) và `video-editor` hoàn tất render `final.mp4` (hoặc khi dừng có kiểm soát sau 3 vòng sửa cần trình báo trung thực).

### 2. Input / Output & Schema
- **Inputs**:
  - `projects/<id>/final/final.mp4` *(nếu đủ điều kiện QA)* và `projects/<id>/final/render-report.json`.
  - `projects/<id>/timeline/captions.srt`, `captions.json`, `timeline.json`.
  - `projects/<id>/scripts/script-final.md`.
  - Đường dẫn Remotion composition trong `src/`.
  - `projects/<id>/final/publishing-suggestions.md` (thumbnail đề xuất, caption TikTok, hashtag từ `viral-strategist`).
  - `projects/<id>/reviews/{qa-report.md,quality-score.json,final-approval.json,brand-compliance-report.md,technical-verification.json}`.
- **Output sở hữu độc quyền**: `projects/<project-id>/final/final-delivery-report.md`.
- **Template chuẩn 10 hạng mục bắt buộc trong `final-delivery-report.md`**:
  ```markdown
  # Báo Cáo Bàn Giao Sản Phẩm — <project_id>

  - **Trạng thái kiểm duyệt độc lập**: <PASS / CONDITIONAL_OPTIMIZE / FAIL / WAITING_FOR_USER>
  - **Tổng điểm QA**: <score>/100 | **Lỗi nghiêm trọng (Blocking)**: <count>
  - **Xác minh bảo toàn baseline**: `validate-studio.mjs --check-baselines` = <PASS/FAIL>

  ## Gói Bàn Giao 10 Hạng Mục (Phase 8)
  1. **Video MP4 hoàn chỉnh**: `<path>` (chỉ đính kèm bản final khi đủ điều kiện; ghi rõ thông số FFprobe: độ phân giải, FPS, codec, thời lượng, dung lượng)
  2. **File phụ đề**: `projects/<id>/timeline/captions.srt` & `captions.json` (hoặc ghi rõ lý do nếu dự án không có thoại)
  3. **Kịch bản cuối**: `projects/<id>/scripts/script-final.md`
  4. **Timeline dựng**: `projects/<id>/timeline/timeline.json` & `edit-decision-list.json`
  5. **Source project Remotion**: `remotion/compositions/<Comp>.tsx` (composition ID: `<CompId>`)
  6. **Thumbnail đề xuất**: Timestamp `<mm:ss.s>` + chữ bìa gợi ý (từ `publishing-suggestions.md` & frame trích xuất)
  7. **Caption TikTok**: <copy sẵn sàng đăng, 80–180 ký tự tiếng Việt tự nhiên>
  8. **Hashtag đề xuất**: <3–5 hashtag phân tầng phù hợp brief>
  9. **Báo cáo kiểm duyệt độc lập**: `projects/<id>/reviews/qa-report.md` & `final-approval.json`
  10. **Danh sách vấn đề chưa giải quyết / Giới hạn**: <liệt kê trung thực hoặc "Không còn vấn đề tồn đọng">

  ## Lưu Ý Quan Trọng
  - Hệ thống **KHÔNG tự động đăng lên TikTok** và **KHÔNG tự động push lên GitHub**.
  - Vui lòng xem video và phản hồi để đội ngũ lưu kinh nghiệm ở Phase 9 (`/studio-learn`).
  ```

### 3. Quy trình từng bước
1. **Kiểm tra cổng kiểm duyệt độc lập (`final-approval.json`)**:
   - Đọc `quality-score.json` và `final-approval.json`.
   - Nếu `blocking_defects.length > 0` ⇒ tuyệt đối không gắn nhãn `PASS` và không trình `final.mp4` như sản phẩm sẵn sàng đăng; chuyển sang báo cáo minh bạch các lỗi chặn.
   - Nếu `total_score >= 95` và `blocking_defects.length === 0` ⇒ đủ điều kiện trình người dùng duyệt bản `final.mp4`.
   - Nếu `90–94` và `0` lỗi chặn ⇒ đánh dấu `NEARLY_READY`, ghi rõ điểm có thể tối ưu thêm để người dùng quyết định xuất hay chỉnh nhẹ.
2. **Xác minh tồn tại thực tế của cả 10 hạng mục trên đĩa**: Kiểm tra từng đường dẫn file, đối chiếu thông số `ffprobe` thật từ `technical-verification.json` và `render-report.json`.
3. **Chạy kiểm tra toàn vẹn cuối cùng**:
   `node studio/tools/validate-studio.mjs --project <project-id> --check-baselines --json`
   Xác nhận `out/previews/demo.mp4` và toàn bộ file baseline không bị chạm tới.
4. **Xuất `final-delivery-report.md`** và cập nhật `task-board.json` (`T15-DELIVERY` → `COMPLETED`) + `production-status.md`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Đủ 10/10 hạng mục có đường dẫn chính xác tồn tại thực tế; tổng điểm & trạng thái khớp 100% với `quality-controller`; thông số kỹ thuật trích từ `ffprobe` thật; `validate-studio.mjs --check-baselines` thoát `0`; không có hành vi tự đăng bài hay tự push.

### 5. Edge Cases & Guardrails
- **Dự án không có voiceover tiếng Việt (ví dụ video demo motion graphics)**: Ở Hạng mục #2 (Phụ đề) vẫn cung cấp file `captions.json`/`.srt` cho on-screen captions nếu có, đồng thời ghi trung thực ở Hạng mục #10 rằng nhận diện giọng nói tiếng Việt (`whisper.cpp`) ở trạng thái `NOT TESTED` do chưa có file voiceover đầu vào.
- **Dừng ở vòng sửa thứ 3 mà điểm vẫn < 90**: Không giấu lỗi; vẫn xuất `final-delivery-report.md` với trạng thái rõ ràng `FAIL / REVISION_LIMIT_REACHED`, đính kèm `preview-v3.mp4` (chỉ để tham khảo nội bộ), đầy đủ `qa-report.md` và đề xuất bước xử lý cho người dùng.

### 6. Ví dụ thực tế Việt Nam
- Khi bàn giao video `sample-brand-studio-12s`: báo cáo chỉ rõ đường dẫn tuyệt đối tới `projects/sample-brand-studio-12s/final/final.mp4` (`1080×1920`, `30 FPS`, `12.0s`, `H.264 yuv420p`), điểm QA độc lập (ví dụ `96/100`, 0 lỗi chặn), frame thumbnail gợi ý tại `00:02.400`, caption tự nhiên cho sinh viên kèm 4 hashtag `#SampleCampaign #TietKiemMoiNgay #SinhVienVietNam #SampleBrand`, và ghi rõ mục #10 rằng user-supplied voiceover chưa được cung cấp nên chưa chạy kiểm thử giọng đọc tiếng Việt.

---

## Sub-skill: `project-memory-management`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Vận hành hệ thống bộ nhớ dài hạn 10 file dùng chung + 8 khu vực kinh nghiệm riêng của từng agent trong `studio/memory/` để studio ngày càng hiểu gu của người dùng và tránh lặp lại lỗi cũ — đồng thời bảo vệ tuyệt đối 4 rào chắn toàn vẹn của §XIV.
- **Kích hoạt**: (a) Đọc nạp ở **Phase 0 — INTAKE**; (b) Ghi cập nhật có kiểm soát ở **Phase 9 — CONTINUOUS IMPROVEMENT** (`/studio-learn`) sau khi nhận phản hồi thật từ người dùng hoặc sau khi hoàn tất dự án.

### 2. Input / Output & Schema
- **10 file bộ nhớ dùng chung (`studio/memory/`)**:
  1. `user-preferences.md` — Sở thích tổng quát của Creator (nhịp dựng, phong cách kể chuyện, giọng đọc người dùng, những điều không thích).
  2. `editing-preferences.md` — Quy chuẩn dựng, transition, animation, safe zone, tốc độ cắt ưa thích.
  3. `creative-preferences.md` — Giọng văn tiếng Việt, mô-típ hài hước/cảm xúc, câu chữ tránh dùng.
  4. `approved-styles.json` — Danh sách preset phong cách đã được người dùng duyệt.
  5. `rejected-styles.json` — Danh sách phong cách bị từ chối kèm lý do cụ thể.
  6. `feedback-history.json` — Nhật ký phản hồi theo từng `project_id` và `brand_id`.
  7. `lessons-learned.md` — Bài học rút ra và cách sửa lỗi hiệu quả.
  8. `common-mistakes.json` — Danh mục lỗi từng gặp để mọi agent chủ động né tránh.
  9. `performance-history.json` — Hiệu suất sau đăng (CHỈ ghi khi có số liệu thật do người dùng cung cấp).
  10. `project-index.json` — Chỉ mục toàn bộ dự án đã tạo và trạng thái hiện tại.
- **8 khu vực kinh nghiệm riêng của từng agent (`studio/memory/agents/<agent-id>.md`)**:
  `executive-producer.md`, `film-director.md`, `viral-strategist.md`, `creative-writer.md`, `visual-director.md`, `sound-designer.md`, `video-editor.md`, `quality-controller.md`.

### 3. Quy trình từng bước
1. **Nạp bộ nhớ đầu dự án (Phase 0)**:
   `node studio/tools/memory-manager.mjs load-context --brand <brand-id> --json`
   Truyền tóm tắt kinh nghiệm liên quan và lỗi cần tránh vào `production-brief.md` để tất cả 7 agent áp dụng đồng bộ.
2. **Phân loại phản hồi ở Phase 9**:
   - *Phản hồi riêng của 1 thương hiệu* (ví dụ: Sample Brand yêu cầu đổi sắc độ hồng hoặc cấm một cụm từ cụ thể) → chỉ ghi vào `studio/brands/<brand-id>.{json,md}` và gắn tag `brand_id` trong `feedback-history.json`. **KHÔNG ghi vào `user-preferences.md` toàn cục.**
   - *Lỗi kỹ thuật / cách sửa hiệu quả* (ví dụ: tăng `paddingTop: 10px` để không cắt dấu `Ắ/Ế`) → ghi vào `common-mistakes.json`, `lessons-learned.md` và `studio/memory/agents/<agent-id>.md`.
   - *Thay đổi sở thích lâu dài của người dùng* → chỉ ghi khi người dùng xác nhận rõ ràng (`--confirmed`).
3. **Ghi qua CLI có chốt chặn tự động**:
   - Ghi nhận phản hồi:
     `node studio/tools/memory-manager.mjs record-feedback --project <id> --brand <brand-id> --type <user|brand|lesson|mistake> --summary "<tóm tắt>" [--confirmed] --json`
   - Cập nhật kinh nghiệm riêng của agent:
     `node studio/tools/memory-manager.mjs update-agent-memory --agent <agent-id> --entry "<bài học cụ thể>" --confirmed --json`
   - Quét rò rỉ bí mật toàn bộ bộ nhớ:
     `node studio/tools/memory-manager.mjs scan-secrets --json`

### 4. Rubric / Tiêu chí kiểm định (4 Chốt Chặn Bắt Buộc §XIV)
1. **Không dữ liệu giả lập**: Bất kỳ phản hồi hay số liệu test/mock nào đều bị chặn (`--simulated` không được phép ghi vào bộ nhớ thật).
2. **Không bí mật / API key / Token / PII**: `memory-manager.mjs scan-secrets` bắt buộc trả về `0` phát hiện.
3. **Cách ly thương hiệu tuyệt đối**: Quy tắc của `sample-brand` không bao giờ lọt sang `creator-default` hoặc brand khác.
4. **Xác nhận người dùng cho sở thích dài hạn**: Mọi thay đổi trong `user-preferences.md`, `editing-preferences.md`, `creative-preferences.md` đều có bằng chứng phản hồi rõ ràng hoặc cờ `--confirmed`.

### 5. Edge Cases & Guardrails
- **Chạy kiểm thử tự động (TEST 2–7)**: Toàn bộ dữ liệu sinh trong các bài test hệ thống phải gắn phạm vi dự án test riêng, tuyệt đối không làm ô nhiễm `performance-history.json` hay `user-preferences.md` bằng số liệu giả.
- **Phản hồi mâu thuẫn giữa 2 dự án cũ và mới**: Ghi rõ ngày tháng và ngữ cảnh từng dự án trong `feedback-history.json`, ưu tiên phản hồi mới hơn đã được xác nhận, không tự ý xóa lịch sử cũ.

### 6. Ví dụ thực tế Việt Nam
- Sau khi xem bản demo Sample Campaign 12s, Creator góp ý hai điều: (1) *"màu thương hiệu cảnh 2 hơi chói, dùng nền `#FFF6FA` dịu hơn cho Sample Brand"* và (2) *"Nhịp chữ ở cảnh mở đầu rất vừa mắt, giữ phong cách kinetic này cho các video sau luôn nha"*.
- `executive-producer` xử lý tách bạch:
  - Ý (1) mang tính riêng chiến dịch thương hiệu → gọi `memory-manager.mjs record-feedback --brand sample-brand --type brand ...` và cập nhật riêng `studio/brands/sample-brand.md` (KHÔNG đụng `creator-default`).
  - Ý (2) là xác nhận sở thích kênh lâu dài → gọi `memory-manager.mjs record-feedback --brand creator-default --type user --confirmed ...` để cập nhật `editing-preferences.md` và `studio/memory/agents/video-editor.md`.
