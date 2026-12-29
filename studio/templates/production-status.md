# Production Status — Báo Cáo Tiến Độ Ekip Sản Xuất

- **Project ID:** `{{project_id}}`
- **Cập nhật lần cuối (UTC):** `{{updated_at}}`
- **Pha hiện tại (Phase 0–9):** `Phase {{current_phase}} — {{current_phase_name}}`
- **Trạng thái tổng thể:** `{{project_status}}` *(`ACTIVE` | `PAUSED` | `QUOTA_PAUSED` | `WAITING_FOR_USER` | `COMPLETED` | `FAILED`)*
- **Vòng chỉnh sửa hiện tại (Revision Loop):** `{{revision_loop_count}} / 3`
- **Checkpoint gần nhất:** `projects/{{project_id}}/timeline/checkpoint.json` (`{{checkpoint_id}}`)

---

## 1. Bảng Trạng Thái Nhiệm Vụ 8 Agent (`timeline/task-board.json`)

| Task ID | Agent phụ trách | Trạng thái | Ưu tiên | Phụ thuộc | Đầu ra đã tạo (đã xác minh trên đĩa) | Vòng sửa | Blockers |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| `{{task_id_1}}` | `executive-producer` | `{{status_1}}` | `HIGH` | — | `brief/production-brief.md` | `0` | `—` |
| `{{task_id_2}}` | `viral-strategist` | `{{status_2}}` | `HIGH` | `{{task_id_1}}` | `analysis/viral-strategy.md` | `0` | `—` |
| `{{task_id_3}}` | `creative-writer` | `{{status_3}}` | `HIGH` | `{{task_id_2}}` | `scripts/script-final.md` | `0` | `—` |
| `{{task_id_4}}` | `film-director` | `{{status_4}}` | `HIGH` | `{{task_id_3}}` | `storyboard/storyboard.json` | `0` | `—` |
| `{{task_id_5}}` | `visual-director` | `{{status_5}}` | `MEDIUM` | `{{task_id_1}}` | `analysis/asset-manifest.json` | `0` | `—` |
| `{{task_id_6}}` | `sound-designer` | `{{status_6}}` | `MEDIUM` | `{{task_id_3}}` | `analysis/audio-quality-report.json` | `0` | `—` |
| `{{task_id_7}}` | `video-editor` | `{{status_7}}` | `HIGH` | `{{task_id_4}}, {{task_id_5}}, {{task_id_6}}` | `previews/preview-v1.mp4` | `0` | `—` |
| `{{task_id_8}}` | `quality-controller` | `{{status_8}}` | `CRITICAL` | `{{task_id_7}}` | `reviews/qa-report.md` | `0` | `—` |

> *Trạng thái hợp lệ theo §XIII:* `PENDING`, `READY`, `RUNNING`, `BLOCKED`, `IN_REVIEW`, `REVISION_REQUIRED`, `APPROVED`, `COMPLETED`, `FAILED`, `WAITING_FOR_USER`.

---

## 2. Trạng Thái Khóa File & Tài Nguyên CPU

- **Đang chạy song song:** `{{active_agents_count}} / 3` agent
- **Khóa Render nặng (1 lock):** `{{render_lock_status}}`
- **Khóa Whisper CPU (1 lock):** `{{whisper_lock_status}}`
- **Active File Locks:** `{{active_file_locks_summary}}`

---

## 3. Rủi Ro, Điểm Nghẽn & Trạng Thái Quota

- **Vấn đề đang chặn (Blockers):** `{{active_blockers}}`
- **Trạng thái Quota Model:** `{{quota_status}}` *(nếu gặp `429`: không retry vòng lặp, lưu checkpoint và liệt kê tác vụ cục bộ vẫn chạy được bên dưới)*
- **Công việc cục bộ có thể tiếp tục ngay không cần gọi model bị giới hạn:**
  1. `{{local_runnable_task_1}}`
  2. `{{local_runnable_task_2}}`

---

## 4. Bước Tiếp Theo Đề Xuất

1. `{{next_step_1}}`
2. `{{next_step_2}}`
