# Reference Module: Storyboard, Shot List & Filming Guide (`film-direction`)

Tài liệu chuyên sâu cho **Agent 02 (`film-director`)** bao phủ 2 sub-skill lập hồ sơ tiền kỳ & sản xuất: **`storyboard-generation`** và **`shot-list-generation`**.

---

## Sub-skill: `storyboard-generation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuyển `director-treatment.md`, `script-final.md` và `style.json` thành hai bản vẽ kỹ thuật chính xác từng frame ở `30 FPS`: **`storyboard.json`** (mô tả hình ảnh, bố cục, chuyển động, chuyển cảnh) và **`timeline-plan.json`** (trục thời gian chuẩn hóa tương thích với `remotion/components/AutoTimeline.ts` và `TransitionSeries` của Remotion).
- **Kích hoạt**: Ở cuối **Phase 2 — CREATIVE DEVELOPMENT** (ngay khi `script-final.md` được chốt) và cập nhật ở **Phase 4 — PRODUCTION** sau khi có `selected-clips.json` hoặc voiceover thực tế.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/storyboard/director-treatment.md`, `projects/<id>/scripts/{script-final.md,script-timeline.json,on-screen-text.json}`, `projects/<id>/analysis/{style.json,retention-plan.json}`, `VIDEO_STYLE_GUIDE.md`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/storyboard/storyboard.json`
  - `projects/<project-id>/timeline/timeline-plan.json`
- **Schema chuẩn `storyboard.json`**:
  ```json
  {
    "project_id": "sample-brand-studio-12s",
    "fps": 30,
    "resolution": { "width": 1080, "height": 1920 },
    "total_duration_sec": 12.0,
    "total_frames": 360,
    "safe_zone": { "top": 150, "right": 160, "left": 60, "bottom": 380 },
    "scenes": [
      {
        "scene_id": "S01",
        "title": "Hook — Mỗi ngày chỉ vài giây",
        "start_sec": 0.0,
        "end_sec": 3.0,
        "duration_frames": 98,
        "transition_out": { "type": "fade", "duration_frames": 8 },
        "shot_type": "Motion-Card-CU",
        "camera_movement": "zoom-in",
        "lighting_mood": "Studio high-key hồng phấn mềm #FFF6FA",
        "visual_description": "Đồng xu vàng #F5B82E rơi xoay nhẹ vào thẻ 3D nổi bật, hiệu ứng hào quang mềm phía sau.",
        "subject_action": "Đồng xu đáp xuống kích hoạt vòng sáng lan tỏa đúng frame 18.",
        "on_screen_text": {
          "headline": "Chỉ vài giây mỗi ngày",
          "caption_lines": ["Chỉ vài giây mỗi ngày", "nuôi Sample Campaign lớn dần"],
          "anchor_zone": "lower_safe_band_y60_76"
        },
        "audio_sfx_cue": "coin-drop tại 00:00.600, soft-whoosh tại 00:02.750",
        "asset_type": "motion-graphics",
        "pattern_interrupt_sec": 1.6,
        "purpose": "Giữ chân 3 giây đầu bằng chuyển động xu + chữ lớn dễ đọc"
      }
    ]
  }
  ```
- **Công thức tính tổng frame chính xác với `TransitionSeries` (Remotion)**:
  - `total_frames = sum(scene.duration_frames) - sum(transition_out.duration_frames)`
  - Ví dụ khớp đúng thực tế repo (`remotion/compositions/StudioShowcaseDemo.tsx`): 3 cảnh `110 + 120 + 100 = 330`, trừ 2 transition overlap `14 + 16 = 30` → đúng **`300 frames = 10.0s`**.
  - Với bản mới 12.0s (`360 frames`, 4 cảnh, 3 transition overlap `10 + 10 + 10 = 30`): tổng thời lượng thô 4 cảnh phải bằng `360 + 30 = 390 frames` (ví dụ `98 + 102 + 100 + 90 = 390`).
- **Tương thích `timeline-plan.json` với `remotion/components/AutoTimeline.ts`**:
  - Mỗi beat trong `timeline-plan.json` có đủ `id`, `scene_id`, `text`, `startSec`, `endSec`, `startFrame`, `endFrame`, `durationInFrames`, `assetType` (`"footage" | "screen-recording" | "motion-graphics" | "image"`), `assetPath` (hoặc `null` nếu chờ quay/motion).

