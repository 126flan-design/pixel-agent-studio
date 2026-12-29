# Reference Module: Creative Ideation & 7 Short-Form Storytelling Frameworks (`creative-writing`)

Tài liệu chuyên sâu cho **Agent 04 (`creative-writer`)** bao phủ 2 sub-skill khởi nguồn nội dung: **`creative-ideation`** và **`short-form-storytelling`**.

---

## Sub-skill: `creative-ideation`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Biến ≥ 5 hướng nội dung chiến lược từ `viral-strategist` cùng yêu cầu thương hiệu thành **3–5 concept sáng tạo hoàn chỉnh, có câu chuyện, có hình ảnh khả thi và có cá tính rõ nét** trong `creative-concepts.md`.
- **Kích hoạt**: Ở **Phase 1–2** (`/studio-idea`, `/studio-script`, `/studio-auto`) ngay khi có `production-brief.md` và `viral-strategy.md`.

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `viral-strategy.md`, `hook-candidates.json`, `audience-insight.md`, `studio/brands/<brand-id>.json`, `studio/memory/creative-preferences.md`.
- **Output sở hữu độc quyền**: `projects/<project-id>/scripts/creative-concepts.md`.
- **Cấu trúc chuẩn mỗi Concept trong `creative-concepts.md`**:
  ```markdown
  ## Concept <01..05>: <Tên concept ngắn gọn>
  - **Cấu trúc storytelling chọn lọc**: <1 trong 7 cấu trúc chuẩn> (Lý do chọn: ...)
  - **Logline (1 câu)**: <tóm tắt cốt lõi từ đầu đến cuối>
  - **Hook 0–3s (Lời + Hình + Chữ)**: <đồng bộ từ Top 3 hook>
  - **Xung đột / Bước ngoặt (Turn)**: <điều khiến người xem tiếp tục xem>
  - **Payoff & CTA tự nhiên**: <kết đọng cảm xúc + gợi ý hành động>
  - **Kiểm tra tuân thủ thương hiệu & Sự thật**: <khớp brand profile, 0 thông tin bịa>
  - **Tính khả thi tài nguyên**: <MOTION_GRAPHICS / CẦN QUAY A-ROLL / CẦN B-ROLL>
  ```

### 3. Quy trình từng bước
1. **Đọc kỹ rào chắn sự thật trước khi động não**: Xác định rõ người dùng có cung cấp câu chuyện cá nhân thật hay không; kiểm tra toàn bộ danh sách CẤM của thương hiệu (ví dụ với Sample Brand: không nhắc đối thủ, không nêu chủ đề ngoài brief lạc đề, không bịa ưu đãi/số tiền đóng góp).
2. **Đa dạng hóa 3–5 concept theo các chiều cảm xúc khác nhau**: Ví dụ 1 concept ấm áp/nhẹ nhàng, 1 concept hài hước đời thường sinh viên, 1 concept trực quan nhịp nhanh 10–15s — không tạo 3 bản sao na ná nhau.
3. **Kiểm tra "Bài test tắt tiếng 3 giây"**: Với mỗi concept, mô tả ngay điều người xem nhìn thấy trong 3 giây đầu khi chưa bật tiếng; nếu chỉ là "người đứng nói chuyện với nền trống" thì bổ sung ngay hành động/đạo cụ hoặc ẩn dụ thị giác.
4. **Đề xuất 1 concept khuyến nghị số 1** kèm lý do cụ thể về độ khớp brief, tài nguyên hiện có và sức hút 3 giây đầu để `executive-producer` & `film-director` chốt sang viết `script-v1.md`.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Có 3–5 concept đầy đủ 7 mục trong template; mỗi concept chỉ rõ cấu trúc storytelling; 0 concept vi phạm brand rules hoặc yêu cầu bịa đặt sự kiện cá nhân; có 1 khuyến nghị rõ ràng.

### 5. Edge Cases & Guardrails
- **Brief chỉ có tài nguyên đồ họa (không có người thật)**: Tập trung toàn bộ ý tưởng vào **ẩn dụ hình ảnh chuyển động** (đồng xu, tiến trình, thẻ nổi, nhịp chữ kinetic) — không viết concept phụ thuộc diễn xuất phức tạp khi brief là motion-graphics demo.

