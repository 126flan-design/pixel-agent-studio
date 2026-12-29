# Reference Module: Cinematic Storytelling & Creative Direction (`film-direction`)

Tài liệu chuyên sâu cho **Agent 02 (`film-director`)** bao phủ 2 sub-skill định hình ngôn ngữ điện ảnh và chất lượng sáng tạo: **`cinematic-storytelling`** và **`creative-direction`**.

---

## Sub-skill: `cinematic-storytelling`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Chuyển hóa kịch bản chữ (`script-v1.md`/`script-final.md`) thành trải nghiệm thị giác có mở – dẫn – cao trào – đọng trong 10–60 giây bằng ngôn ngữ điện ảnh dọc 9:16 (ẩn dụ hình ảnh, tương phản ánh sáng, chuyển động có chủ đích, diễn tiến cảm xúc) — loại bỏ hoàn toàn tư duy trình chiếu PowerPoint tĩnh.
- **Kích hoạt**: Ở **Phase 2 — CREATIVE DEVELOPMENT** (khi xây dựng `director-treatment.md` sau khi nhận concept và kịch bản v1) và khi thiết kế cấu trúc hình ảnh cho các chiến dịch thương hiệu hoặc vlog kể chuyện cá nhân.

### 2. Input / Output & Schema
- **Inputs**: `projects/<id>/brief/production-brief.md`, `projects/<id>/scripts/{creative-concepts.md,script-v1.md,script-final.md}`, `projects/<id>/analysis/{viral-strategy.md,style.json}`, `VIDEO_STYLE_GUIDE.md`, `studio/brands/<brand-id>.md`.
- **Output sở hữu độc quyền**: `projects/<project-id>/storyboard/director-treatment.md`.
- **Cấu trúc chuẩn `director-treatment.md`**:
  ```markdown
  # Director Treatment — <project_id>
  ## 1. Luận điểm thị giác (Visual Thesis)
  - Một câu tóm tắt hình ảnh trung tâm xuyên suốt video.
  ## 2. Đường cong cảm xúc theo từng cảnh (Scene Emotional Arc)
  | Cảnh | Thời gian | Cảm xúc đích | Ẩn dụ thị giác (Show, Don't Tell) | Ánh sáng & Bảng màu | Nhịp chuyển động |
  ## 3. Ngôn ngữ ánh sáng, màu sắc & không gian 3D/Depth
  - Chọn bảng màu theo đúng brand profile, độ tương phản, chiều sâu tiền cảnh–trung cảnh–hậu cảnh.
  ## 4. Chỉ đạo diễn xuất & Năng lượng nhân vật (Acting & Delivery Direction)
  - Giao tiếp mắt, cử chỉ tay, tốc độ biểu cảm, thái độ nói chuyện tự nhiên (Creator / giọng đọc người dùng).
  ## 5. Ranh giới chống lỗi thẩm mỹ (Anti-Patterns)
  - Không PowerPoint bullet tĩnh, không vẽ UI app giả, không hiệu ứng vô nghĩa.
  ```

### 3. Quy trình từng bước
1. **Đọc sâu cảm xúc gốc của kịch bản**: Xác định *nút thắt cảm xúc* của từng cảnh (đồng cảm → bất ngờ nhẹ → ấm áp/hài hước → hành động tự nhiên) thay vì minh họa cơ học từng từ.
2. **Thay thế văn bản bằng hình ảnh ("Show, Don't Tell")**:
   - Nếu lời thoại nói *"Mỗi ngày chỉ cần vài giây tích góp nhỏ"*, tuyệt đối không để danh sách gạch đầu dòng 3 dòng tĩnh. Thay bằng chuỗi thị giác có nhịp: cận cảnh đồng xu vàng rơi tạo ánh sáng ấm → thẻ chiều sâu 3D (`DepthCard3D`) bật nảy theo `SPRING_PRESETS` → chú Sample Mascot đầy dần qua ánh sáng studio mềm (`StudioLighting`).
3. **Thiết kế liên kết mạch kể (Visual Bridges)**:
   - Quy định rõ lý do thị giác nối giữa cảnh N và cảnh N+1 (match-cut theo hình khối đồng xu/vòng tròn, hướng trượt tay, hoặc âm thanh J-cut dẫn trước 4–8 frame).
