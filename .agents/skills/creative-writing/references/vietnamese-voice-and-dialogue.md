# Reference Module: Vietnamese Copywriting, Dialogue & Humor (`creative-writing`)

Tài liệu chuyên sâu cho **Agent 04 (`creative-writer`)** bao phủ 3 sub-skill kiến tạo giọng nói tiếng Việt tự nhiên: **`vietnamese-copywriting`**, **`conversational-dialogue`**, và **`comedy-and-humor`**.

---

## Sub-skill: `vietnamese-copywriting`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Viết câu chữ tiếng Việt tự nhiên, trẻ trung, gần gũi sinh viên, có cá tính rõ nét (đúng gu Creator), triệt tiêu 100% văn phong quảng cáo máy móc, dịch máy hoặc sáo rỗng.
- **Kích hoạt**: Xuyên suốt mọi lần soạn `creative-concepts.md`, `script-v1.md`, `script-final.md`, `voiceover-script.txt` và `on-screen-text.json`.

### 2. Input / Output & Schema
- **Inputs**: `audience-insight.md`, `studio/brands/creator-default.md`, `studio/brands/<brand-id>.md`, `studio/memory/creative-preferences.md`.
- **Outputs**: Toàn bộ văn bản lời thoại và chữ hiển thị trong `scripts/`.
- **Danh sách đen chống quảng cáo máy móc (Anti-Cliché & Anti-Robotic Blacklist)**:

| ❌ Văn phong máy móc / Sáo rỗng (CẤM DÙNG) | ✅ Tiếng Việt sinh viên tự nhiên (NÊN DÙNG) |
|---|---|
| *"Bạn đang tìm kiếm một giải pháp tài chính tối ưu?"* | *"Có ai giống mình, muốn để dành chút xíu mà cứ hay quên không?"* |
| *"Đừng bỏ lỡ cơ hội vàng ngay hôm nay!"* | *"Thử bắt đầu từ mấy giây nhỏ mỗi ngày xem sao nha."* |
| *"Trải nghiệm đỉnh cao, tiện lợi vượt trội!"* | *"Gọn nhẹ lắm, mở lên chạm vài giây là xong liền."* |
| *"Hãy cùng khám phá siêu phẩm tính năng mới!"* | *"Có một góc nhỏ khá vui này, để mình chỉ mấy bạn xem nè."* |
| *"Tích lũy ngay để nhận ngàn ưu đãi khủng!"* *(bịa ưu đãi — CẤM)* | *"Cứ đều đặn từng chút một, nhìn chú Sample Mascot lớn lên cũng thấy vui."* |

### 3. Quy trình từng bước
1. **Chọn đại từ xưng hô đồng nhất cả video**: Chuẩn kênh Creator dùng **`mình` – `mấy bạn` / `tụi mình` / `bạn`** (thân mật, ngang hàng, không dùng `"quý khách hàng"` hay `"các bạn thân mến"` kiểu bản tin cũ).
2. **Dùng tiểu từ tình thái vừa độ**: Chèn tự nhiên các từ đệm nói chuyện (`nha`, `nè`, `luôn`, `thiệt ra`, `chút xíu`) ở mức tiết chế để câu thoại có hơi thở thật — **không nhồi nhét slang Gen-Z gượng gạo** làm giảm độ tin cậy.
3. **Ưu tiên động từ và hình ảnh cụ thể**: Thay từ trừu tượng (*"tối ưu hóa trải nghiệm"*, *"kiến tạo giá trị"*) bằng hình ảnh đời thường (*"chỉ vài giây"*, *"nuôi Sample Mascot lớn dần"*, *"cuối tháng đỡ áp lực"*).
4. **Kiểm tra chính tả & dấu tiếng Việt tuyệt đối**: Rà từng âm tiết (`s/x`, `ch/tr`, `l/n`, dấu hỏi/ngã, viết hoa đúng tên riêng `Sample Brand`, `Sample Mascot`, `TikTok`, `Việt Nam`).

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: 0 câu thuộc danh sách đen sáo rỗng; đọc thành tiếng nghe tự nhiên như hai sinh viên trò chuyện; 100% chuẩn chính tả & dấu tiếng Việt; 0 thông tin phóng đại/chưa xác minh.

