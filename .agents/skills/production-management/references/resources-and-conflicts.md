# Reference Module: Resource Management & Conflict Resolution (`production-management`)

Tài liệu chuyên sâu cho **Agent 01 (`executive-producer`)** bao phủ 2 sub-skill bảo vệ vận hành theo §XVII & §XIII: **`resource-management`** và **`conflict-resolution`**.

---

## Sub-skill: `resource-management`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Điều tiết CPU, RAM, ổ đĩa, cache phân tích, ngân sách token và quota mô hình trên môi trường **CPU-only** (4 nhân Intel Xeon, 15 GiB RAM, không có GPU/WebGPU) để không bao giờ treo máy, lãng phí render hoặc rơi vào vòng lặp lỗi `429`.
- **Kích hoạt**: Trước mỗi đợt giao việc song song, trước mọi tác vụ nặng (phân tích video, Whisper CPU, render Remotion), và ngay lập tức khi phát sinh lỗi quota/HTTP `429` hoặc cảnh báo tài nguyên.

### 2. Input / Output & Schema
- **Inputs**: `studio/config/studio.config.json` (`concurrency`, `quotaPolicy`, `videoSpec`), `projects/<id>/timeline/task-board.json`, metadata cache tại `studio/memory/.cache/` hoặc `projects/<id>/.cache/`.
- **Outputs**:
  - `projects/<id>/timeline/checkpoint.json` (lưu trước mọi bước nặng và khi `quota-pause`).
  - Báo cáo tình trạng tài nguyên & việc cục bộ có thể chạy tiếp trong `projects/<id>/timeline/production-status.md`.
- **Ngưỡng tài nguyên cứng (`studio.config.json`)**:
  - `maxParallelAgents`: **3** (tuyệt đối không chạy đồng thời cả 8 agent).
  - `maxHeavyRenders`: **1** (chỉ 1 tiến trình `npx remotion render` tại một thời điểm, khóa qua `render-manager.mjs`).
  - `maxWhisperProcesses`: **1** (chỉ 1 tiến trình `whisper.cpp/main` tại một thời điểm, khóa qua `transcribe-project.mjs`).
  - `previewScale`: **`0.5`** (`540×960`) cho mọi bản `rough-cut.mp4` và `preview-v*.mp4`; chỉ render Full HD `1080×1920` khi xuất `final.mp4` đạt điều kiện.
  - `retryOn429`: **`false`**, `autoUpgradePlan`: **`false`**, `autoBuyCredits`: **`false`**.

### 3. Quy trình từng bước
1. **Kiểm tra Cache trước khi chạy phân tích (Cache-First Gate)**:
   - Trước khi chạy `ingest-footage.py`, `transcribe-project.mjs`, hoặc `analyze-style.mjs`, chạy:
     `node studio/tools/cache-manager.mjs check --namespace <footage|transcript|style> --file <path> --json`
   - Nếu SHA256 + `mtime` + kích thước file trùng khớp bản cache hợp lệ → tái sử dụng ngay kết quả cũ, **không phân tích lại file không thay đổi**.
2. **Tuần tự hóa tác vụ nặng CPU**:
   - Không bao giờ chạy đồng thời Remotion render với Whisper CPU hoặc phân tích video dài.
   - Luôn chạy `node studio/tools/task-board.mjs checkpoint --project <id> --json` ngay trước khi khởi động bước nặng.
3. **Quy trình Preview-First (Tiết kiệm 3–4× thời gian CPU)**:
   - Bước kiểm thử nhịp dựng & QA dùng `--mode preview` (`--scale=0.5`, nhẹ hơn nhiều nhưng vẫn giữ đúng `30 FPS`, tỷ lệ `9:16` và vị trí tương đối của chữ/safe zone).
   - Chỉ gọi `--mode final` (`1080×1920`) sau khi `quality-controller` xác nhận bản preview không còn lỗi chặn và đạt ngưỡng tối ưu.
