# Reference Module: Multi-Agent Coordination & Task Dependencies (`production-management`)

Tài liệu chuyên sâu cho **Agent 01 (`executive-producer`)** bao phủ 2 sub-skill điều phối cốt lõi theo §XIII: **`multi-agent-coordination`** và **`task-dependency-management`**.

---

## Sub-skill: `multi-agent-coordination`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Điều phối giao tiếp và bàn giao sản phẩm có cấu trúc giữa toàn bộ 8 agent chuyên môn thông qua `task-board.json`, khóa sở hữu file đơn chủ và thông điệp điều phối chính thức của Antigravity — tuyệt đối không phụ thuộc vào trí nhớ hội thoại rời rạc.
- **Kích hoạt**: Xuyên suốt Phase 1 đến Phase 8 mỗi khi khởi tạo đợt giao việc, chuyển giao đầu ra giữa các agent, cấp/trả khóa file, hoặc điều phối vòng sửa lỗi từ `quality-controller`.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/timeline/production-plan.json`, `studio/schemas/task.schema.json`, đầu ra của từng agent chuyên môn.
- **Output sở hữu độc quyền**: `projects/<project-id>/timeline/task-board.json` và `projects/<project-id>/timeline/production-status.md`.
- **Schema bắt buộc 13 trường cho MỖI nhiệm vụ (`task.schema.json`)**:
  ```json
  {
    "task_id": "T01-VIRAL-STRATEGY",
    "project_id": "sample-brand-12s",
    "assigned_to": "viral-strategist",
    "status": "READY",
    "priority": "HIGH",
    "dependencies": ["T00-INTAKE"],
    "input_files": [
      "projects/sample-brand-12s/brief/production-brief.md",
      "studio/brands/sample-brand.json"
    ],
    "output_files": [
      "projects/sample-brand-12s/analysis/audience-insight.md",
      "projects/sample-brand-12s/analysis/trend-report.md",
      "projects/sample-brand-12s/analysis/hook-candidates.json",
      "projects/sample-brand-12s/analysis/retention-plan.json",
      "projects/sample-brand-12s/analysis/viral-strategy.md",
      "projects/sample-brand-12s/final/publishing-suggestions.md"
    ],
    "acceptance_criteria": [
      "Đủ >=5 hướng nội dung khi chưa chốt concept",
      "Đủ 10 hook -> chọn top 3 có ưu/nhược điểm + cặp A/B",
      "Bản đồ rủi ro bỏ qua theo từng đoạn + 0 số liệu bịa"
    ],
    "revision_count": 0,
    "blockers": [],
    "evidence": [],
    "next_agent": "creative-writer"
  }
  ```
- **Ma trận quyền sở hữu file đơn chủ (Single-Owner File Matrix — CẤM 2 agent sửa cùng 1 file)**:

| Agent ID | Quyền sở hữu ghi độc quyền (`projects/<id>/...`) |
|---|---|
| `executive-producer` | `brief/production-brief.md`, `timeline/{production-plan.json,task-board.json,production-status.md,checkpoint.json}`, `final/final-delivery-report.md` |
| `film-director` | `storyboard/{director-treatment.md,storyboard.json,shot-list.csv,filming-guide.md}`, `analysis/{reference-analysis.json,style.json}`, `timeline/timeline-plan.json` |
| `viral-strategist` | `analysis/{audience-insight.md,trend-report.md,hook-candidates.json,retention-plan.json,viral-strategy.md}`, `final/publishing-suggestions.md` |
| `creative-writer` | `scripts/{creative-concepts.md,script-v1.md,script-final.md,voiceover-script.txt,script-timeline.json,on-screen-text.json}` |
| `visual-director` | `analysis/{asset-manifest.json,footage-analysis.json,selected-clips.json,missing-shots.md,visual-style-guide.md,color-palette.json,typography.json}` |
| `sound-designer` | `analysis/{transcript.json,word-timestamps.json,sound-design-plan.md,audio-quality-report.json,voice-clean.wav}`, `timeline/{captions.srt,captions.json,audio-timeline.json}` |
| `video-editor` | `remotion/compositions/<ProjectComp>.tsx`, `remotion/Root.tsx` (additive), `timeline/{edit-decision-list.json,timeline.json}`, `previews/{rough-cut.mp4,preview-v*.mp4}`, `final/{final.mp4,render-report.json}` |
| `quality-controller` | `reviews/{qa-report.md,quality-score.json,revision-requests.json,brand-compliance-report.md,technical-verification.json,final-approval.json,frames/**}` |

### 3. Quy trình từng bước
1. **Khởi tạo bảng việc**: `node studio/tools/task-board.mjs init --project <id> --json` và thêm từng task 13 trường bằng `add-task`.
2. **Thực thi 12 quy tắc phối hợp §XIII**:
   - Trước khi giao task, xác minh toàn bộ `dependencies` đã `COMPLETED` hoặc `APPROVED` và các file trong `input_files` đều tồn tại thực tế.
   - Bắt buộc agent chiếm khóa file trước khi ghi (`task-board.mjs claim-lock --project <id> --agent <agent-id> --file <path>`) và nhả khóa ngay khi xong (`release-lock`).
   - Khi agent báo xong, kiểm chứng sự tồn tại và hợp lệ của 100% file trong `output_files` trước khi gọi `task-board.mjs update-status --status COMPLETED` (Rule #4: không đánh dấu hoàn thành khi chưa có sản phẩm).
   - Không bao giờ tự bịa kết quả thay cho agent khác (Rule #5).
3. **Định tuyến ngắn gọn bằng thông điệp + bàn giao bằng file**: Tin nhắn gửi agent chỉ chứa `Context / Content / Action` và đường dẫn tuyệt đối tới các `input_files`; toàn bộ nội dung chuyên môn nằm trong file bàn giao.
4. **Cập nhật `production-status.md`** sau mỗi mốc chuyển phase, mỗi lần nhận `revision-requests.json` hoặc khi có nhánh chuyển `BLOCKED` / `WAITING_FOR_USER`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: `node studio/tools/task-board.mjs validate --project <id> --json` thoát mã `0`; 100% task có đủ 13 trường; 0 xung đột khóa ghi song song; 100% task `COMPLETED` có đủ file bằng chứng trong `evidence[]` và `output_files[]`.
- **Không đạt (FAIL)** khi: tồn tại task thiếu trường bắt buộc, 2 agent cùng ghi một đường dẫn, hoặc đánh dấu `COMPLETED` khi file đầu ra chưa được tạo.

### 5. Edge Cases & Guardrails
- **Agent báo bận hoặc khóa file bị treo sau sự cố**: Kiểm tra `checkpoint.json` và tiến trình nền trước khi giải phóng khóa bằng `release-lock`; ghi lý do vào `production-status.md`.
- **Tránh vòng lặp giao việc vô hạn (Rule #9)**: Mọi task có `revision_count >= 3` không được tự động đưa lại `READY` nếu chưa có `--user-override` từ người dùng.
- **Lọc câu hỏi gửi người dùng (Rule #10)**: Gom tối đa các câu hỏi cần quyết định sáng tạo quan trọng/thiếu thông tin bắt buộc vào 1 lần hỏi rõ ràng thay vì ngắt quãng liên tục ở mỗi bước nhỏ.

### 6. Ví dụ thực tế Việt Nam
- Trong bài kiểm thử phối hợp 5 agent (`TEST 2` — chủ đề Sample Campaign): `executive-producer` tạo chuỗi 5 task liên kết chặt `T01-SCRIPT` (`creative-writer` → `script-v1.md`) → `T02-DIRECTOR` (`film-director` → `storyboard.json`) → `T03-EDIT` (`video-editor` → `edit-decision-list.json` + `timeline.json`) → `T04-QA` (`quality-controller` → `qa-report.md` + `quality-score.json`), mỗi bước xác nhận tồn tại file đầu ra trên đĩa rồi mới mở trạng thái `READY` cho bước kế tiếp.

---

## Sub-skill: `task-dependency-management`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Quản trị đồ thị phụ thuộc có hướng không chu trình (DAG) giữa các nhiệm vụ trong Phase 0–9, vận hành máy trạng thái hữu hạn (FSM) 10 trạng thái và bảo đảm **Rule #11**: các nhánh độc lập tiếp tục chạy khi một nhánh bị chặn.
- **Kích hoạt**: Khi xây dựng `task-board.json`, khi bất kỳ task nào đổi trạng thái (`COMPLETED`, `BLOCKED`, `REVISION_REQUIRED`, `WAITING_FOR_USER`, `FAILED`), và khi khôi phục từ `checkpoint.json`.

### 2. Input / Output & Schema
- **Inputs**: `production-plan.json`, `task-board.json`, trạng thái `input/` và `reviews/revision-requests.json`.
- **Output**: Cập nhật `dependencies[]`, `status`, `blockers[]`, `next_agent` trong `projects/<id>/timeline/task-board.json` và bản tóm tắt đường găng trong `production-status.md`.
- **FSM 10 trạng thái hợp lệ duy nhất**:
  `PENDING` → `READY` → `RUNNING` → `IN_REVIEW` → `APPROVED` → `COMPLETED`
  Cùng 4 trạng thái rẽ nhánh/ngoại lệ:
  - `BLOCKED`: thiếu đầu ra phụ thuộc hoặc lỗi môi trường/quota.
  - `WAITING_FOR_USER`: cần người dùng quay footage theo `filming-guide.md`, cung cấp voiceover hoặc chốt quyết định sáng tạo.
  - `REVISION_REQUIRED`: nhận `revision-requests.json` từ `quality-controller` hoặc yêu cầu sửa rough cut từ `film-director` (tăng `revision_count` thêm 1).
  - `FAILED`: lỗi kỹ thuật không thể tự khắc phục sau kiểm tra (ghi rõ `blockers[]` và `evidence[]`).

- **Bảng phụ thuộc DAG chuẩn Phase 0 → Phase 9**:

| Task ID | Agent | Dependencies | Nhánh độc lập có thể chạy song song (tối đa 3) |
|---|---|---|---|
| `T00-INTAKE` | `executive-producer` | `[]` | — |
| `T01-VIRAL` | `viral-strategist` | `["T00-INTAKE"]` | Song song với `T02-REF` & `T03-FOOTAGE` |
| `T02-REF` | `film-director` | `["T00-INTAKE"]` | Song song với `T01-VIRAL` & `T03-FOOTAGE` |
| `T03-FOOTAGE` | `visual-director` | `["T00-INTAKE"]` | Song song với `T01-VIRAL` & `T02-REF` |
| `T04-CONCEPT-SCRIPT` | `creative-writer` | `["T01-VIRAL"]` | Song song với `T05-AUDIO-AUDIT` |
| `T05-AUDIO-AUDIT` | `sound-designer` | `["T00-INTAKE"]` | Độc lập khi đã có `input/voiceover/` |
| `T06-CREATIVE-REVIEW` | `film-director`, `quality-controller` | `["T04-CONCEPT-SCRIPT", "T02-REF"]` | Tách thành 2 task con (`T06A-DIRECTOR-FEASIBILITY`, `T06B-QC-BRIEF-CHECK`) |
| `T07-STORYBOARD-GUIDE` | `film-director` | `["T06A-DIRECTOR-FEASIBILITY", "T06B-QC-BRIEF-CHECK"]` | Sinh `storyboard.json`, `shot-list.csv` (+ `filming-guide.md` nếu Nhánh A) |
| `T08-VISUAL-KIT` | `visual-director` | `["T03-FOOTAGE", "T07-STORYBOARD-GUIDE"]` | Song song với `T09-AUDIO-PREP` |
| `T09-AUDIO-PREP` | `sound-designer` | `["T04-CONCEPT-SCRIPT", "T07-STORYBOARD-GUIDE"]` | Song song với `T08-VISUAL-KIT` |
| `T10-ROUGH-CUT` | `video-editor` | `["T07-STORYBOARD-GUIDE", "T08-VISUAL-KIT", "T09-AUDIO-PREP"]` | Đơn luồng render |
| `T11-ROUGH-REVIEW` | `film-director`, `viral-strategist`, `quality-controller` | `["T10-ROUGH-CUT"]` | 3 task con đọc song song `rough-cut.mp4` |
| `T12-POST-PREVIEW` | `video-editor` | `["T11-ROUGH-REVIEW"]` | Đơn luồng render `preview-v1.mp4` |
| `T13-FINAL-QA` | `quality-controller` | `["T12-POST-PREVIEW"]` | Vòng lặp tối đa 3 lần với `T12` |
| `T14-FINAL-RENDER` | `video-editor` | `["T13-FINAL-QA"]` *(chỉ khi đạt chuẩn hoặc duyệt xuất final)* | Đơn luồng render `final.mp4` `1080×1920` |
| `T15-DELIVERY` | `executive-producer` | `["T14-FINAL-RENDER", "T13-FINAL-QA"]` | Đủ 10 hạng mục bàn giao |

### 3. Quy trình từng bước
1. **Kiểm tra không có chu trình (Acyclic Check)**: Đảm bảo không tồn tại phụ thuộc vòng (A phụ thuộc B và B phụ thuộc A). Mọi vòng phản hồi QA được mô hình hóa bằng trạng thái `REVISION_REQUIRED` + `revision_count`, không tạo cạnh ngược trong `dependencies[]`.
2. **Tự động mở khóa (`PENDING → READY`)**: Sau mỗi task hoàn thành, quét toàn bộ task `PENDING`; bất kỳ task nào có 100% `dependencies` ở trạng thái `COMPLETED`/`APPROVED` sẽ chuyển `READY`.
3. **Áp dụng Rule #11 (Non-Blocking Dispatch)**: Khi `T03-FOOTAGE` phát hiện 0 video thô (Nhánh A), chỉ đặt `T08-FOOTAGE-SELECT` và `T10-ROUGH-CUT` sang `WAITING_FOR_USER`, còn `T01-VIRAL`, `T02-REF`, `T04-CONCEPT-SCRIPT`, `T07-STORYBOARD-GUIDE` (tạo `filming-guide.md`) và `T08-STYLE-KIT` (`color-palette.json`, `typography.json`) vẫn tiếp tục chạy bình thường.
4. **Sắp xếp ưu tiên theo đường găng (Critical Path)**: Ưu tiên dispatch các task `CRITICAL` / `HIGH` đang chặn nhiều nhánh nhất, luôn giữ tổng số task `RUNNING` `<= 3`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 0 chu trình phụ thuộc; 0 task `RUNNING` khi dependency chưa xong; số task `RUNNING` đồng thời luôn `<= 3`; nhánh độc lập không bị đứng oan khi nhánh khác `WAITING_FOR_USER`.

### 5. Edge Cases & Guardrails
- **Vòng sửa lỗi làm ảnh hưởng nhiều agent**: Ví dụ `quality-controller` chỉ ra vừa sai chính tả phụ đề (`sound-designer`) vừa lỗi tràn safe zone (`video-editor`) → tách rõ phụ thuộc: `sound-designer` cập nhật `captions.json` xong trước, sau đó `video-editor` mới re-render `preview-v2.mp4` rồi mới chạy lại `T13-FINAL-QA`.
- **Thay đổi kịch bản ở Phase 5**: Nếu sửa lời thoại làm đổi thời lượng cảnh, đánh dấu lại phụ thuộc cho `timeline-plan.json` và `audio-timeline.json` trước khi dựng lại để tránh lệch sync.

### 6. Ví dụ thực tế Việt Nam
- Khi Creator giao brief vlog sinh viên 45s nhưng **chưa kịp quay video thô và chưa thu giọng đọc người dùng**: DAG cho `viral-strategist` (10→3 hook), `creative-writer` (kịch bản 9 cột + `voiceover-script.txt`), `film-director` (`storyboard.json` + `filming-guide.md` 8 yếu tố) và `visual-director` (`color-palette.json` + `typography.json` kênh Creator) hoàn tất 100%, rồi dừng gọn gàng tại `WAITING_FOR_USER` kèm hướng dẫn quay và thu âm chi tiết — tiết kiệm tối đa thời gian chờ.
