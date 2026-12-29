# Reference Module: Professional Editing Craft, Transitions & Camera Animation (`video-editing`)

Tài liệu chuyên sâu cho **Agent 07 (`video-editor`)** bao phủ 3 sub-skill về tư duy dựng phim điện ảnh ngắn: **`professional-video-editing`**, **`transition-design`**, và **`camera-animation`**.

---

## Sub-skill: `professional-video-editing`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Dựng video TikTok có **nhịp kể chuyện sắc bén, giàu cảm xúc và giữ chân người xem** — tuyệt đối tránh kiểu slide PowerPoint tĩnh nhàm chán — thông qua cấu trúc Hook 0–3s, pattern interrupt mỗi 2–4s, cắt theo động tác/nhịp (match cut), J/L-cut và speed ramp có chủ đích.
- **Kích hoạt**: Xuyên suốt Phase 5 (dựng `rough-cut.mp4`) và Phase 6 (tinh chỉnh nhịp dựng theo phản hồi `film-director` & `viral-strategist`).

### 2. Input / Output & Schema
- **Inputs**: `storyboard/storyboard.json`, `analysis/retention-plan.json`, `scripts/script-final.md`, `analysis/selected-clips.json`, `timeline/audio-timeline.json`.
- **Outputs**: Nhịp dựng thực tế trong composition TSX và chú thích nhịp cắt trong `edit-decision-list.json`.

### 3. Quy trình từng bước
1. **Khóa chặt 3 giây đầu tiên (0–90 frames — Hook Engine)**:
   - Không mở đầu bằng màn hình đen, logo xoay chậm hay lời chào thừa (*"Xin chào mọi người hôm nay mình sẽ..."*).
   - Ngay từ **frame `0–8`** phải có chủ thể/hình ảnh rõ nét, chuyển động mở đầu dứt khoát (`SPRING_PRESETS.snappy`) và tiêu đề Hook xuất hiện trong vòng `<= 0.4s` (frame `12`).
2. **Luật Pattern Interrupt mỗi 2–4 giây (60–120 frames)**:
   - Không để một bố cục tĩnh kéo dài `> 3.5–4.0s` mà không có sự kiện thị giác mới (đổi góc/zoom nhẹ, hiện thẻ nhấn, xuất hiện B-roll, hoặc chuyển cảnh).
   - Loại bỏ hoàn toàn "thời gian chết": cắt sát vào đầu hành động và rời cảnh ngay khi ý chính vừa trọn vẹn.
3. **Ứng dụng J-cut, L-cut & Speed Ramp có kiểm soát**:
   - Dùng `computeCutOverlapFrames("j-cut", 9)` (`src/transitions/presets.ts`) để dẫn âm thanh cảnh tiếp theo vào sớm `0.25–0.33s` ở các điểm chuyển ý mạnh, giúp cắt hình trở nên tự nhiên gần như vô hình.
   - Khi chuyển đổi giữa trạng thái chậm và nhanh trên đồ họa/quỹ đạo, dùng `getSpeedRampProgress(frame, startFrame, duration)` (`src/animations/springs.ts`) để tạo gia tốc mượt rồi hạ đáp êm.
4. **Nguyên tắc Chống PowerPoint & Chống Lạm Dụng Hiệu Ứng**:
   - Không liệt kê gạch đầu dòng dài ngoằng xuất hiện lần lượt trên nền phẳng. Biến mỗi ý thành một hành động trực quan (nhân vật, đồng xu, thanh tiến độ, thẻ 3D).
   - Chỉ giữ hiệu ứng nào phục vụ trực tiếp cho thông điệp hoặc cảm xúc của cảnh.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Khung hình `0–15` đã rõ chủ thể và tiêu đề Hook, không có khoảng đen/trống đầu video.
- [ ] Thời lượng trung vị mỗi cảnh/biến cố thị giác nằm trong khoảng `1.5s–3.5s` (`45–105 frames`), không cảnh tĩnh kéo dài `> 4.0s`.
- [ ] Kết thúc ở CTA rõ ràng, đọng lại đủ `1.5–2.5s` để người xem đọc kịp trước khi lặp vòng.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Nhịp cắt quá nhanh (< 0.8s/cảnh) khiến chữ tiếng Việt đọc không kịp**: Tính tốc độ đọc mắt người tối đa `~3.5–4.0 từ/giây`; nếu một cảnh có 7 từ tiêu đề, phải giữ cảnh tối thiểu `2.2–2.5s` (`66–75 frames`).

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong video 12 giây Sample Campaign: Cảnh 1 (`0.0–3.0s`) mở ngay bằng Sample Mascot nhún nhẹ + câu hỏi Hook kích thích tò mò; Cảnh 2 (`2.9–6.3s`) chuyển mượt sang hành động đồng xu vàng thả vào heo kèm bộ đếm tiến độ; Cảnh 3 (`6.1–9.5s`) chuyển sang thành quả ấm áp với huy hiệu cộng đồng; Cảnh 4 (`9.3–12.0s`) chốt CTA gọn gàng — mỗi 3 giây có 1 điểm đổi nhịp rõ rệt.