### 3. Quy trình từng bước
1. **Đồng bộ thời lượng mục tiêu**: Đọc `script-timeline.json` (và thời lượng voiceover thực tế nếu đã có trong `audio-timeline.json`, cộng `0.3–0.5s` tail mượt).
2. **Phân rã từng cảnh theo beat**: Mỗi cảnh dài lý tưởng `2.0–4.0s` (trừ hook `1.5–3.0s` để kéo chú ý tức thì); đảm bảo mỗi cảnh đều có ít nhất 1 biến đổi thị giác (`pattern_interrupt_sec`) nếu dài hơn `2.0s`.
3. **Tính toán frame chính xác 30 FPS**: Khóa công thức `TransitionSeries` để tổng số frame sau khi trừ overlap bằng đúng `Math.round(total_duration_sec * 30)`.
4. **Gắn neo Safe Zone & loại tài nguyên**: Ghi rõ `anchor_zone` cho tiêu đề và phụ đề (không bao giờ đè mặt nhân vật hoặc lọt vào vùng cấm `top<150`, `right<160`, `left<60`, `bottom<380`), và khai báo trung thực `asset_type`.
5. **Xuất song song `storyboard.json` và `timeline-plan.json`** để `visual-director`, `sound-designer` và `video-editor` làm việc song song không lệch thời gian.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Công thức `sum(duration_frames) - sum(overlap_frames) === total_frames` khớp tuyệt đối; 100% cảnh có `shot_type`, `camera_movement` hợp lệ theo `styleSchema.ts`, `on_screen_text <= 2 dòng`, `audio_sfx_cue`, `asset_type` và `purpose`; 0 cảnh tĩnh kéo dài `> 1.5s`.

### 5. Edge Cases & Guardrails
- **Thay đổi độ dài sau khi có voiceover thật**: Nếu người dùng thu giọng đọc người dùng chậm hoặc nhanh hơn kịch bản dự kiến `> 0.5s`, cập nhật ngay `timeline-plan.json` theo thời lượng audio thực tế trước khi `video-editor` dựng bản cuối.
- **Không gán đường dẫn file giả**: Nếu cảnh cần footage chưa quay, đặt `assetPath: null` và `asset_status: "MISSING_REQUIRES_FILMING"` thay vì điền tên file không tồn tại.

### 6. Ví dụ thực tế Việt Nam
- Trong dự án **Sample Campaign 12s (4 cảnh, 360 frames)**:
  - `S01` (`0.0–3.0s`, `98f`, `fade 10f`): Hook đồng xu vàng + thẻ 3D *"Chỉ vài giây mỗi ngày"* (`zoom-in`).
  - `S02` (`3.0–6.2s`, `106f`, `slide 10f`): Nhịp tích góp nhỏ hằng ngày — thanh tiến trình nuôi heo tăng mượt (`subtle-drift`).
  - `S03` (`6.2–9.4s`, `106f`, `fade 10f`): Niềm vui tích tiểu thành đại — ánh sáng ấm lan tỏa quanh biểu tượng Sample Mascot (`pan-right` nhẹ).
  - `S04` (`9.4–12.0s`, `80f`, kết mượt `0.4s` tail): CTA tích cực *"Bắt đầu thói quen nhỏ hôm nay cùng Sample Campaign"* (`zoom-out` êm).
  - Kiểm tra toán học: `(98 + 106 + 106 + 80) - (10 + 10 + 10) = 390 - 30 = 360 frames = 12.00s` (chính xác từng frame!).

---

