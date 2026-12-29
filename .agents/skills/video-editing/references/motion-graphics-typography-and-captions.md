# Reference Module: Motion Graphics, Kinetic Typography & Dynamic Captions (`video-editing`)

Tài liệu chuyên sâu cho **Agent 07 (`video-editor`)** bao phủ 3 sub-skill về đồ họa chuyển động và hiển thị tiếng Việt chuẩn TikTok: **`motion-graphics`**, **`kinetic-typography`**, và **`dynamic-captions`**.

---

## Sub-skill: `motion-graphics`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xây dựng các lớp đồ họa chuyển động có chiều sâu không gian (lighting, thẻ nổi 3D, biểu tượng SVG sắc nét, thanh tiến độ/huy hiệu động) tuân thủ chặt hồ sơ thương hiệu dự án — **chuyên nghiệp, sạch sẽ và tuyệt đối không vẽ giao diện ứng dụng giả (fake app UI)**.
- **Kích hoạt**: Ở Phase 4–6 cho video motion graphics (`MOTION_GRAPHICS_ONLY`) hoặc lớp đồ họa bổ trợ trên nền footage thật.

### 2. Input / Output & Schema
- **Inputs**: `analysis/color-palette.json`, `analysis/visual-style-guide.md`, `studio/brands/<brand-id>.json`, các component tái sử dụng sẵn có (`remotion/components/StudioLighting.tsx`, `remotion/components/DepthCard3D.tsx`, `remotion/components/PixelMascot.tsx`, `remotion/templates/brandPresets.ts`).
- **Outputs**: Các scene và component đồ họa TSX tái sử dụng trong `src/`.

### 3. Quy trình từng bước
1. **Tổ chức khung hình theo 4 lớp chiều sâu (4-Layer Depth Stack)**:
   - **Lớp 0 (Nền & Ánh sáng)**: Gradient sạch theo `color-palette.json` + `<StudioLighting>` (điều chỉnh đúng tông màu của thương hiệu — tuyệt đối không để ánh hồng Sample Brand rò sang kênh Creator!).
   - **Lớp 1 (Họa tiết môi trường tinh tế)**: Vòng sáng mờ, lưới chấm mảnh hoặc hạt ánh sáng chuyển động chậm (`opacity: 0.12–0.28`, dùng `random(seed)` tất định) để khung hình có sức sống mà không tranh chấp chữ.
   - **Lớp 2 (Chủ thể trung tâm)**: Nhân vật SVG vector (`PixelMascot`), thẻ nổi `<DepthCard3D>`, biểu tượng minh họa hành động, thanh tiến độ hoặc huy hiệu thành tích (chỉ dùng số liệu thật đã kiểm chứng từ brief — không bịa con số quyên góp/ưu đãi!).
   - **Lớp 3 (Tiền cảnh chữ & Phụ đề)**: Tiêu đề kinetic và `WordSyncedCaptions` nằm trọn trong `TIKTOK_SAFE_ZONE`.
2. **Kỷ luật thương hiệu & chống giả mạo UI**:
   - Đọc màu trực tiếp từ `CREATOR_BRAND_PALETTE` (Creator: `#8664ED/#329D87/#E78844/#E6D9F7`) hoặc `SAMPLE_BRAND_PALETTE` (Sample Brand: `#7754EA/#4F36B5/#FCE4F1/#FFFFFF/#F5B82E`) thông qua `brandPresets.ts`.
   - Không vẽ nút bấm/màn hình app giả lập của Sample Brand hay bất kỳ ứng dụng nào.
3. **Tối ưu hiệu năng vẽ vector trên CPU**:
   - Ưu tiên SVG gọn sạch, tránh bộ lọc `feGaussianBlur` bán kính lớn trên nhiều lớp xếp chồng mỗi frame để giữ tốc độ render CPU ổn định.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Màu sắc đồ họa khớp 100% `color-palette.json` của thương hiệu dự án.
- [ ] Mọi phần tử đồ họa quan trọng nằm trọn trong `x ∈ [60, 920]`, `y ∈ [150, 1540]`.
- [ ] 0 giao diện app giả lập, 0 số liệu/ưu đãi tự bịa trong thẻ đồ họa.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Rò rỉ màu nền Sample Brand khi dùng `StyleDrivenVideo.tsx`**: Như đã xác minh tại `remotion/templates/StyleDrivenVideo.tsx:62,97`, bản nền ban đầu đặt sẵn màu thương hiệu mẫu cho nền và ánh sáng; khi dựng cho kênh Creator hoặc thương hiệu khác, bắt buộc truyền `brandId` / `palette` từ `brandPresets.ts` để ghi đè hoàn toàn sang đúng bảng màu dự án.

### 6. Ví dụ thực tế TikTok Việt Nam
- Trong cảnh 3 của `StudioShowcaseDemo`: sử dụng nền sáng `#FFF6FA` + `StudioLighting` ấm nhẹ, trung tâm là `<DepthCard3D>` hiển thị nhân vật `PixelMascot` vui vẻ cùng thanh tiến độ trực quan (không bịa con số tiền cụ thể) và 3 huy hiệu hành động ngắn gọn (*"Mỗi ngày 1 chạm"*, *"Tích nhỏ góp lớn"*, *"Lan tỏa yêu thương"*).