---

## Sub-skill: `transition-design`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế ngữ pháp chuyển cảnh thống nhất, hiện đại và mượt mà bằng `@remotion/transitions` và `src/transitions/presets.ts`, tránh lạm dụng hiệu ứng màu mè làm phân tán sự chú ý khỏi câu chuyện.
- **Kích hoạt**: Khi kết nối các cảnh trong `TransitionSeries` ở Phase 4–6 hoặc khi hiệu chỉnh nhịp chuyển cảnh theo phản hồi `film-director` / `quality-controller`.

### 2. Input / Output & Schema
- **Inputs**: `@remotion/transitions` (`TransitionSeries`, `fade`, `slide`), `src/transitions/presets.ts` (`createSpringTransition`, `createLinearTransition`), `analysis/style.json` (`remotionPreset.preferredTransition`, `transitionDurationFrames`).
- **Outputs**: Cấu hình chuyển cảnh trong TSX và thông số `transition_out` trong `timeline.json`.

### 3. Quy trình từng bước
1. **Quy tắc Ngữ Pháp Chuyển Cảnh Nhất Quán (Max 1–2 loại/video)**:
   - Chọn tối đa **2 kiểu chuyển cảnh bổ trợ nhau** cho toàn bộ video (ví dụ: `slide({ direction: "from-right" })` cho các cảnh chuyển tiến trình năng động và `fade()` cho cảnh lắng cảm xúc hoặc sang khung CTA).
   - **Cấm** mỗi cảnh dùng một kiểu chuyển cảnh khác nhau (xoay, lật, đồng hồ, kéo màn hỗn tạp) gây cảm giác nghiệp dư.
2. **Định chuẩn thời lượng chuyển cảnh (`10–16 frames @ 30 FPS`)**:
   - Nhịp TikTok nhanh (`10–15s`): dùng **`10–14 frames`** (`0.33–0.47s`) với `createSpringTransition({ durationInFrames: 14, damping: 20 })`.
   - Nhịp kể chuyện ấm áp (`30–60s`): dùng **`14–18 frames`** (`0.47–0.60s`) với `fade()` + `createLinearTransition` hoặc spring dịu.
3. **Đồng bộ hướng chuyển động (Directional Continuity)**:
   - Nếu vật thể hoặc câu chuyện đang đi về phía trước (bước 1 → bước 2 → bước 3), dùng nhất quán `slide({ direction: "from-right" })` hoặc `from-bottom`, không đảo ngược chiều vô cớ giữa các cảnh.
4. **Bảo vệ văn bản và phụ đề trong vùng chồng lấn**:
   - Không đặt chữ mới xuất hiện ngay tại frame 0 của cảnh sau khi cảnh trước chưa kịp mờ đi (`overlap` 14f) — để tiêu đề cảnh mới bắt đầu xuất hiện từ `frame >= 6` nhằm tránh hai lớp chữ đè rối lên nhau trong giữa transition.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Tối đa 2 kiểu chuyển cảnh bổ trợ nhau trong toàn video.
- [ ] Độ dài chuyển cảnh nằm trong `10–16 frames` (khớp `style.json` nếu dựng theo video mẫu).
- [ ] Kiểm tra ảnh trích xuất ngay tại trung điểm chuyển cảnh: không có 2 tiêu đề lớn đè nhau khó đọc, không lộ viền đen hở mép màn hình.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Hở khe đen 1px khi dùng `slide()`**: Đảm bảo cả hai cảnh đều có lớp nền `<AbsoluteFill style={{ backgroundColor: ... }}>` kín 100% khung `1080×1920`, không để nền trong suốt mặc định của Remotion lọt màu đen phía sau.

### 6. Ví dụ thực tế TikTok Việt Nam
- Kế thừa ngôn ngữ chuyển cảnh của `StudioShowcaseDemo` (`fade` 14f + `slide` 16f), video mới `StudioShowcaseDemo` 4 cảnh sử dụng `slide({ direction: "from-right" })` `14f` cho chuyển bước 1→2 và 2→3, sau đó dùng `fade()` `14f` dịu mắt bước sang khung CTA kết thúc, đồng thời trễ tiêu đề mỗi cảnh `6 frames` để chữ mới hiện sạch bóng sau khi cảnh cũ rời khung.