4. **Quy trình xử lý HTTP `429` / Hết Quota (Quota-Pause Protocol)**:
   - **Bước 4.1**: DỪNG NGAY mọi lần gọi lại model bị giới hạn (0 retry loop).
   - **Bước 4.2**: Chạy `node studio/tools/task-board.mjs quota-pause --project <id> --reason "HTTP 429 / quota limit" --json` để lưu trạng thái an toàn vào `checkpoint.json` và `task-board.json`.
   - **Bước 4.3**: Cập nhật `production-status.md` liệt kê rõ: (a) Bước đang dừng và file đã hoàn tất; (b) **Danh sách việc cục bộ vẫn chạy được ngay không cần gọi model bị giới hạn** (kiểm tra `ffprobe`, chạy `ingest-footage.py`, chạy `scripts/analyze-reference.py`, chạy `whisper.cpp`, chạy `npm run lint`, chạy `technical-video-qa.py`, chạy `validate-studio.mjs`); (c) Lệnh tiếp tục sau khi có lại quota (`studio-resume`).
   - **Bước 4.4**: Tuyệt đối không tự nâng cấp gói trả phí hay mua credit.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 0 vi phạm giới hạn đồng thời (≤3 agent, ≤1 render, ≤1 Whisper); cache hit đạt 100% khi file đầu vào không đổi; mọi render thử nghiệm đều qua preview trước final; có `checkpoint.json` hợp lệ trước mỗi bước nặng; và khi gặp 429 thì lưu trạng thái sạch, không lặp vô hạn.

### 5. Edge Cases & Guardrails
- **Dung lượng đĩa giảm thấp hoặc nhiều bản preview cũ**: Dọn dẹp các file tạm trong thư mục làm việc tạm khi đã xác nhận bản mới, nhưng **KHÔNG BAO GIỜ** xóa `projects/<id>/input/**`, `out/previews/demo.mp4` hay dùng lệnh xóa diện rộng.
- **Render lỗi giữa chừng do hết RAM**: Giảm `--concurrency` trong `render-manager.mjs` (ví dụ 2 luồng trên máy 4 nhân), kiểm tra không còn tiến trình Chrome headless mồ côi trước khi thử lại có kiểm soát.

### 6. Ví dụ thực tế Việt Nam
- Khi đang dựng video chiến dịch Sample Campaign mà hết quota ở giữa Phase 6: thay vì retry 429 làm treo phiên, `executive-producer` chạy `task-board.mjs quota-pause --project sample-brand-12s`, ghi `checkpoint.json` tại `T12-POST-PREVIEW`, và báo rõ cho Creator rằng các lệnh cục bộ (`npm run lint`, `npx remotion render`, `python3 studio/tools/technical-video-qa.py`, `node studio/tools/validate-studio.mjs --check-baselines`) vẫn chạy 100% offline trên máy, đồng thời sẵn sàng gọi `/studio-resume` ngay khi đổi model hoặc có lại quota.

---

## Sub-skill: `conflict-resolution`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Giải quyết dứt điểm mọi bất đồng sáng tạo, kỹ thuật hoặc ưu tiên giữa các agent chuyên môn dựa trên **bằng chứng khách quan**, brief gốc và chuẩn thương hiệu — tuyệt đối không thiên vị, không tranh cãi vòng vo và **không bao giờ xâm phạm quyền phủ quyết của `quality-controller`**.
- **Kích hoạt**: Khi có mâu thuẫn giữa 2+ agent ở Phase 2 (Creative Development), Phase 5 (Rough Cut Review), Phase 7 (Revision Loop), hoặc khi vòng sửa tự động chạm trần 3 lần.

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `studio/brands/<brand-id>.json`, `VIDEO_STYLE_GUIDE.md`, ý kiến kèm bằng chứng của từng agent, và `reviews/revision-requests.json` (nếu có).
- **Output**: Ghi nhận quyết định điều phối có lý do rõ ràng trong `projects/<id>/timeline/production-status.md` (mục `Decision Log`) và cập nhật nhiệm vụ tương ứng trong `task-board.json`.
- **Thứ bậc ưu tiên khi phân xử (Decision Hierarchy — từ cao xuống thấp)**:
  1. **An toàn, bảo mật, bản quyền & sự thật (§XVIII & 9 lỗi chặn QA)** — BẤT KHẢ XÂM PHẠM.
  2. **Yêu cầu cứng trong Brief & Hồ sơ thương hiệu** (ví dụ: quy tắc Sample Brand không nêu chủ đề ngoài brief, không bịa ưu đãi, đúng bảng màu).
  3. **Khả năng kỹ thuật & tính khả thi thực tế** (footage thật hiện có, safe zone TikTok, dấu tiếng Việt, giới hạn CPU).
  4. **Trải nghiệm người xem & chiến lược giữ chân** (hook 3 giây đầu, nhịp dựng, cảm xúc tự nhiên).
  5. **Sở thích thẩm mỹ cục bộ của từng agent** (luôn nhường bước cho 4 tầng trên).

