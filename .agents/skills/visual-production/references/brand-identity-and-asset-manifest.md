# Reference Module: Brand Visual Identity & Asset Management (`visual-production`)

Tài liệu chuyên sâu cho **Agent 05 (`visual-director`)** bao phủ 2 sub-skill về quản trị nhận diện thương hiệu và kho tài nguyên chuẩn hóa: **`brand-visual-identity`** và **`asset-management`**.

---

## Sub-skill: `brand-visual-identity`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Bảo đảm toàn bộ hình ảnh, bảng màu, logo, biểu tượng và cảm xúc thị giác tuân thủ chặt chẽ hồ sơ thương hiệu của dự án hiện tại, đồng thời **cô lập hoàn toàn** giữa kênh mặc định **Creator** và từng chiến dịch thương hiệu (như **Sample Campaign**).
- **Kích hoạt**: Bắt buộc chạy ở mọi dự án trước khi chốt `color-palette.json`, `typography.json`, `visual-style-guide.md` và mỗi khi kiểm duyệt tài nguyên trong `input/brand-assets/`.

### 2. Input / Output & Schema
- **Inputs**:
  - `studio/brands/creator-default.{json,md}` (kênh cá nhân mặc định).
  - `studio/brands/sample-brand.{json,md}` (chiến dịch Sample Campaign).
  - `studio/brands/brand-template.json` (khi có thương hiệu đối tác mới).
  - `projects/<project-id>/brief/production-brief.md` và `input/brand-assets/`.
- **Outputs**: Mục chuẩn nhận diện thương hiệu trong `visual-style-guide.md`, khóa bảng màu trong `color-palette.json`, và gắn nhãn `brand_compliance_notes` trong `asset-manifest.json`.

### 3. Quy trình từng bước
1. **Xác định đúng hồ sơ thương hiệu (Brand Isolation Matrix)**:
   | Thuộc tính | Kênh Mặc Định — `creator-default` | Chiến Dịch — `sample-brand` |
   |---|---|---|
   | **Màu chủ đạo** | `#8664ED` (Peppermint Rose), `#329D87` (Mistletoe Magic), `#E78844` (Winter Spice), `#E6D9F7` (Oat Flurry) | `#7754EA` (Primary Brand Pink), `#4F36B5` (Deep Pink), `#FFFFFF` (White), `#FCE4F1` (Soft Pink), `#F5B82E` (Gold) |
   | **Typography** | `Be Vietnam Pro` + `Montserrat` (VN subset) | `Be Vietnam Pro` + `Montserrat` (VN subset) |
   | **Ngôn ngữ hình ảnh** | Ấm áp, tinh tế, trẻ trung, gần gũi sinh viên | Tươi sáng, tích cực, ấm áp, nhân văn, gọn sạch |
   | **Ràng buộc đặc biệt** | Không tự đưa màu thương hiệu mẫu vào vlog cá nhân | Không nhắc đối thủ, không nêu chủ đề ngoài brief khi không liên quan, không sửa logo, không vẽ UI app giả |
2. **Kiểm tra tài nguyên thương hiệu gốc (`input/brand-assets/`)**:
   - Mở xem trực tiếp file logo/icon bằng `view_file` để kiểm tra nền trong suốt (`PNG`/`SVG`), tỷ lệ khung hình, khoảng trắng bảo vệ (clear space) và độ sắc nét.
   - **Quy tắc bảo vệ logo**: Không kéo méo tỷ lệ, không tự đổi màu logo chính thức, không đặt logo trên nền nhiễu làm chìm nhận diện, không chồng chữ lên logo.
3. **Cấm vẽ giao diện ứng dụng giả (No Fake App UI)**:
   - Khi kịch bản mô tả thao tác trên ứng dụng Sample Brand hoặc ứng dụng bất kỳ, tuyệt đối không thiết kế mock-up màn hình app tự bịa (dễ sai nút bấm, sai chính sách thương hiệu). Thay bằng màn hình quay thật do người dùng cung cấp hoặc thẻ minh họa/biểu tượng khái niệm sạch (`PixelMascot`, đồng xu, thanh tiến độ minh họa).
