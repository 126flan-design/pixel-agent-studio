# Reference Module: Camera, Composition, Pacing & Visual Continuity (`film-direction`)

Tài liệu chuyên sâu cho **Agent 02 (`film-director`)** bao phủ 4 sub-skill ngôn ngữ hình ảnh cốt lõi: **`camera-direction`**, **`scene-composition`**, **`pacing-and-rhythm`**, và **`visual-continuity`**.

---

## Sub-skill: `camera-direction`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chọn cỡ cảnh (shot scale) và chuyển động máy quay (camera movement) có mục đích kể chuyện rõ ràng, đồng thời ánh xạ trực tiếp sang các thông số hoạt hình tất định của Remotion (`remotion/templates/styleSchema.ts`, `src/animations/springs.ts`, `src/effects/StudioLighting.tsx`).
- **Kích hoạt**: Khi thiết kế `storyboard.json`, `shot-list.csv`, `filming-guide.md`, hoặc tối ưu cảm giác sống động ở Phase 5.

### 2. Input / Output & Schema
- **Inputs**: `director-treatment.md`, `style.json`, `remotion/templates/styleSchema.ts`, `VIDEO_STYLE_GUIDE.md`.
- **Outputs**: Trường `shot_type` và `camera_movement` chuẩn hóa trong `storyboard.json` & `shot-list.csv`, cùng hướng dẫn đặt máy trong `filming-guide.md`.
- **Thang cỡ cảnh TikTok 9:16 chuẩn (Shot Scale Ladder)**:
  - `ECU` (Đặc tả) / `Macro`: nhấn chi tiết cảm xúc (đồng xu, ánh mắt, nét bút, ly cà phê).
  - `CU` (Cận cảnh): tạo kết nối thân mật ở hook 0–3s và điểm cao trào cảm xúc.
  - `MCU` (Trung cận — chuẩn vlog TikTok): khung từ ngực lên đầu, đủ không gian cử chỉ tay và biểu cảm.
  - `MS` / `MLS` (Trung cảnh / Trung rộng): cho thấy bối cảnh bàn học, căn phòng, hành động toàn thân trên.
  - `WS` (Toàn cảnh): thiết lập không gian (sân trường, quán cà phê, góc phòng) — dùng ngắn 1–2s làm cảnh chuyển.
  - `POV` / `OTS` (Góc nhìn thứ nhất / Qua vai): đưa người xem vào cảm giác tự trải nghiệm.
  - `Motion-Card`: bố cục thẻ đồ họa chiều sâu 3D (`DepthCard3D` + `StudioLighting`) cho các cảnh motion graphics.
- **Ánh xạ chính xác sang 6 chuyển động hỗ trợ trong `remotion/templates/styleSchema.ts`**:
  `static` | `subtle-drift` | `zoom-in` | `zoom-out` | `pan-left` | `pan-right`
  *(Khi `analyze-reference.py` báo `tilt-up`/`tilt-down`, ánh xạ sang `subtle-drift` và ghi rõ trục dọc cho custom scene; kết hợp `getCameraDrift` và `getSpeedRampProgress` từ `src/animations/springs.ts` để khung hình luôn "thở" tự nhiên, không chết cứng).*

### 3. Quy trình từng bước
1. Gán cỡ cảnh theo mục tiêu cảm xúc: Mở đầu bằng `MCU`/`CU` hoặc `Motion-Card-CU` để lập tức kéo sự chú ý; xen kẽ tối thiểu 2 cỡ cảnh khác nhau giữa 2 shot liền kề (tránh jump-cut khó chịu cùng cỡ cảnh không có chủ ý).
2. Gán chuyển động camera theo năng lượng câu chuyện: `zoom-in` chậm (3–6%) cho câu nhấn hoặc tiết lộ thông tin; `zoom-out` nhẹ cho kết mở/CTA; `subtle-drift` cho cảnh giải thích cần độ êm; `pan-left`/`pan-right` khớp hướng trượt transition.
3. Khóa cường độ chuyển động vừa phải (không zoom giật liên tục gây chóng mặt, không rung lắc mất chữ).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 100% `camera_movement` nằm trong 6 giá trị chuẩn của `styleSchema.ts`; không có 2 cảnh liên tiếp tĩnh hoàn toàn `static` kéo dài `> 1.5s`; chuyển động phục vụ rõ ràng điểm nhấn nội dung.

### 5. Edge Cases & Guardrails
- **Cảnh có phụ đề dày hoặc số liệu ngắn**: Dùng `subtle-drift` biên độ nhỏ (≤2–3% dịch chuyển) để mắt người xem đọc chữ thoải mái, tránh motion blur làm nhòe ký tự tiếng Việt có dấu.