### 6. Ví dụ thực tế Việt Nam
- **Concept #1 (Khuyến nghị) cho Sample Campaign 12s**: *"Nhịp 5 Giây Mỗi Ngày"* — Cấu trúc `Curiosity – Reveal – Payoff` — mở bằng đồng xu vàng rơi vào thẻ 3D hồng phấn (`0–3s`), chuyển mượt sang hành trình tích lũy nhỏ hằng ngày (`3–6.2s`), bừng sáng khi chú Sample Mascot đầy dần (`6.2–9.4s`) và kết bằng lời nhắn tích cực (`9.4–12s`). Khả thi 100% bằng Remotion, đúng bảng màu tím-trắng `#7754EA`, 0 số liệu bịa, 0 ngoài brief.

---

## Sub-skill: `short-form-storytelling`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Vận dụng thành thạo và **tự động lựa chọn đúng nhất 1 trong 7 cấu trúc storytelling bắt buộc (§VI)** phù hợp với mục tiêu, thời lượng (10–15s / 30s / 45–60s) và nguồn dữ liệu thật của từng dự án video TikTok.
- **Kích hoạt**: Khi chọn khung kịch bản trong `creative-concepts.md` và dựng bố cục phân cảnh trong `script-v1.md`.

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `viral-strategy.md`, `retention-plan.json`, thời lượng mục tiêu.
- **Output**: Mục `Lựa chọn cấu trúc Storytelling` và phân bổ thời lượng theo beat trong `creative-concepts.md` & `script-v1.md`.

- **Đầy đủ 7 cấu trúc Storytelling chuẩn (§VI) & Ma trận tự chọn**:

| # | Tên cấu trúc chuẩn | Tỷ lệ nhịp theo thời lượng | Khi nào tự chọn cấu trúc này? | Ví dụ nhịp tiếng Việt thực tế |
|---|---|---|---|---|
| 1 | **`Hook – Problem – Solution – CTA`** | Hook 20% → Problem 25% → Solution 40% → CTA 15% | Video 20–45s giải quyết 1 vấn đề cụ thể của sinh viên (quên tiết kiệm, rối chi tiêu) một cách rõ ràng, thực tế. | Hook: *"Cuối tháng ví mỏng dính?"* → Problem: Ngại tiết kiệm vì nghĩ phải để dành nhiều → Solution: Chia khoản nhỏ vài giây mỗi ngày → CTA: Thử ngay tối nay nha. |
| 2 | **`AIDA`** *(Attention – Interest – Desire – Action)* | A 20% → I 30% → D 35% → A 15% | Video 15–30s giới thiệu chiến dịch tích cực/hoạt động cộng đồng theo cách mượt mà, không khô cứng. | Attention: Đồng xu rơi bắt mắt → Interest: Thói quen nhỏ vài giây → Desire: Niềm vui thấy Sample Mascot lớn dần → Action: Bắt đầu cùng Sample Campaign. |
| 3 | **`PAS`** *(Problem – Agitate – Solve)* | P 20% → A 30% → S 50% | Video 25–45s cần đánh trúng sự đồng cảm vui/tự trào trước khi gỡ nút thắt (lưu ý Agitate nhẹ nhàng, không dọa nạt). | Problem: Đầu tháng hứa tiết kiệm → Agitate: Ngày 10 quên bẵng vì bận học/deadline → Solve: Đặt thói quen 5 giây siêu gọn dễ duy trì. |
| 4 | **`Before – After – Bridge`** | Before 25% → After 25% → Bridge 50% | Video 15–40s cho thấy sự thay đổi trạng thái tích cực (rối rắm → gọn gàng, ngại bắt đầu → thấy nhẹ nhàng). | Before: Nghĩ tiết kiệm rất áp lực → After: Nhẹ tênh nhờ thói quen mỗi ngày vài giây → Bridge: Cách bắt đầu từ bước nhỏ nhất. |
| 5 | **`Curiosity – Reveal – Payoff`** | Curiosity 25% → Reveal 45% → Payoff 30% | **Tối ưu cho video ngắn 10–20s** (như demo Sample Campaign 12s) cần kéo chú ý ngay ở 0–3s và kết đọng gọn gàng. | Curiosity: *"Chỉ vài giây mỗi ngày..."* → Reveal: Từng khoản nhỏ tích góp đều đặn → Payoff: Nhìn Sample Mascot lớn lên từng chút một + CTA mềm. |
| 6 | **`Personal Storytelling`** | Opening Moment 20% → Context/Journey 45% → Reflection 25% → Close 10% | **CHỈ kích hoạt khi người dùng cung cấp trải nghiệm/câu chuyện cá nhân THẬT** trong brief hoặc memory (CẤM tự bịa!). | Mở bằng kỷ niệm thật do Creator chia sẻ → diễn tiến thật → bài học rút ra chân thành → lời hỏi thăm khán giả. |
| 7 | **`Setup – Conflict – Resolution`** | Setup 20% → Conflict 45% → Resolution 35% | Video 30–60s kể tình huống hài hước hoặc tình huống đời sống sinh viên có nút thắt và cú xoay duyên dáng. | Setup: Sáng đầu tuần quyết tâm quản lý chi tiêu → Conflict: Hàng loạt cám dỗ trà sữa, ăn vặt KTX → Resolution: Mẹo nhỏ giúp giữ cân bằng mà vẫn vui. |