4. **Ngăn rò rỉ phản hồi thương hiệu sang bộ nhớ toàn cục (§XIV)**:
   - Mọi ghi chú chỉnh màu/hình ảnh riêng của chiến dịch thương hiệu chỉ ghi vào hồ sơ `sample-brand`, không sửa sở thích mặc định của kênh Creator.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] `brand_id` đồng nhất giữa `production-brief.md`, `color-palette.json`, và `visual-style-guide.md`.
- [ ] 0 mã màu của thương hiệu khác bị trộn lẫn ngoài ý muốn.
- [ ] Logo thương hiệu (nếu dùng) giữ đúng tỷ lệ gốc, có clear space tối thiểu `>= 16px`, nằm trong vùng an toàn TikTok.
- [ ] 0 giao diện app giả lập và 0 biểu trưng đối thủ xuất hiện trong khung hình.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Thiếu logo chính thức trong `input/brand-assets/`**: Không tự tải logo từ nguồn Internet không rõ bản quyền và không tự vẽ lại logo phức tạp sai chuẩn. Báo rõ trong `missing-shots.md` (`MISSING_MANDATORY_ASSET` nếu brief bắt buộc logo) hoặc dùng nhận diện chữ/màu thương hiệu sạch theo thỏa thuận trong brief.
- **Brief nhắc nhiều thương hiệu / tài trợ**: Xác nhận rõ thương hiệu chính và ranh giới hiển thị trước khi chốt bảng màu.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi chuyển từ dự án demo `sample-brand-studio-12s` sang một vlog chia sẻ cuộc sống sinh viên của kênh Creator, `brand-visual-identity` tự động nạp lại `studio/brands/creator-default.json` (`#8664ED / #329D87 / #E78844 / #E6D9F7`), đảm bảo không một thẻ chữ hay ánh sáng nền nào còn sót sắc tím-trắng `#7754EA` của chiến dịch thương hiệu cũ.

---

## Sub-skill: `asset-management`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Quản trị toàn diện vòng đời tài nguyên hình ảnh theo chuẩn schema 10 trường (`asset-manifest.json`), kiểm soát nguồn gốc bản quyền (`usage_rights`), duy trì tách biệt tuyệt đối giữa `input/` (chỉ đọc) và `analysis/`/`previews/`/`final/` (đầu ra), và chống mất mát tài nguyên gốc bằng kiểm chứng SHA256.
- **Kích hoạt**: Xuyên suốt Phase 1–8 mỗi khi thêm, kiểm kê, phân loại hoặc bàn giao tài nguyên hình ảnh cho `video-editor` và `quality-controller`.

### 2. Input / Output & Schema
- **Inputs**: Toàn bộ thư mục `projects/<project-id>/input/{raw-videos,images,brand-assets}/`, `public/` (chỉ đọc), `studio/schemas/asset-manifest.schema.json`.
- **Output sở hữu độc quyền**: `projects/<project-id>/analysis/asset-manifest.json`.
- **Đầy đủ 10 trường bắt buộc theo `ORIGINAL_REQUEST.md §VII` & `PROJECT.md §1`**:
  1. `asset_id` (chuỗi định danh duy nhất, ví dụ `VID-001`, `IMG-001`, `BRD-001`).
  2. `filename` (tên file gốc chính xác).
  3. `path` (đường dẫn tương đối từ gốc dự án `.`).
  4. `duration_sec` (số thực `>= 0`; với ảnh tĩnh ghi `0`).
  5. `resolution` (chuỗi `<width>x<height>`, ví dụ `"1080x1920"`).
  6. `fps` (số thực `>= 0`; với ảnh tĩnh ghi `0`).
  7. `content_summary` (mô tả trung thực nội dung hình ảnh đã kiểm tra).
  8. `quality_rating` (enum `"A" | "B" | "C" | "REJECT"`).
  9. `usable_range` (object `{ "start_sec": number, "end_sec": number }` hoặc `null` nếu ảnh tĩnh/bị loại).
  10. `usage_rights` (phân loại quyền sử dụng rõ ràng — xem bảng dưới).