### 6. Ví dụ thực tế Việt Nam
- Cảnh mở đầu Sample Campaign 12s dùng `Motion-Card-CU` + `zoom-in` mượt (`1.00 → 1.06` theo `SPRING_PRESETS`) theo nhịp đồng xu rơi; sang Cảnh 2 đổi sang `subtle-drift` nhẹ để mắt tập trung vào thông điệp tích góp hằng ngày.

---

## Sub-skill: `scene-composition`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tổ chức bố cục khung hình dọc `9:16 (1080×1920)` cân đối, có phân cấp thị giác rõ ràng và tuân thủ tuyệt đối **Vùng An Toàn TikTok (Safe Zones)** để không một ký tự hay chi tiết quan trọng nào bị giao diện TikTok che khuất.
- **Kích hoạt**: Khi dựng mô tả khung hình trong `storyboard.json`, rà soát `compositionAndLayout.gridDetail3x3` từ `style.json`, và duyệt `rough-cut.mp4`.

### 2. Input / Output & Schema
- **Inputs**: `VIDEO_STYLE_GUIDE.md`, `remotion/templates/videoConfig.ts` (`TIKTOK_SAFE_ZONE`), `style.json`.
- **Outputs**: Quy hoạch tọa độ vùng hiển thị trong `storyboard.json` (`safe_zone`, `anchor_zone`) và ghi chú bố cục trong `director-treatment.md`.
- **Thông số Vùng An Toàn TikTok cứng (`1080×1920`)**:
  - `top >= 150px` (tránh tab *Đang Follow / Dành cho bạn* & nút tìm kiếm).
  - `right >= 160px` (tránh cột Avatar, Tim, Bình luận, Lưu, Chia sẻ).
  - `left >= 60px`.
  - `bottom >= 380px` (tránh tên kênh, mô tả video, thanh nhạc và thanh tua).
  - Chiều rộng vùng nội dung an toàn thực tế: **`860px`** (`x = 60..920`, vùng giữa cân đối tối đa `960px` khi không đụng cột nút phải).

### 3. Quy trình từng bước
1. **Chia 3 tầng bố cục dọc chuẩn TikTok**:
   - *Tầng trên an toàn (`y = 170..460px`)*: Tiêu đề ngắn (Headline `Be Vietnam Pro`) hoặc badge chiến dịch, chừa thoáng phía trên đầu nhân vật.
   - *Tầng trung tâm chủ thể (`y = 460..1180px`)*: Đường tầm mắt nhân vật nằm ở `y ≈ 28–38%` (`540–730px`) hoặc trung tâm thẻ đồ họa 3D/sản phẩm. **TUYỆT ĐỐI không đặt chữ đè lên mặt nhân vật.**
   - *Tầng phụ đề an toàn (`y = 1180..1490px`, tức `y ≈ 61–77%`)*: Vùng `TikTokCaptions` tối đa 2 dòng cân đối (`Montserrat`), cách đáy ít nhất `430px` để không chạm ngưỡng cấm `bottom = 380px`.
2. **Xây dựng phân cấp thị giác 3 bậc (Visual Hierarchy)**: Mỗi khung hình chỉ có **1 tâm điểm chính** (Hero subject hoặc Headline lớn) → **1 yếu tố hỗ trợ** (phụ đề hoặc biểu tượng minh họa) → **nền gọn sạch** có độ tương phản cao.
3. **Đối chiếu `gridDetail3x3` từ video mẫu**: Nếu video mẫu dồn mật độ chi tiết ở ô giữa và để trống hai biên, giữ nguyên nguyên lý "thở không gian" đó khi sắp xếp thẻ 3D và chữ.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 100% tiêu đề, thẻ thông tin và phụ đề nằm trong khung `x ∈ [60, 920]`, `y ∈ [150, 1540]`; 0 khung hình chữ đè mặt; mỗi cảnh tối đa 1 tâm điểm chính không rối mắt.

### 5. Edge Cases & Guardrails
- **Chủ thể lệch sang bên phải khung hình**: Cảnh báo ngay vì cột nút tương tác TikTok chiếm `160px` mép phải (`x = 920..1080`) sẽ che mất tay hoặc đạo cụ; đặt tâm chủ thể lệch nhẹ sang trái (`x ≈ 46–48%`) hoặc chính giữa an toàn.