## Sub-skill: `shot-list-generation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuyển `storyboard.json` thành danh sách cảnh quay tác nghiệp (**`shot-list.csv`** 12 cột) và bản hướng dẫn quay dễ hiểu cho người dùng (**`filming-guide.md`** đủ 8 yếu tố bắt buộc của Phase 3 Nhánh A) — giúp người dùng tự quay bằng điện thoại vẫn đạt chất lượng hình ảnh đồng bộ và dễ hậu kỳ.
- **Kích hoạt**: Cuối Phase 2 (sinh `shot-list.csv`) và bắt buộc ở **Phase 3 — PRE-PRODUCTION Nhánh A** khi `projects/<id>/input/raw-videos/` có `0` file video thô (hoặc khi `missing-shots.md` báo thiếu cảnh trọng yếu).

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/storyboard/storyboard.json`, `projects/<id>/storyboard/director-treatment.md`, `projects/<id>/scripts/script-final.md`, `projects/<id>/analysis/missing-shots.md`.
- **Outputs sở hữu độc quyền**:
  - `projects/<project-id>/storyboard/shot-list.csv`
  - `projects/<project-id>/storyboard/filming-guide.md`
- **Schema 12 cột bắt buộc của `shot-list.csv`**:
  `shot_id,scene_id,roll_type,shot_type,camera_movement,duration_sec,location,lighting_setup,subject_action,spoken_line,recommended_takes,target_filename`
  - `roll_type`: `A-roll` | `B-roll` | `Screen-Recording` | `Motion-Graphic`
  - `target_filename`: Quy ước chuẩn không dấu, dễ sắp xếp và tự nhận diện: `S<scene>_<A|B><shot>_<slug>_take<01>.mp4` (ví dụ `S01_A01_hook-ban-hoc_take01.mp4`).
- **8 yếu tố BẮT BUỘC trong `filming-guide.md` (§XII Phase 3)**:
  1. **Người dùng cần quay cảnh gì** (mô tả cụ thể khung hình & đạo cụ).
  2. **Góc máy** (cỡ cảnh, độ cao camera ngang mắt hay top-down, khung dọc 9:16).
  3. **Thời lượng** (thời lượng cần nói/hành động + cộng thêm 1.5s đệm đầu/cuối để dễ cắt).
  4. **Ánh sáng** (hướng nguồn sáng, tránh ngược sáng, nhiệt màu nhất quán).
  5. **Hành động** (động tác tay, di chuyển vật thể, ánh mắt).
  6. **Lời thoại** (chính xác từng câu từ `script-final.md`, kèm nhịp nhấn).
  7. **Số take đề xuất** (thường 2–3 take cho A-roll hook, 2 take cho B-roll).
  8. **Hướng dẫn đặt tên file & thư mục lưu** (lưu vào `projects/<id>/input/raw-videos/` theo đúng quy ước `target_filename`).

### 3. Quy trình từng bước
1. **Rã từng scene thành các shot độc lập**: Một cảnh 4 giây có thể gồm 1 shot A-roll (2.5s) + 1 shot B-roll cận tay (1.5s) để tạo pattern interrupt.
2. **Điền đủ 12 cột trong `shot-list.csv`**: Đặt giá trị chuỗi có dấu phẩy trong ngoặc kép chuẩn RFC-4180; đánh dấu rõ những shot là `Motion-Graphic` (không cần người dùng quay) tách biệt với `A-roll`/`B-roll` (cần quay).
3. **Kiểm tra điều kiện Nhánh A (`missing-shots.md` / 0 raw videos)**:
   - **QUY TẮC TUYỆT ĐỐI**: **KHÔNG BAO GIỜ giả vờ đã có footage.**
   - Soạn `filming-guide.md` bằng tiếng Việt rõ ràng, thân thiện với điện thoại (bật khung dọc 9:16, 1080p 30 FPS, khóa nét/phơi sáng, lau ống kính, chừa khoảng trống dưới đáy 380px cho phụ đề TikTok).
   - Gom các shot cùng bối cảnh/ánh sáng lại với nhau theo nhóm (Batch Shooting Order) để người dùng quay nhanh một lượt không phải di chuyển đèn nhiều lần.
4. **Bàn giao cho `executive-producer`**: Báo rõ danh sách file cần người dùng đặt vào `projects/<id>/input/raw-videos/` để chuyển trạng thái nhánh footage sang `WAITING_FOR_USER`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: `shot-list.csv` parse sạch đủ 12 cột, 100% khớp `scene_id` của `storyboard.json`; `filming-guide.md` có đủ **8/8 yếu tố bắt buộc** cho mọi shot cần quay; có hướng dẫn cài đặt điện thoại 9:16 30fps và chừa safe zone; không giả lập footage.

### 5. Edge Cases & Guardrails
- **Dự án 100% Motion Graphics (như TEST 5)**: Vẫn xuất `shot-list.csv` ghi `roll_type=Motion-Graphic` cho từng cảnh và ghi rõ trong `filming-guide.md`: *"Dự án sử dụng chế độ Motion Graphics từ tài nguyên hợp lệ có sẵn; không yêu cầu quay ngoại cảnh mới trừ khi người dùng muốn chèn thêm A-roll."*
- **Cảnh thao tác trên ứng dụng**: Nếu brief cần hiển thị thao tác app thật, hướng dẫn người dùng quay màn hình thật (`Screen-Recording`) và che toàn bộ thông tin cá nhân/số dư/số điện thoại (chống `PII_LEAK`) — tuyệt đối không chỉ đạo vẽ giao diện app giả.

### 6. Ví dụ thực tế Việt Nam
- **Trích đoạn `shot-list.csv` cho Vlog Sinh Viên Creator**:
  ```csv
  shot_id,scene_id,roll_type,shot_type,camera_movement,duration_sec,location,lighting_setup,subject_action,spoken_line,recommended_takes,target_filename
  SH01,S01,A-roll,MCU,static,3.0,"Bàn học KTX/phòng trọ","Ánh sáng cửa sổ chếch 45 độ bên trái, tránh đèn trần gắt","Cầm tập hóa đơn mini nhìn thẳng ống kính, nhướng mày cười nhẹ","Cuối tháng rồi mà ví còn đúng từng này, mấy bạn có quen cảnh này không?",3,S01_A01_hook-hoa-don_take01.mp4
  SH02,S02,B-roll,ECU,zoom-in,2.2,"Mặt bàn gỗ gọn gàng","Đèn bàn ánh sáng ấm 4000K rọi chéo","Đặt cuốn sổ ghi chi tiêu và gạch 3 khoản cố định bằng bút đậm","Mình chia thử theo 3 hũ nhỏ này từ đầu tháng...",2,S02_B01_so-chi-tieu_take01.mp4
  ```