### 3. Quy trình từng bước
1. **Phân loại nguồn gốc bản quyền (`usage_rights` Taxonomy)**:
   - `user_owned`: Video/ảnh do chính người dùng quay hoặc cung cấp trong `input/`.
   - `brand_provided`: Tài nguyên do thương hiệu (Sample Brand/đối tác) cấp phép cho chiến dịch.
   - `licensed`: Tài nguyên stock có giấy phép hợp lệ đã ghi nhận nguồn.
   - `in_repo_original`: Component SVG/đồ họa gốc tự xây dựng trong `src/` của dự án (như `PixelMascot.tsx`, `StudioLighting.tsx`).
   - `unknown_restricted`: Chưa rõ bản quyền (ví dụ clip trong `input/references/` hoặc file không rõ nguồn) — **CẤM đưa vào `selected-clips.json`** và gắn cờ cảnh báo cho `quality-controller`.
2. **Bảo đảm tính bất biến của thư mục đầu vào (Input Immutability)**:
   - Tính và lưu `sha256` của từng file gốc vào bộ nhớ cache (`cache-manager.mjs hash --file <path>`).
   - Mọi sản phẩm phái sinh (thumbnail kiểm duyệt, bảng màu, clip chọn) chỉ lưu trong `projects/<id>/analysis/`. Tuyệt đối không ghi, đổi tên, nén đè hay xóa file trong `input/**` hoặc `public/**`.
3. **Đồng bộ đường dẫn cho Remotion (`staticFile` vs Project Input)**:
   - Lưu ý quan trọng: `staticFile()` của Remotion đọc từ `public/`. Nếu `video-editor` cần đưa một asset từ `projects/<id>/input/` vào Remotion, `asset-management` ghi rõ đường dẫn nguồn và quy tắc chỉ copy sang thư mục làm việc dự án khi được phép, không di chuyển hay xóa bản gốc trong `input/`.
4. **Kiểm định tự động schema**:
   - Chạy `node studio/tools/validate-studio.mjs --project <project-id> --check-baselines --json` để xác nhận `asset-manifest.json` khớp 100% `studio/schemas/asset-manifest.schema.json` và không chạm các baseline bảo vệ (`out/previews/demo.mp4`, `styles/sample-style/`, `skills/`).

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 100% tài nguyên trong `asset-manifest.json` có đủ 10 trường bắt buộc, không trường nào bị bỏ trống tùy tiện.
- [ ] 0 tài nguyên gắn `unknown_restricted` được đề xuất sử dụng trong `selected-clips.json`.
- [ ] Mọi đường dẫn trong `asset-manifest.json` đều tồn tại thực tế trên đĩa.
- [ ] Toàn bộ file trong `projects/<id>/input/**` giữ nguyên SHA256 ban đầu.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Trùng tên file giữa nhiều đợt bổ sung**: Đánh mã `asset_id` tăng dần bất biến (`VID-001`, `VID-002`, ...) gắn kèm `sha256` để tránh ghi nhầm tham chiếu giữa các vòng chỉnh sửa.
- **Lộ thông tin cá nhân (PII) trong footage/ảnh**: Nếu ảnh chụp màn hình hoặc video thô lộ số điện thoại, số tài khoản, CCCD hoặc địa chỉ nhạy cảm, lập tức gắn cờ cảnh báo `PII_RISK` trong `asset-manifest.json` và báo `executive-producer` + `quality-controller` để che mờ hoặc loại bỏ trước khi dựng (`PII_LEAK` là lỗi nghiêm trọng chặn xuất bản).

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong một dự án chiến dịch có 4 video thô (`VID-001..004`, `user_owned`), 1 logo Sample Brand (`BRD-001`, `brand_provided`), và 1 video tham khảo TikTok tải về để học nhịp dựng (`REF-001`, `unknown_restricted`), `asset-management` tách `REF-001` riêng với cờ `for_analysis_only: true`, không bao giờ xuất hiện trong `selected-clips.json`, giúp `quality-controller` xác nhận 0 lỗi `UNAUTHORIZED_ASSET` ở Phase 7.