### 6. Ví dụ thực tế Việt Nam
- Trong video Sample Campaign 12s: badge chủ đề đặt tại `y = 190px`, thẻ 3D Sample Mascot & đồng xu nằm tâm khung `y = 520..1120px`, và phụ đề 2 dòng *"Chỉ vài giây mỗi ngày / nuôi Sample Campaign lớn dần"* khóa ở `y = 1260..1420px`, cách mép phải tối thiểu `160px` — vừa thoáng, vừa bảo vệ nguyên vẹn dấu chồng tiếng Việt.

---

## Sub-skill: `pacing-and-rhythm`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Thiết kế nhịp cắt, độ dài mỗi cảnh, nhịp chuyển cảnh (match-cut, J-cut/L-cut, speed ramp) và tần suất biến đổi thị giác để duy trì độ cuốn hút xuyên suốt mà vẫn cho người xem đủ thời gian đọc chữ tiếng Việt thoải mái.
- **Kích hoạt**: Khi lập `storyboard.json`, `timeline-plan.json`, đồng bộ với `retention-plan.json` của `viral-strategist`, và duyệt `rough-cut.mp4`.

### 2. Input / Output & Schema
- **Inputs**: `style.json` (`rhythm.pacingTier`, `shotLenMedianSec`, `visualEventsPerMin`), `retention-plan.json`, `script-timeline.json`, `audio-timeline.json`.
- **Outputs**: Thời lượng từng cảnh, loại & số frame chuyển cảnh, điểm `pattern_interrupt_sec` và hướng dẫn J-cut/L-cut trong `storyboard.json` & `timeline-plan.json`.
- **4 tầng nhịp dựng chuẩn (`analyze-reference.py` `pacingTier`)**:
  - `hyper-fast` (median `< 1.2s`): montage hành động, biến hình nhanh — hạn chế chữ dài.
  - `fast` (`1.2–2.5s`): hook năng động, review sinh viên, quảng cáo ngắn hiện đại.
  - `moderate` (`2.5–4.5s`): storytelling có thoại, giải thích dễ chịu, demo motion graphics 10–15s (như chuẩn `3.4s` của `sample-style`).
  - `cinematic-slow` (`>= 4.5s`): kể chuyện sâu lắng — bắt buộc có chuyển động vi mô (`subtle-drift`, ánh sáng thở, chữ chạy nhịp) để không bị tính là khung hình tĩnh chết.

### 3. Quy trình từng bước
1. **Khóa trần đoạn tĩnh `< 1.5s`**: Không để bất kỳ khoảng thời gian nào trên `1.5s` mà không có chuyển động camera nhẹ, biến đổi đồ họa, nhịp phụ đề mới hoặc chuyển cảnh (khớp chỉ số `nearStaticOver1_5s` trong `analyze-reference.py`).
2. **Đặt nhịp đổi trạng thái mỗi `2.0–3.5s`**: Đồng bộ trực tiếp với bản đồ `retention-plan.json` để phá vỡ nguy cơ bỏ qua bằng một biến cố thị giác hoặc âm thanh rõ ràng.
3. **Thiết kế chuyển cảnh có kỷ luật**:
   - Chọn **tối đa 1–2 kiểu chuyển cảnh chủ đạo** cho cả video (ví dụ `fade` 8–12 frames kết hợp `slide` 10–14 frames) — tuyệt đối không mỗi cảnh một kiểu hiệu ứng rối mắt.
   - Dùng **J-cut** (âm thanh cảnh sau vào trước hình 4–8 frame) hoặc **L-cut** (giọng nói kéo nhẹ qua điểm cắt 4–6 frame) khi có voiceover (`computeCutOverlapFrames`) để mạch kể chảy mượt.
4. **Kiểm tra thời gian đọc chữ tiếng Việt**: Mỗi câu tiêu đề ngắn `4–7 từ` cần tối thiểu `1.4–2.0s` hiển thị ổn định trước khi chuyển cảnh để người xem đọc trọn không bị mỏi mắt.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: `longestStaticSec <= 1.5s`; số kiểu transition `<= 2` và nhất quán; thời lượng mỗi cảnh khớp nhịp nói/đọc; điểm cắt khớp nhịp beat hoặc điểm nhấn lời thoại trong biên `±0.20s` khi có âm thanh.

### 5. Edge Cases & Guardrails
- **Video không có nhạc/thoại (silent demo)**: Bù nhịp bằng nhịp thị giác rõ ràng hơn (mỗi `1.2–1.8s` có 1 micro-event như bật badge, tăng số liệu tiến trình, đồng xu rơi hoặc đổi trạng thái thẻ 3D) để video không bị cảm giác chậm trễ.