### 3. Quy trình từng bước
1. **Thu thập bằng chứng từ hai phía (Rule #6)**: Yêu cầu mỗi agent chỉ rõ dẫn chứng cụ thể (đoạn trong brief, timestamp khung hình, số đo từ `style.json`, ảnh frame PNG, hoặc mục trong `VIDEO_STYLE_GUIDE.md`). Bác bỏ các lập luận cảm tính không có dẫn chứng.
2. **Áp dụng Ma trận giải quyết xung đột chuẩn**:
   - **Xung đột `viral-strategist` vs `creative-writer`** *(Hook giật gân vs giọng kể tự nhiên/trung thực)*: Giữ năng lượng tò mò của hook trong 3 giây đầu nhưng buộc viết lại bằng giọng sinh viên tự nhiên, loại bỏ tuyệt đối yếu tố clickbait sai sự thật hoặc lời hứa ảo.
   - **Xung đột `film-director` vs `visual-director`** *(Cảnh quay mong muốn nhưng footage thô rung/mờ hoặc bị thiếu)*: Không chấp nhận chèn cảnh mờ/lỗi nặng; nếu là Nhánh A/thiếu cảnh trọng yếu → đưa vào `filming-guide.md` hỏi người dùng; nếu là cảnh bổ trợ có thể thay thế hợp lệ bằng B-roll đạt chuẩn hoặc motion graphics sạch → duyệt phương án thay thế và cập nhật `storyboard.json`.
   - **Xung đột `video-editor` vs `film-director`** *(Hiệu ứng nặng/nhiều lớp vs ngân sách CPU & độ dễ đọc chữ)*: Ưu tiên độ dễ đọc dấu tiếng Việt trong safe zone, chuyển động có chủ đích (`SPRING_PRESETS`) và tính tất định; cắt bỏ hiệu ứng trang trí thừa gây rối hoặc làm chậm render vô ích.
   - **Xung đột `any-agent` vs `quality-controller`** *(Bất đồng về lỗi QA hoặc điểm số)*:
     - **QUY TẮC SẮT**: `executive-producer` **KHÔNG ĐƯỢC** tự xóa lỗi hay ép `quality-controller` chấm `PASS`.
     - Nếu agent sản xuất cho rằng một cảnh báo QA là hiểu nhầm kỹ thuật (false positive), agent đó phải nộp **bằng chứng kỹ thuật mới** (ví dụ `ffprobe`, frame PNG zoom cận cảnh, trích dẫn brief) để `quality-controller` tự xác minh lại độc lập. Quyết định cuối về `PASS`/`FAIL` vẫn thuộc 100% về `quality-controller`.
3. **Xử lý chạm trần 3 vòng sửa tự động (`revision_count === 3`)**:
   - Dừng vòng sửa tự động ngay lập tức để chống lặp vô hạn (Rule #9).
   - Tổng hợp báo cáo trung thực trong `production-status.md` và gửi người dùng gồm: danh sách lỗi còn tồn tại (`issue_id`, bằng chứng), nguyên nhân gốc (ví dụ thiếu nguồn footage thật hoặc thời lượng brief quá chật cho 2 thông điệp), và 2–3 phương án để người dùng chọn (quay bổ sung / rút gọn brief / cấp phép thêm vòng sửa).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Mọi quyết định phân xử đều trích dẫn rõ tầng ưu tiên và bằng chứng cụ thể; 0 trường hợp vượt quyền phủ quyết của `quality-controller`; 0 vòng sửa tự động vượt quá 3 lần mà không có phê duyệt tường minh từ người dùng.

### 5. Edge Cases & Guardrails
- **Mâu thuẫn giữa yêu cầu thương hiệu và sở thích kênh cá nhân**: Ví dụ chiến dịch thương hiệu yêu cầu tông tím-trắng `#7754EA` nhưng kênh Creator mặc định tông `#8664ED/#329D87`. Quyết định: áp dụng 100% tông tím-trắng `#7754EA` cho riêng dự án Sample Brand và bảo toàn nguyên vẹn hồ sơ kênh mặc định cho các dự án khác.

### 6. Ví dụ thực tế Việt Nam
- Trong dự án Sample Campaign 12s, `viral-strategist` đề xuất hook *"Bí mật nhận thưởng cực khủng từ Sample Campaign!"* trong khi `creative-writer` và `quality-controller` phản đối vì brief không có chương trình thưởng nào. `executive-producer` áp dụng Tầng ưu tiên #1 (Chống `WRONG_PROMO_OR_FACT`), bác bỏ hook hứa thưởng ảo, và chốt hook trung thực nhưng vẫn cuốn hút: *"Mỗi ngày chỉ vài giây — nhìn chú Sample Mascot lớn lên từng chút một!"* kèm animation đồng xu thả heo đúng nhịp 0–3s.