4. **Chỉ đạo diễn xuất chuẩn bản sắc người dùng**:
   - Với **Creator**: hướng dẫn ánh mắt tự nhiên nhìn thẳng ống kính ở tầm ngang mắt, cử chỉ tay thoải mái khi nhấn ý, biểu cảm cười mỉm chân thật thay vì hô hào kiểu MC bán hàng, nhịp ngừng thở tự nhiên khớp giọng đọc do người dùng cung cấp (khi có VO).
5. **Khóa hệ màu & ánh sáng theo hồ sơ thương hiệu**:
   - Chiến dịch Sample Brand Sample Mascot: ánh sáng sạch, ấm sáng (`high-key`), tím-trắng `#7754EA` / `#4F36B5` + nền trắng `#FFFFFF` / hồng phấn `#FFF6FA` + điểm nhấn vàng xu `#F5B82E`.
   - Kênh mặc định Creator: ánh sáng tự nhiên ấm áp phòng sinh viên/quán cà phê, bảng màu `#E6D9F7` (Oat Flurry) + `#8664ED` (Peppermint Rose) + `#329D87` (Mistletoe Magic) + `#E78844` (Winter Spice).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Mọi cảnh trong `director-treatment.md` đều có cảm xúc đích, ẩn dụ thị giác rõ ràng và lý do chuyển cảnh; 0 cảnh kiểu slide PowerPoint tĩnh; 0 yêu cầu vẽ giao diện app giả; màu sắc/ánh sáng khớp 100% hồ sơ thương hiệu của dự án.

### 5. Edge Cases & Guardrails
- **Video chỉ có motion graphics (0 footage người thật)**: Tạo chiều sâu bằng ánh sáng studio nhiều lớp, parallax nền–trung cảnh–tiền cảnh, thẻ 3D nghiêng nhẹ, hạt sáng/đổ bóng mềm và kinetic typography ăn khớp nhịp, giữ cho mắt luôn có điểm tựa sống động.
- **Thời lượng rất ngắn (10–15 giây)**: Tối đa 1 luận điểm thị giác xuyên suốt và 3–4 cảnh gọn gàng; không nhồi nhét quá nhiều thông điệp làm gãy mạch cảm xúc.

### 6. Ví dụ thực tế Việt Nam
- **So sánh 2 bản `director-treatment.md` thực tế**:
  - *Dự án Sample Campaign 12s*: Mở đầu bằng cú đẩy nhẹ vào đồng xu vàng ánh sáng studio trên nền hồng phấn `#FFF6FA` (cảm xúc tò mò ấm áp) → chuyển match-cut sang hành động nuôi heo lớn dần qua thanh tiến trình trực quan mượt mà → kết bằng thẻ thông điệp sắc nét `#7754EA` – `#FFFFFF` nhẹ nhàng, tích cực.
  - *Dự án Vlog Sinh Viên Creator 35s*: Ánh sáng cửa sổ buổi sáng ấm tông `#E6D9F7`, góc máy ngang tầm mắt tại bàn học, mở đầu bằng cử chỉ rút hóa đơn cuối tháng (hài hước tự trào) → chuyển sang cận cảnh sổ tay/bảng chia ngân sách gọn gàng tông `#329D87` & `#E78844` → kết gần gũi như đang tâm sự với bạn cùng phòng.

---

## Sub-skill: `creative-direction`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Đóng vai trò "người gác cổng tính khả thi & thẩm mỹ" của đạo diễn tại hai điểm chốt quan trọng: (1) **Phase 2** phản biện kịch bản trước khi đổ công sức sản xuất, và (2) **Phase 5** thẩm định bản dựng thô (`rough-cut.mp4`) trước khi chuyển sang Phase 6 hậu kỳ chi tiết.
- **Kích hoạt**: Cuối Phase 2 (khi nhận `script-v1.md` + `viral-strategy.md`) và tại Phase 5 (khi nhận `projects/<id>/previews/rough-cut.mp4` từ `video-editor`).

### 2. Input / Output & Schema
- **Inputs**:
  - Phase 2: `script-v1.md`, `viral-strategy.md`, `asset-manifest.json` / `missing-shots.md`, `style.json`.
  - Phase 5: `projects/<id>/previews/rough-cut.mp4`, `projects/<id>/timeline/timeline.json`, `storyboard.json`, `script-final.md`, frame trích xuất từ rough cut.
