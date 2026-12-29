# Missing Shots — Danh Sách Cảnh Quay Còn Thiếu & Hướng Dẫn Quay Bổ Sung

- **Project ID:** `{{project_id}}`
- **Phụ trách:** `visual-director` (Agent 05) phối hợp `film-director` (Agent 02)
- **Nguồn đối chiếu:** `storyboard/storyboard.json` ↔ `analysis/asset-manifest.json` & `analysis/footage-analysis.json`
- **Chính sách bảo toàn file gốc:** Toàn bộ video thô trong `projects/{{project_id}}/input/raw-videos/` được giữ nguyên ở chế độ **chỉ đọc (`originals_mutated: false`)**.

---

## 1. Tóm Tắt Kiểm Kê Footage Hiện Có

- **Tổng số cảnh theo storyboard:** `{{total_storyboard_shots}}`
- **Số cảnh đã có footage đạt yêu cầu:** `{{covered_shots_count}}`
- **Số cảnh thiếu hoặc cần quay lại (do rung / mờ / thiếu sáng / sai bố cục):** `{{missing_or_retake_count}}`
- **Trạng thái Nhánh Phase 3:** `{{phase3_branch}}` *(nếu `0` video thô → chuyển sang `storyboard/filming-guide.md` đầy đủ; tuyệt đối không giả lập footage)*

---

## 2. Bảng Chi Tiết Cảnh Còn Thiếu / Cần Quay Bổ Sung

| Shot ID | Cảnh (Scene) | Phân loại (`A-roll`/`B-roll`) | Lý do thiếu / lỗi cần quay lại | Mức độ ưu tiên | Hướng dẫn quay bổ sung (Góc máy, Ánh sáng, Thời lượng, Số take) | Quy ước đặt tên file |
| --- | --- | :---: | --- | :---: | --- | --- |
| `{{miss_1_shot_id}}` | `{{miss_1_scene}}` | `A-roll` | `{{miss_1_reason}}` | `HIGH` | `{{miss_1_instructions}}` | `S01_SHOT01_retake_take01.mp4` |
| `{{miss_2_shot_id}}` | `{{miss_2_scene}}` | `B-roll` | `{{miss_2_reason}}` | `MEDIUM` | `{{miss_2_instructions}}` | `S02_SHOT02_broll_take01.mp4` |

---

## 3. Phương Án Thay Thế Hợp Pháp Khi Không Thể Quay Bổ Sung Ngay (Nếu Phù Hợp Brief)

- **Phương án Motion Graphics / Kinetic Typography:** `{{motion_graphics_fallback_or_not_applicable}}` *(chỉ áp dụng khi brief cho phép và không tạo giả cảnh quay người thật hay UI app giả)*
- **Tài nguyên không bị chặn vẫn tiếp tục sản xuất song song:** `{{unblocked_workstreams}}`

---

## 4. Cách Nạp File Bổ Sung

1. Chép các video mới quay vào `projects/{{project_id}}/input/raw-videos/` theo đúng quy ước tên file ở bảng trên (không xóa file cũ).
2. Chạy lại `/studio-footage` để Visual Director cập nhật `asset-manifest.json` và `selected-clips.json` (tận dụng cache SHA256 cho các file cũ không đổi).