### 5. Edge Cases & Guardrails
- **Chiến dịch thương hiệu trang trọng hơn một chút**: Giảm bớt khẩu ngữ suồng sã nhưng vẫn giữ câu ngắn, ấm áp và trực diện — không bao giờ trượt sang văn phong thông cáo báo chí cứng nhắc.

### 6. Ví dụ thực tế Việt Nam
- Sửa câu nháp khô cứng *"Tính năng Sample Campaign giúp người dùng xây dựng thói quen tiết kiệm hiệu quả mỗi ngày"* → thành câu tự nhiên, đúng nhịp 12s: *"Chỉ vài giây mỗi ngày, nuôi chú Sample Campaign lớn lên từng chút một — nhỏ thôi mà thấy vui lắm nha."*

---

## Sub-skill: `conversational-dialogue`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Viết lời thoại và lời dẫn có nhịp điệu nói chuyện thật — câu ngắn vừa hơi thở, dễ đọc cho người quay trực tiếp hoặc giọng đọc do người dùng cung cấp, nghe có điểm nhấn tự nhiên và không bị cảm giác "đọc văn viết".
- **Kích hoạt**: Khi chuyển hóa concept thành cột `Nội dung lời thoại` trong `script-v1.md` và biên tập `voiceover-script.txt`.

### 2. Input / Output & Schema
- **Inputs**: `creative-concepts.md`, `hook-candidates.json`, `retention-plan.json`.
- **Outputs**: Cột `Nội dung lời thoại` trong `script-v1.md`/`script-final.md` và `voiceover-script.txt`.
- **Quy chuẩn câu thoại dễ thở cho TikTok tiếng Việt**:
  - Độ dài lý tưởng mỗi câu: **`6–14 từ`** (ngắt thành 1–2 mệnh đề ngắn bằng dấu phẩy/chấm rõ ràng).
  - Không dùng câu ghép nhiều tầng quá `20 từ` không có chỗ nghỉ hơi.
  - Mở đầu trực diện vào tình huống — **bỏ 100% câu chào thừa** (*"Hello mọi người lại là mình đây, hôm nay mình sẽ..."*).

### 3. Quy trình từng bước
1. **Bài test đọc thành tiếng (Read-Aloud Breath Test)**: Đọc nhẩm từng câu theo tốc độ nói chuyện bình thường; bất kỳ chỗ nào phải lấy hơi giữa cụm từ hoặc bị líu lưỡi vì nhiều phụ âm nặng liền nhau → tách câu hoặc đổi từ mượt hơn.
2. **Tạo đối thoại ngầm với khán giả**: Xen 1 câu hỏi ngắn hoặc câu cảm thán tự nhiên (*"Nghe quen không?"*, *"Nhỏ vậy thôi đó"*) để khán giả thấy mình đang được nói chuyện trực tiếp.
3. **Đồng bộ nhịp thoại với nhịp cắt hình**: Mỗi lần chuyển cảnh trong `script-v1.md` tương ứng một điểm kết câu hoặc điểm chuyển ý rõ ràng, tạo nền cho J-cut/L-cut tự nhiên ở hậu kỳ.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Không có câu chào mở đầu thừa; độ dài trung bình mỗi câu `6–14 từ`; mỗi cảnh có điểm ngắt thở tự nhiên; đọc thử khớp 100% giọng nói đời thường.

### 5. Edge Cases & Guardrails
- **Câu thoại bị trùng lặp nguyên văn với chữ trên màn hình dài**: Giữ chữ trên màn hình ngắn hơn lời thoại (`3–7 từ` ý chính) hoặc đồng bộ chặt thành phụ đề 2 dòng gọn gàng để không gây cảm giác đọc chép nhàm chán.

### 6. Ví dụ thực tế Việt Nam
- Thay vì một câu văn viết dài 24 từ: *"Mỗi buổi sáng khi thức dậy nếu bạn dành ra khoảng năm giây để duy trì thói quen nhỏ thì lâu dần sẽ thấy kết quả rất tích cực"* → tách thành 2 nhịp thoại nói tự nhiên: *"Mỗi sáng chỉ cần vài giây thôi. Đều đặn một chút, bạn sẽ thấy thói quen nhỏ này dễ thương lắm."*

---

## Sub-skill: `comedy-and-humor`