### 3. Quy trình từng bước
1. **Kiểm tra điều kiện tiên quyết của `Personal Storytelling`**: Nếu brief muốn kể chuyện cá nhân nhưng KHÔNG có dữ liệu thật → không chọn #6 (hoặc tạo slot `[USER_INPUT_NEEDED]`), tự chuyển sang #5 hoặc #1 để không bịa chuyện.
2. **Khớp thời lượng brief với độ phức tạp cấu trúc**:
   - `10–15s`: ưu tiên **`Curiosity – Reveal – Payoff`** hoặc **`AIDA`** tinh gọn (tối đa 3–4 cảnh).
   - `20–45s`: ưu tiên **`Hook – Problem – Solution – CTA`**, **`Before – After – Bridge`**, hoặc **`PAS`**.
   - `35–60s`: ưu tiên **`Setup – Conflict – Resolution`** hoặc **`Personal Storytelling`** (khi có chuyện thật).
3. **Kiểm tra tính logic nguyên nhân–kết quả**: Mỗi beat sau phải trả lời hoặc nâng cấp beat trước (`nhưng / vì vậy / nhờ đó`), tuyệt đối tránh chuỗi câu rời rạc (`và rồi... và rồi...`).
4. **Ghi rõ quyết định lựa chọn và lý do** ngay đầu `script-v1.md` để `film-director` và `quality-controller` dễ thẩm định.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Cấu trúc được chọn nằm đúng trong 7 cấu trúc chuẩn; phân bổ giây từng beat khớp thời lượng brief; mạch nối logic chặt (`nhưng/vì vậy`); không dùng `Personal Storytelling` bằng dữ liệu tự bịa.

### 5. Edge Cases & Guardrails
- **Brief có quá nhiều ý (>3 thông điệp trong 15 giây)**: Nhóm lại quanh **1 thông điệp xương sống duy nhất**, ghi chú các ý phụ vào phần gợi ý cho chuỗi video (series) thay vì nhồi nhét làm gãy câu chuyện.

### 6. Ví dụ thực tế Việt Nam
- Với bài kiểm thử **Sample Campaign 12s**: `short-form-storytelling` tự chọn **`Curiosity – Reveal – Payoff`** vì thời lượng rất gọn (12s, 4 cảnh), cần 1 đường dây cảm xúc liền mạch mà không có chuyện cá nhân thật trong brief; trong khi với vlog 40s về thói quen học tập có chuyện thật của Creator, hệ thống chọn **`Personal Storytelling`** kết hợp nhịp **`Setup – Conflict – Resolution`**.