- **Outputs**:
  - Ghi chú phản biện tính khả thi & quyết định đạo diễn tích hợp vào `projects/<id>/storyboard/director-treatment.md` (mục `Feasibility Critique` & `Rough-Cut Sign-Off Log`).
  - Yêu cầu điều chỉnh có cấu trúc (theo timestamp & lý do storytelling) gửi về `executive-producer` để điều phối `creative-writer` hoặc `video-editor`.

### 3. Quy trình từng bước
1. **Phản biện tính khả thi ở Phase 2 (Pre-Production Feasibility Gate)**:
   - Kiểm tra từng cảnh trong `script-v1.md`: Có cần tài nguyên thật chưa có không? Có cảnh nào vô tình yêu cầu vẽ UI app Sample Brand giả không? Thời lượng đọc thoại có khớp nhịp hình ảnh không?
   - Nếu phát hiện cảnh bất khả thi với tài nguyên hiện tại: đề xuất ngay 1 trong 2 phương án cụ thể — (a) đưa vào `filming-guide.md` để người dùng quay thật, hoặc (b) viết lại thành ẩn dụ đồ họa chuyển động hợp lệ (nhưng không giảm sức hút hook).
2. **Duyệt bản dựng thô ở Phase 5 (Rough-Cut Director Review)**:
   - Kiểm tra thực tế bằng mắt qua frame trích xuất / `compare-preview.mjs` (không duyệt mù chỉ bằng đọc `timeline.json`).
   - Chấm nhanh 5 trục đạo diễn cho `rough-cut.mp4`:
     1. *Độ rõ của câu chuyện (Story Clarity)*: Tắt tiếng xem hình có vẫn hiểu 70% ý định từng cảnh không?
     2. *Sức nặng 3 giây đầu (Visual Hook Impact)*: Khung hình đầu tiên (0–1.5s) có đủ hấp dẫn và đúng điểm nhấn không?
     3. *Nhịp cảm xúc & Điểm cắt (Emotional Beat Timing)*: Cảnh có bị cắt quá vội khiến chưa kịp đọc chữ, hay kéo lê quá lâu (>1.5s tĩnh)?
     4. *Đồng bộ hình – chữ – âm thanh*: Chữ bật ra đúng nhịp nhấn, không che mặt/chủ thể?
     5. *Độ nhất quán với `director-treatment.md` & `style.json`*.
3. **Phát hành quyết định Phase 5 rõ ràng**:
   - `APPROVED_FOR_POST_PRODUCTION` (chuyển sang Phase 6 hoàn thiện màu, SFX, motion polish), HOẶC
   - `ROUGH_CUT_CHANGES_NEEDED` kèm danh sách điều chỉnh gắn đúng timestamp (`00:03.400 – 00:05.100`), lý do đạo diễn và hướng sửa cụ thể gửi `executive-producer`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Mọi điểm phản biện ở Phase 2 và Phase 5 đều nêu rõ cảnh/timestamp cụ thể, lý do thẩm mỹ hoặc tính khả thi có bằng chứng, và kèm phương án giải quyết hành động được ngay; tuyệt đối không thay thế vai trò chấm điểm độc lập của `quality-controller`.

### 5. Edge Cases & Guardrails
- **Xung đột giữa ý đồ đạo diễn và cảnh báo QA**: Nếu `quality-controller` phát hiện lỗi safe zone hoặc sai thông tin thương hiệu ở cảnh đạo diễn rất thích, `film-director` lập tức điều chỉnh bố cục để tuân thủ QA thay vì bảo vệ ý thích chủ quan.
- **Không tự sửa code hay kịch bản**: Ghi rõ yêu cầu gửi `executive-producer` định tuyến về `creative-writer` (nếu cần đổi lời) hoặc `video-editor` (nếu cần đổi nhịp dựng).

### 6. Ví dụ thực tế Việt Nam
- Ở Phase 5 của bản dựng thô `sample-brand-12s/previews/rough-cut.mp4`, `film-director` mở contact sheet và nhận thấy Cảnh 2 (`00:03.000–00:06.200`) chỉ hiển thị 1 thẻ tĩnh kéo dài 2.1 giây không có chuyển động bổ trợ → gửi phản hồi có timestamp yêu cầu `video-editor` thêm nhịp nhấn tăng thanh tiến trình và pop-in đồng xu tại `00:04.400` để phá vỡ đoạn tĩnh trước khi sang Phase 6.