---

## Sub-skill: `camera-animation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tạo chuyển động máy quay tự nhiên (Ken Burns tinh tế, camera breathing drift, zoom nhấn vào điểm cao trào, và motion blur tiết chế) bằng `src/animations/springs.ts` và `@remotion/motion-blur` để khung hình luôn có "hơi thở" sống động thay vì đóng băng.
- **Kích hoạt**: Ở Phase 4–6 cho cả cảnh quay tĩnh, ảnh B-roll và cảnh đồ họa chuyển động (motion graphics).

### 2. Input / Output & Schema
- **Inputs**: `src/animations/springs.ts` (`getCameraDrift`), `@remotion/motion-blur` (`Trail` — đã kiểm chứng sử dụng tại `remotion/compositions/StudioShowcaseDemo.tsx:3`), `storyboard.json` (mục `camera_movement`).
- **Outputs**: Các lớp wrapper biến đổi `transform: translate3d(...) scale(...)` tất định trong từng scene TSX.

### 3. Quy trình từng bước
1. **Tạo hơi thở tinh tế cho nền & chủ thể (`getCameraDrift`)**:
   - Dùng `getCameraDrift(frame, fps)` tạo chuyển động trôi nhẹ `±4..8px` và zoom cực êm `1.00 → 1.04` trong suốt cảnh.
   - Mọi cảnh quay tĩnh hoặc đồ họa tối thiểu phải có độ trượt/zoom nhẹ để không bao giờ kích hoạt cảm giác đứng khung hình (`freezedetect`).
2. **Zoom nhấn có mục đích (Push-In / Pull-Out)**:
   - **Slow Push-In (`scale: 1.00 → 1.06`)**: Dùng cho cảnh kể chuyện cảm xúc hoặc dẫn tới điểm tiết lộ (reveal).
   - **Punch-In (`scale: 1.00 → 1.12` trong 10 frames theo `SPRING_PRESETS.snappy`)**: Dùng đúng 1–2 lần tại câu chốt cao trào hoặc hành động đồng xu rơi.
   - Luôn giữ `transformOrigin` bám đúng chủ thể trọng tâm (ví dụ `"50% 42%"` cho khuôn mặt/nhân vật trung tâm) và đảm bảo ảnh/video nền đủ độ phủ (`scale >= 1.04` khi pan) để không lộ mép đen.
3. **Sử dụng `@remotion/motion-blur` cực kỳ tiết chế trên CPU**:
   - Chỉ áp dụng `<Trail layers={4} lagInFrames={0.35} trailOpacity={0.3}>` (như `StudioShowcaseDemo.tsx`) lên **vật thể chuyển động nhanh không phải chữ** (đồng xu bay, tia sáng, biểu tượng phóng tới).
   - **KHÔNG BAO GIỜ** bọc `<CameraMotionBlur>` lên toàn bộ khung hình `1080×1920` hay lên chữ tiếng Việt (vừa làm nhòe dấu thanh khó đọc, vừa tăng gấp 5–10 lần thời gian render CPU 4 nhân!).

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Mọi chuyển động camera đều dùng `translate3d` / `scale` tất định theo `frame`, không rung giật biên độ lớn.
- [ ] 0 mép đen hở ra ở các góc màn hình khi pan/zoom.
- [ ] `@remotion/motion-blur` chỉ dùng cho đối tượng nhanh chọn lọc, tuyệt đối không làm mờ chữ/phụ đề tiếng Việt và không gây nghẽn render CPU.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Chóng mặt do zoom/pan quá nhanh hoặc đổi hướng liên tục**: Giữ biên độ zoom chậm `<= 2% mỗi giây` cho drift nền; chỉ cho phép chuyển động nhanh tại các điểm nhấn `< 0.5s`.

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong cảnh 2 của `StudioShowcaseDemo`: nền ánh sáng `StudioLighting` trôi nhẹ bằng `getCameraDrift`, nhân vật Sample Mascot phóng nhẹ từ `0.94 → 1.02` khi nhận đồng xu, và chỉ riêng đồng xu vàng rơi xuống khe heo được bọc `<Trail layers={4} lagInFrames={0.35} trailOpacity={0.28}>` để tạo vệt chuyển động mượt mà trong khi chữ tiếng Việt bên trên vẫn sắc nét 100%.