---

## Sub-skill: `kinetic-typography`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Biến văn bản tiếng Việt (`on-screen-text.json`) thành điểm nhấn thị giác sống động bằng `getKineticReveal`, `Be Vietnam Pro` + `Montserrat` (`@remotion/google-fonts`), bảo vệ tuyệt đối **không cắt mất dấu thanh/dấu mũ tiếng Việt** và giữ thứ bậc đọc rõ ràng trên màn hình điện thoại.
- **Kích hoạt**: Ở Phase 4–6 cho mọi tiêu đề Hook, từ khóa nhấn, nhãn phân cảnh và thẻ CTA.

### 2. Input / Output & Schema
- **Inputs**: `scripts/on-screen-text.json`, `analysis/typography.json`, `remotion/templates/videoConfig.ts` (`FONTS`, `VIETNAMESE_TYPOGRAPHY`, `TIKTOK_SAFE_ZONE`), `src/animations/springs.ts` (`getKineticReveal`).
- **Outputs**: Các khối tiêu đề/CTA kinetic TSX trong từng phân cảnh.

### 3. Quy trình từng bước
1. **Nạp đúng bộ font tiếng Việt (`@remotion/google-fonts`)**:
   - Nhập `FONTS` từ `remotion/templates/videoConfig.ts` (`Be Vietnam Pro` weights `600/700/800/900` và `Montserrat` weights `500/600/700/800`, subsets `["vietnamese", "latin"]`).
   - Đặt chuỗi fallback an toàn cho Linux offline: `"${FONTS.heading}, 'DejaVu Sans', 'Liberation Sans', sans-serif"`.
2. **Quy tắc thép chống cắt dấu tiếng Việt (Zero Clipped Diacritics)**:
   - Tiêu đề: `lineHeight: 1.4` (`VIETNAMESE_TYPOGRAPHY.titleLineHeight`); nhãn/phụ: `lineHeight: 1.38`.
   - **BẮT BUỘC `overflow: "visible"`** và `paddingTop: 10`, `paddingBottom: 10` trên mọi phần tử chứa chữ.
   - Khi làm hiệu ứng trượt lên theo từng dòng (`getKineticReveal`), tuyệt đối không đặt `overflow: "hidden"` sát chiều cao chữ (`height: fontSize`); luôn chừa `paddingTop >= 14px` hoặc dùng kết hợp `opacity` + `translateY(24 -> 0)` với `overflow: "visible"` để đỉnh chữ `Ắ`, `Ệ`, `Ổ`, `Ử` luôn tròn vẹn.
3. **Thứ bậc thị giác & điểm nhấn từ khóa**:
   - Mỗi cảnh tối đa 1 cụm tiêu đề chính (`56–78px`, `fontWeight: 800`, tối đa 2–3 dòng ngắn) + 1 dòng phụ gọn (`34–42px`).
   - Nhấn 1–2 từ khóa đắt nhất bằng màu thương hiệu (`#7754EA` hoặc `#E78844`) hoặc pill nền nổi có độ tương phản `>= 4.5:1`.
   - Căn lề an toàn: mọi khối chữ đặt trong khung `paddingLeft: 60`, `paddingRight: 160` (hoặc `maxWidth: 860` khi căn giữa ở vùng cao không vướng cụm nút phải TikTok).

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] 100% khối chữ tiếng Việt có `lineHeight >= 1.35` (tiêu đề `>= 1.40`), `overflow: "visible"`, `paddingTop/Bottom >= 10px`.
- [ ] Không dùng `textTransform: "uppercase"` trên tiêu đề dài có nhiều dấu đôi tiếng Việt.
- [ ] Cỡ chữ nhỏ nhất trên khung `1080×1920` đạt `>= 28px`, độ tương phản `>= 4.5:1`.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Tràn lề phải vào cụm nút TikTok**: Nếu dòng tiêu đề dài vượt `860px`, rút ngắn cỡ chữ xuống `54–62px` hoặc chủ động ngắt dòng cân đối bằng `\n` theo cụm nghĩa (không để 1 từ lẻ rớt xuống dòng cuối — orphan word).

### 6. Ví dụ thực tế TikTok Việt Nam
- Tiêu đề Hook *"Một chạm nhỏ mỗi ngày — tiếp sức lớn!"*: dòng 1 *"Một chạm nhỏ mỗi ngày"* (`#2A1522`, `68px`, `Be Vietnam Pro 800`, `lineHeight: 1.42`, `overflow: "visible"`), dòng 2 *"tiếp sức lớn!"* nổi bật bằng màu `#7754EA` bật lên trễ `6 frames` với `getKineticReveal(frame, 6, fps)` — không cắt bất kỳ dấu nào ở chữ `ộ`, `ỏ`, `ỗ`, `ế`, `ứ`, `ớ`.

---

