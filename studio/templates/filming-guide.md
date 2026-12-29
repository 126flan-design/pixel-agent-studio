# Filming Guide — Hướng Dẫn Quay Chi Tiết Cho Người Dùng (Phase 3 — Nhánh A)

- **Project ID:** `{{project_id}}`
- **Phụ trách lập hướng dẫn:** `film-director` (Agent 02) phối hợp `visual-director` (Agent 05)
- **Định dạng quay chuẩn:** Quay dọc **9:16** (`1080×1920` hoặc `4K` dọc), **30 FPS**, khóa lấy nét & phơi sáng (AE/AF Lock), micro gần nguồn thoại, tránh bật bộ lọc màu gắt trên điện thoại.

> **THÔNG BÁO TRUNG THỰC (NO FAKE FOOTAGE NOTICE — §XII):**  
> Hiện tại thư mục `projects/{{project_id}}/input/raw-videos/` **chưa có video thô phù hợp** cho các cảnh dưới đây. Hệ thống **tuyệt đối không giả vờ đã có footage** và không tự tạo cảnh quay người thật giả. Trong lúc chờ bạn quay và chép file vào `projects/{{project_id}}/input/raw-videos/`, ekip vẫn có thể tiếp tục chuẩn bị các phần việc không bị chặn (kịch bản, timeline, motion graphics, hướng dẫn âm thanh).

---

## 1. Bảng Hướng Dẫn Quay Đầy Đủ 9 Yếu Tố (§XII)

Mỗi cảnh quay bắt buộc chỉ rõ: **(1) Cảnh cần quay**, **(2) Góc máy**, **(3) Thời lượng**, **(4) Ánh sáng**, **(5) Hành động**, **(6) Lời thoại**, **(7) Số take đề xuất**, **(8) Quy ước đặt tên file**, kèm **(9) Cam kết không giả lập footage**.

### Cảnh 1 — `SHOT-01`: `{{shot_01_scene_title}}`
- **Cảnh cần quay (Scene):** `{{shot_01_scene_desc}}`
- **Góc máy (Camera Angle & Framing):** `{{shot_01_angle}}` *(chừa khoảng trống trên >=150px, phải >=160px, dưới >=380px cho giao diện TikTok — không để đỉnh đầu sát mép trên)*
- **Thời lượng quay (Duration):** `{{shot_01_duration_sec}}` giây *(quay dư thêm 1 giây đầu và 1 giây cuối để Video Editor cắt chuyển cảnh mượt)*
- **Ánh sáng (Lighting):** `{{shot_01_lighting}}` *(ưu tiên ánh sáng tự nhiên mặt hướng về cửa sổ hoặc đèn chiếu góc 45°, tránh ngược sáng)*
- **Hành động nhân vật (Action):** `{{shot_01_action}}`
- **Lời thoại (Dialogue):** `"{{shot_01_dialogue}}"`
- **Số take đề xuất (Takes Recommended):** `{{shot_01_takes}}` take *(1 take đúng kịch bản, 1 take nhịp nhanh hơn một chút, 1 take biểu cảm tự nhiên nhất)*
- **Quy ước đặt tên file (Filename Convention):** `S01_SHOT01_{{shot_01_slug}}_take01.mp4` *(tăng dần `take02`, `take03`)*

### Cảnh 2 — `SHOT-02`: `{{shot_02_scene_title}}`
- **Cảnh cần quay (Scene):** `{{shot_02_scene_desc}}`
- **Góc máy (Camera Angle & Framing):** `{{shot_02_angle}}`
- **Thời lượng quay (Duration):** `{{shot_02_duration_sec}}` giây *(kèm 1s đầu + 1s cuối)*
- **Ánh sáng (Lighting):** `{{shot_02_lighting}}`
- **Hành động nhân vật (Action):** `{{shot_02_action}}`
- **Lời thoại (Dialogue):** `"{{shot_02_dialogue}}"`
- **Số take đề xuất (Takes Recommended):** `{{shot_02_takes}}` take
- **Quy ước đặt tên file (Filename Convention):** `S02_SHOT02_{{shot_02_slug}}_take01.mp4`

### Cảnh 3 — `SHOT-03`: `{{shot_03_scene_title}}`
- **Cảnh cần quay (Scene):** `{{shot_03_scene_desc}}`
- **Góc máy (Camera Angle & Framing):** `{{shot_03_angle}}`
- **Thời lượng quay (Duration):** `{{shot_03_duration_sec}}` giây *(kèm 1s đầu + 1s cuối)*
- **Ánh sáng (Lighting):** `{{shot_03_lighting}}`
- **Hành động nhân vật (Action):** `{{shot_03_action}}`
- **Lời thoại (Dialogue):** `"{{shot_03_dialogue}}"`
- **Số take đề xuất (Takes Recommended):** `{{shot_03_takes}}` take
- **Quy ước đặt tên file (Filename Convention):** `S03_SHOT03_{{shot_03_slug}}_take01.mp4`

---

## 2. Quy Ước Đặt Tên File & Thư Mục Nạp Vào Studio

1. **Định dạng tên file chuẩn:** `S<số_cảnh>_SHOT<số_shot>_<mô_tả_ngắn_không_dấu>_take<01|02|03>.mp4`
   - Ví dụ: `S01_SHOT01_hook_mo_dau_take01.mp4`, `S02_SHOT02_broll_ban_hoc_take02.mp4`
2. **Nơi đặt file video thô:** Chép toàn bộ file vừa quay vào `projects/{{project_id}}/input/raw-videos/`.
3. **Nơi đặt file giọng đọc (nếu thu riêng giọng đọc người dùng / VO):** Chép vào `projects/{{project_id}}/input/voiceover/`.
4. **Cam kết an toàn dữ liệu:** Studio giữ toàn bộ thư mục `input/` ở chế độ **chỉ đọc (read-only)** — không bao giờ chỉnh sửa hay xóa video gốc của bạn.

---

## 3. Checklist Nhanh Trước Khi Bấm Quay

- [ ] Lau sạch ống kính camera điện thoại, bật khung lưới (Grid 3×3), quay dọc `9:16` `30 FPS`.
- [ ] Giữ khoảng trống khuôn hình phù hợp vùng an toàn TikTok (`top>=150px, bottom>=380px, right>=160px`) để phụ đề không đè lên mặt.
- [ ] Tắt quạt/nguồn ồn lớn gần micro nếu thu tiếng trực tiếp.
- [ ] Đọc thử một lượt lời thoại tự nhiên trước khi quay take chính.
- [ ] Sau khi chép file vào `input/raw-videos/`, chạy `/studio-footage` hoặc `/studio-resume` để Visual Director tự động phân loại và chọn take tốt nhất.