### 1. Mục tiêu & Kích hoạt
- **Mục tiêu**: Tạo tình huống hài hước thông minh, gần gũi đời sống sinh viên Việt Nam để tăng khả năng giữ chân và chia sẻ mà vẫn giữ trọn sự văn minh, tích cực và an toàn thương hiệu.
- **Kích hoạt**: Khi brief hoặc định hướng nội dung phù hợp với sắc thái vui vẻ, tự trào nhẹ (đặc biệt trên kênh cá nhân Creator hoặc mở đầu gần gũi cho chiến dịch giới trẻ).

### 2. Input / Output & Schema
- **Inputs**: `audience-insight.md`, `studio/brands/<brand-id>.json`, `creative-concepts.md`.
- **Outputs**: Tình huống hài, nhịp punchline và gợi ý biểu cảm/SFX trong `script-v1.md` & `script-final.md`.
- **4 kỹ thuật hài hước duyên dáng & an toàn cho sinh viên Việt Nam**:
  1. **Tự trào đời thường (Self-Deprecating Relatability)**: Cười nhẹ chính thói quen quen thuộc của sinh viên (đầu tháng hào hứng lập kế hoạch, ngày 15 quên sạch; cân nhắc giữa ly trà sữa và sổ chi tiêu).
  2. **Quy tắc Bộ Ba (Rule of Three)**: Hai ví dụ nghiêm túc + ví dụ thứ 3 bất ngờ đời thường.
  3. **Tương phản Hình – Lời (Visual-Verbal Irony)**: Miệng nói *"Tháng này mình quyết tâm sống tối giản"* trong khi tay đang đặt bút gạch lia lịa mục *"trà sữa giảm 1 ly"*.
  4. **Cắt nhịp bất ngờ (Deadpan Undercut)**: Đang nói giọng hơi nghiêm trọng rồi ngắt nhẹ 0.25s thả một câu chốt bình dị làm bật cười.

### 3. Quy trình từng bước
1. **Kiểm tra độ hợp sắc thái brief**: Nếu brief là thông điệp ấm áp/cộng đồng nhẹ nhàng (như Sample Campaign 12s), chỉ dùng nét vui tươi mỉm cười, **không ép gag ồn ào** phá hỏng cảm xúc.
2. **Thiết kế Setup cực gọn + Punchline rõ trong ≤ 5 giây**: Trên TikTok không có thời gian dẫn chuyện dài dòng trước khi gây cười.
3. **Sàng lọc an toàn (Zero-Offense & Truth Gate)**:
   - Không công kích cá nhân/nhóm người, không đùa nhạy cảm, không châm biếm thương hiệu đối thủ.
   - Không bịa thành tích hay câu chuyện cá nhân giả mạo dưới danh nghĩa "nói đùa" khiến khán giả hiểu nhầm là thật.
4. **Ghi chú rõ nhịp biểu cảm & SFX ở cột `Hành động nhân vật` và `Gợi ý âm thanh`** để `film-director` & `sound-designer` bắt đúng timing punchline.

### 4. Rubric / Tiêu chí kiểm định
- **Đạt (PASS)** khi: Nét hài phục vụ trực tiếp thông điệp video (không chèn joke lạc đề); 100% văn minh, brand-safe; setup–punchline gọn gàng; không làm mất tự nhiên giọng Creator.

### 5. Edge Cases & Guardrails
- **Hài nhưng sợ bị thương hiệu đánh giá là thiếu nghiêm túc**: Luôn đặt nụ cười ở phần **Setup/Problem** (đồng cảm sinh viên) và giữ sự chân thành, ấm áp ở phần **Solution/Brand Payoff**.

### 6. Ví dụ thực tế Việt Nam
- **Setup – Punchline mẫu (Vlog chi tiêu sinh viên kênh Creator)**:
  - *Lời thoại*: *"Đầu tháng nào mình cũng viết kế hoạch chi tiêu đẹp như luận văn. Tới ngày 20 mở lại… thấy mới ghi đúng dòng tiêu đề."* (Cắt cận tờ sổ còn trắng kèm tiếng *pop* nhẹ — vừa buồn cười vừa cực kỳ quen thuộc với sinh viên, hoàn toàn không xúc phạm ai).