## Sub-skill: `dynamic-captions`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Hiển thị phụ đề động đồng bộ từng từ (word-by-word highlight) bằng `src/captions/WordSyncedCaptions.tsx` (hoặc `TikTokCaptions.tsx`) đọc trực tiếp từ `captions.json`, đảm bảo **tối đa 2 dòng cân đối**, không rung giật layout khi đổi từ sáng, dễ đọc trên mọi nền và nằm an toàn phía trên vùng UI dưới của TikTok.
- **Kích hoạt**: Ở Phase 4–6 khi dự án có `timeline/captions.json` (từ `sound-designer`) hoặc cần hiển thị lời thoại động theo frame.

### 2. Input / Output & Schema
- **Inputs**: `projects/<project-id>/timeline/captions.json` (`WordSyncedCue[]`), `src/captions/WordSyncedCaptions.tsx`, `remotion/templates/videoConfig.ts` (`TIKTOK_SAFE_ZONE`, `VIETNAMESE_TYPOGRAPHY`).
- **Outputs**: Lớp `<WordSyncedCaptions>` tích hợp trong composition TSX.

### 3. Quy trình từng bước
1. **Kết nối đúng chuẩn dữ liệu `WordSyncedCue[]`**:
   - Mỗi cue trong `captions.json` chứa `startFrame`, `endFrame`, `lines` (`<= 2` dòng), và `tokens: [{ text, startFrame, endFrame }]`.
   - `WordSyncedCaptions.tsx` tự động lọc cue đang hoạt động tại `frame`, tô sáng từ hiện tại (`frame >= tok.startFrame && frame <= tok.endFrame + 2`) mà không làm thay đổi kích thước hộp chữ (tránh giật nhảy chiều ngang giữa các dòng!).
2. **Khóa vị trí vùng an toàn phụ đề (`bottom >= 408px`)**:
   - Đặt hộp phụ đề cố định tại `bottom: TIKTOK_SAFE_ZONE.bottom + 28` (`408px` từ đáy khung `1920px`, tức mép dưới tại `y <= 1512px`), `left: 60`, `right: 160` (`maxWidth: 860px`) để không bao giờ bị thanh mô tả dưới hay cụm nút phải TikTok che mất.
3. **Độ tương phản cao trên nền động**:
   - Bọc phụ đề bằng nền pill bán trong suốt bo tròn (ví dụ `rgba(30, 27, 24, 0.80)` chữ `#FFFDF9` với từ sáng `#8664ED` cho kênh Creator; hoặc `rgba(42, 21, 34, 0.84)` chữ `#FFFFFF` với từ sáng `#FFE27A` / `#EB4CA2` cho chiến dịch thương hiệu) kèm `overflow: "visible"`, `padding: "12px 24px"`, `lineHeight: 1.35`.
4. **Cấm làm phình layout khi tô sáng từ (Zero Layout Shift)**:
   - Không đổi `fontWeight` từ `500` sang `900` hoặc phóng `fontSize` khi từ đang đọc (gây đẩy chữ bên cạnh nhảy qua lại). Chỉ đổi `color`, nền nhấn nhẹ hoặc `transform: scale(1.06)` trên `display: "inline-block"` để hàng chữ đứng vững tuyệt đối.

### 4. Tiêu chuẩn định lượng & Checklist
- [ ] Phụ đề hiển thị tối đa **2 dòng**, không bao giờ tràn xuống dưới `y = 1540px` (`bottom < 380px`) hay tràn sang phải `x > 920px`.
- [ ] Dấu tiếng Việt trên cả 2 dòng hiển thị nguyên vẹn (`overflow: "visible"`, `lineHeight >= 1.35`).
- [ ] Từ đang nói sáng khớp chính xác với giọng đọc (`±1–2 frames`) và không gây rung lắc dòng chữ.

### 5. Xử lý lỗi & Rào chắn an toàn
- **Dự án không có voiceover (`captions.json` rỗng)**: Không hiển thị khung pill rỗng trên màn hình — `WordSyncedCaptions` trả `null` sạch sẽ khi `cues.length === 0`.
- **Phụ đề trùng vị trí với thẻ CTA ở cảnh cuối**: Ở cảnh cuối không có lời thoại (hoặc đã dứt thoại), đảm bảo cue cuối kết thúc trước khi thẻ CTA ở vùng thấp hiện ra, hoặc đặt thẻ CTA nằm ở tầng giữa (`y: 650–1150px`) để không bao giờ đè lên phụ đề.

### 6. Ví dụ thực tế TikTok Việt Nam
- Khi hiển thị cue `["Mở Sample Brand nuôi Sample Mascot", "lan tỏa yêu thương nhé!"]`: hộp pill nền `rgba(42, 21, 34, 0.85)` neo tại `bottom: 408px`, chữ `44px` `Be Vietnam Pro 700`, `lineHeight: 1.38`, `overflow: "visible"`, mỗi từ sáng màu vàng nắng `#FFE27A` đúng từng nhịp âm tiết mà 2 dòng chữ đứng yên phăng phắc, dễ đọc ngay cả trên nền sáng.
