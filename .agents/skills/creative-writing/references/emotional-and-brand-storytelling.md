# Reference Module: Emotional & Brand Storytelling (`creative-writing`)

Tài liệu chuyên sâu cho **Agent 04 (`creative-writer`)** bao phủ 2 sub-skill tạo chiều sâu cảm xúc và tuân thủ thương hiệu: **`emotional-storytelling`** và **`brand-storytelling`**.

---

## Sub-skill: `emotional-storytelling`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Xây dựng cung cảm xúc ngắn gọn, chân thành và có cao trào vừa độ trong 10–60 giây để video đọng lại trong lòng người xem — tuyệt đối không sến súa, không bi lụy hóa và không lên lớp giáo điều.
- **Kích hoạt**: Khi phát triển các video truyền cảm hứng, thói quen tích cực, chia sẻ đời sống sinh viên hoặc chiến dịch cộng đồng (như Sample Campaign).

### 2. Input / Output & Schema
- **Inputs**: `audience-insight.md`, `creative-concepts.md`, `studio/brands/<brand-id>.md`.
- **Output**: Cột `Cảm xúc` và mạch tiến triển tâm lý xuyên suốt `script-v1.md` / `script-final.md` (phối hợp với `director-treatment.md`).
- **Cung cảm xúc 4 nấc cho video ngắn TikTok (Micro-Emotional Arc)**:
  1. **Gương đồng cảm (Empathy Mirror — 0–25%)**: Chạm đúng một khoảnh khắc nhỏ rất thật mà người xem lập tức thấy quen.
  2. **Nút thắt nhẹ (Quiet Tension — 25–50%)**: Nêu rào cản nhỏ hoặc trăn trở thường ngày (bận rộn, hay quên, nghĩ việc nhỏ không đáng kể).
  3. **Chuyển hóa ấm áp (Small Honest Shift — 50–80%)**: Cho thấy sự thay đổi tích cực từ một hành động rất giản dị.
  4. **Dư âm đọng lại (Warm Resonance — 80–100%)**: Kết nhẹ nhàng, mở ra cảm giác vui và muốn tự thử ngay.

### 3. Quy trình từng bước
1. **Chọn đúng 1 cảm xúc đích xuyên suốt**: Đừng cố vừa gây sốc, vừa buồn rơi nước mắt, vừa tấu hài trong 15 giây. Với Sample Campaign, cảm xúc đích là **ấm áp – tích cực – nhẹ nhàng**.
2. **Kể bằng chi tiết nhỏ thay vì khẩu hiệu lớn**: Thay vì nói *"Hãy chung tay vì cộng đồng lớn lao"* (sáo rỗng, xa cách), hãy kể bằng chi tiết gần gũi: *"Chỉ vài giây mỗi ngày, nuôi chú Sample Mascot lớn lên từng chút một"*.
3. **Chừa "khoảng thở cảm xúc"**: Đặt một nhịp nghỉ ngắn `0.2–0.3s` trước câu chốt ở cao trào để lời nói và hình ảnh kịp thấm vào người xem.
4. **Kiểm tra chống tự bịa cảm xúc**: Không bao giờ bịa hoàn cảnh khó khăn giả, thành tích cá nhân giả hay câu chuyện quyên góp chưa từng xảy ra để câu cảm xúc.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Cột `Cảm xúc` trong bảng 9 cột có chuyển biến rõ ràng từ đầu đến cuối; 0 câu khẩu hiệu giáo điều/sến; 0 chi tiết cảm xúc bịa đặt.

### 5. Edge Cases & Guardrails
- **Video cực ngắn (10–15s)**: Rút gọn cung cảm xúc thành 3 nấc liền mạch: *Tò mò ấm áp (0–3s)* → *Gần gũi tích lũy (3–9.4s)* → *Mỉm cười nhẹ nhàng (9.4–12s)*.

### 6. Ví dụ thực tế Việt Nam
- Trong dự án **Sample Campaign 12s**, cao trào không đến từ con số tiền lớn mà từ sự chuyển tiếp ấm áp ở `00:06.2–00:09.4`: từ những hành động nhỏ bé tưởng như bình thường, chú Sample Mascot lớn lên từng chút một — đánh trúng niềm vui tích cực của sinh viên khi duy trì được một thói quen tốt.

---

## Sub-skill: `brand-storytelling`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Lồng ghép sản phẩm/thương hiệu vào câu chuyện như một **chất xúc tác tự nhiên** thay vì bài quảng cáo liệt kê tính năng khô cứng, đồng thời thực thi 100% ràng buộc riêng của từng thương hiệu (đặc biệt **10 quy tắc chiến dịch thương hiệu / Sample Mascot §XV**) và bảo vệ nguyên tắc **cô lập thương hiệu**.
- **Kích hoạt**: Mọi dự án có thương hiệu tài trợ hoặc chiến dịch cụ thể (`brand_id !== "creator-default"`), đặc biệt khi làm việc với `studio/brands/sample-brand.{json,md}`.