### 6. Ví dụ thực tế Việt Nam
- Video Sample Campaign 12s chọn tầng `moderate-fast` (4 cảnh, trung bình `3.0s/cảnh`, 3 chuyển cảnh đồng nhất `fade 10f` → `slide 10f` → `fade 10f`), bên trong mỗi cảnh 3 giây có ít nhất 2 micro-event (0.6s đồng xu xuất hiện + 1.8s tiêu đề/chỉ số nhấn nảy theo `SPRING_PRESETS`) giúp 100% thời lượng đều sống động.

---

## Sub-skill: `visual-continuity`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Đảm bảo toàn bộ các cảnh trong video liên kết như một tác phẩm thống nhất — không giật màu, không nhảy độ sáng đột ngột, không lệch hướng nhìn/hướng chuyển động, và giữ đồng nhất hệ chữ + thương hiệu từ frame đầu đến frame cuối.
- **Kích hoạt**: Trước khi chốt `storyboard.json` ở Phase 2, khi kiểm tra ghép nối `selected-clips.json` ở Phase 4, và khi duyệt `rough-cut.mp4` ở Phase 5.

### 2. Input / Output & Schema
- **Inputs**: `storyboard.json`, `visual-style-guide.md`, `color-palette.json`, `typography.json`, `selected-clips.json`, contact sheet `rough-cut`.
- **Outputs**: Checklist và ghi chú liên kết thị giác trong `director-treatment.md` & trường `continuity_notes` trong `storyboard.json`.

### 3. Quy trình từng bước
1. **Liên kết màu sắc & độ phơi sáng (Color & Exposure Continuity)**:
   - Độ sáng trung bình (`brightnessMean`) giữa 2 cảnh kề nhau trong cùng bối cảnh không nên nhảy đột ngột quá `±32` đơn vị (khớp ngưỡng của `compare-preview.mjs`) trừ khi cố ý đổi không gian ngày/đêm.
   - Giữ đúng 1 bảng màu thống nhất xuyên suốt video (Sample Brand tím-trắng `#7754EA` vs Creator ấm tự nhiên).
2. **Liên kết hướng chuyển động & ánh mắt (Screen Direction & Eyeline Match)**:
   - Nếu Cảnh 1 kết thúc bằng chuyển động trượt từ phải sang trái (`slide`), chủ thể hoặc điểm nhấn ở Cảnh 2 nên đón tiếp theo cùng chiều năng lượng thay vì dội ngược gây khựng mắt.
   - Trong video có người thật (Creator), giữ cao độ mắt ổn định ở dải `y = 28–38%` giữa các cảnh A-roll.
3. **Liên kết đạo cụ & bối cảnh (Prop & Wardrobe Continuity)**:
   - Kiểm tra trang phục, góc bàn học, ánh sáng cửa sổ khớp nhau giữa các take được chọn trong `selected-clips.json`.
4. **Liên kết hệ chữ (Typography Continuity)**:
   - Mọi cảnh dùng đúng cặp `Be Vietnam Pro` (tiêu đề) + `Montserrat` (phụ đề/body), đồng nhất vị trí vùng phụ đề, kích cỡ chữ, khoảng đệm `paddingTop/Bottom >= 10px`, `overflow: "visible"`, không cảnh to cảnh bé bất thường.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 0 cú nhảy màu/độ sáng vô lý giữa các cảnh cùng bối cảnh; vị trí phụ đề nhất quán trục Y xuyên suốt video; 100% cảnh giữ đúng bộ font & bảng màu thương hiệu đã khóa.

### 5. Edge Cases & Guardrails
- **Ghép footage quay ở 2 khung giờ khác nhau (sáng/tối)**: Chèn 1 cảnh B-roll trung gian hoặc motion-graphic transition ngắn có chủ đích, đồng thời phối hợp `visual-director` cân chỉnh `color-grading` đồng nhất nhiệt màu trước khi dựng.

### 6. Ví dụ thực tế Việt Nam
- Khi duyệt `rough-cut.mp4` của dự án Sample Brand 12s, `film-director` phát hiện Cảnh 3 dùng nền hồng đậm `#4F36B5` còn Cảnh 1–2–4 dùng nền sáng `#FFF6FA` gây nháy sáng mạnh khi chuyển cảnh → yêu cầu `video-editor` chuyển Cảnh 3 sang thẻ nhấn `#7754EA` đặt trên nền sáng chuyển sắc dịu `#FCE4F1 → #FFF6FA` để giữ độ mượt thị giác đồng nhất cả 4 cảnh.