### 2. Input / Output & Schema
- **Inputs**: `production-brief.md`, `studio/brands/<brand-id>.{json,md}`, `studio/memory/feedback-history.json` (chỉ lọc phản hồi thuộc đúng `brand_id`).
- **Outputs**: Kịch bản tuân thủ thương hiệu 100% trong `script-v1.md`/`script-final.md` + mục tự kiểm tra `Brand Compliance Self-Check` ở đầu `script-final.md`.
- **10 Quy tắc Bắt buộc cho Chiến dịch Sample Campaign (§XV — chỉ áp dụng khi brief là Sample Brand)**:
  1. **Tông màu thương hiệu & trắng** theo tài liệu thương hiệu (`#7754EA`, `#4F36B5`, `#FFF6FA`, `#FFFFFF`, nhấn vàng xu `#F5B82E` — đồng bộ mô tả ở cột Hình ảnh).
  2. **Phong cách tích cực**, ấm áp, truyền năng lượng tốt.
  3. **KHÔNG nhắc thương hiệu khác / đối thủ** khi brief yêu cầu.
  4. **KHÔNG đưa chủ đề ngoài brief / lập trình / IT vào nội dung** nếu không liên quan đến brief.
  5. **Ưu tiên câu chuyện thực tế của người dùng** (chỉ khi người dùng cung cấp chuyện thật — không tự bịa).
  6. **Tránh biến video thành bài giới thiệu tính năng đơn thuần** (không liệt kê khô cứng kiểu "Bước 1 bấm A, Bước 2 bấm B, Bước 3 bấm C").
  7. **KHÔNG tự tạo thông tin ưu đãi** (cấm bịa mã giảm giá, hoàn tiền, lãi suất, phần thưởng).
  8. **KHÔNG tự sửa logo chính thức** (nhắc rõ trong cột Hình ảnh giữ nguyên nhận diện).
  9. **KHÔNG bịa thành tích hoặc số tiền đóng góp** (cấm viết *"mình đã quyên góp X triệu"* hay *"đạt Y triệu heo vàng"* nếu brief không cung cấp số liệu xác minh).
  10. **Tôn trọng tuyệt đối feedback từ thương hiệu** trong các vòng chỉnh sửa.

### 3. Quy trình từng bước
1. **Lập danh sách "Sự thật được phép nói" (Approved Facts Sheet)**: Chỉ trích các thông tin thương hiệu có thật trong `production-brief.md` và `studio/brands/<brand-id>.json`. Mọi con số/ưu đãi ngoài danh sách này bị khóa cấm sử dụng.
2. **Đặt thương hiệu vào vị trí tự nhiên trong câu chuyện**:
   - *Tốt*: Nhân vật hoặc câu chuyện xoay quanh thói quen nhỏ hằng ngày, và **Sample Campaign** xuất hiện tự nhiên như cách biến thói quen đó thành niềm vui trực quan.
   - *Kém*: Mở đầu ngay bằng *"Hôm nay mình sẽ review 5 tính năng của ứng dụng..."*.
3. **Rà soát 4 lỗi nghiêm trọng QA có thể chặn `PASS`**:
   - `WRONG_BRAND_INFO` (viết sai tên thương hiệu, ví dụ viết `sample-brand` thay vì `Sample Brand` hoặc sai thông điệp)
   - `WRONG_PROMO_OR_FACT` (tự thêm ưu đãi/số liệu không có trong brief)
   - Nhắc đối thủ hoặc lỡ chèn nội dung ngoài phạm vi brief vào chiến dịch thương hiệu
   - Trộn quy tắc Sample Brand sang dự án kênh cá nhân Creator (Brand Leakage)
4. **Ghi mục `Brand Compliance Self-Check`** cuối `script-final.md` để `quality-controller` đối chiếu minh bạch.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 100% thông tin thương hiệu truy xuất được nguồn từ `production-brief.md` / `studio/brands/<brand-id>.json`; 0 lỗi `WRONG_BRAND_INFO` hay `WRONG_PROMO_OR_FACT`; 0 đề cập nội dung lạc đề (với Sample Brand); không đọc liệt kê tính năng khô cứng; tên thương hiệu đúng chính tả 100%.

### 5. Edge Cases & Guardrails
- **Brief yêu cầu nói về một chiến dịch thiện nguyện/khuyến mãi nhưng thiếu con số cụ thể**: Không tự điền số mẫu (như *"10.000đ"* hay *"50%"*) làm như thật; yêu cầu `executive-producer` hỏi người dùng cung cấp con số xác minh, hoặc viết câu chữ trung thực ở mức khái niệm (*"những khoản tích góp nhỏ mỗi ngày"*).
- **Chuyển sang dự án thương hiệu mới sau Sample Brand**: Đọc đúng `studio/brands/<new-brand>.json`, không mang quy tắc "tím-trắng `#7754EA`" hay "cấm ngoài brief" sang dự án không liên quan.

### 6. Ví dụ thực tế Việt Nam
- **So sánh ❌ Vi phạm vs ✅ Đạt chuẩn Sample Brand Sample Mascot**:
  - ❌ *"Mình là sinh viên đại học, tháng rồi nhờ Sample Mascot sample-brand mình đã quyên góp 2 triệu và nhận voucher hoàn tiền 50%!"* → Vi phạm 4 lỗi nặng cùng lúc: chèn nội dung lạc đề, sai chữ hoa `Sample Brand`, bịa số tiền đóng góp, bịa ưu đãi (`WRONG_PROMO_OR_FACT` — chắc chắn bị QC veto!).
  - ✅ *"Chỉ vài giây mỗi ngày, nuôi chú Sample Campaign lớn lên từng chút một — bắt đầu thói quen nhỏ tích cực hôm nay nhé!"* → Đạt 10/10 quy tắc Sample Brand: tích cực, gần gũi, đúng chính tả `Sample Campaign`, 0 ưu đãi bịa, 0 ngoài brief, 0 nhắc đối thủ.
