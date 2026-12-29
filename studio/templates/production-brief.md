# Production Brief — Hồ Sơ Khởi Tạo Dự Án Video TikTok

- **Project ID:** `{{project_id}}`
- **Tên dự án / Tiêu đề:** `{{project_title}}`
- **Ngày khởi tạo (UTC):** `{{created_at}}`
- **Phụ trách điều phối:** `executive-producer` (Agent 01)
- **Hồ sơ thương hiệu áp dụng (`brand_id`):** `{{brand_id}}` *(mặc định `creator-default` nếu không thuộc chiến dịch nhãn hàng riêng)*
- **Nhánh sản xuất (Phase 3):** `{{branch_mode}}` *(`BRANCH_A_FILMING_GUIDE` | `BRANCH_B_EXISTING_FOOTAGE` | `MOTION_GRAPHICS_ONLY`)*

---

## 1. Mục Tiêu Truyền Thông & Đối Tượng Khán Giả

- **Mục tiêu chính (Objective):** `{{campaign_objective}}`
- **Thông điệp cốt lõi (Key Message):** `{{key_message}}`
- **Đối tượng mục tiêu (Target Audience):** `{{target_audience}}`
- **Hành động mong muốn (CTA):** `{{cta_goal}}`
- **Thời lượng mục tiêu:** `{{target_duration_sec}}` giây *(chuẩn TikTok 9:16, 1080×1920, 30 FPS, H.264 `yuv420p`)*

---

## 2. Yêu Cầu Thương Hiệu & Phạm Vi Cách Ly

- **File Brand Profile đã nạp:** `studio/brands/{{brand_id}}.json`
- **Bảng màu & Typography áp dụng:** `{{palette_summary}}` | Tiêu đề `Be Vietnam Pro`, Thân bài/Phụ đề `Montserrat` (đầy đủ dấu tiếng Việt, `overflow: visible`, TikTok safe zones `top>=150px, bottom>=380px, left>=60px, right>=160px`).
- **Quy định bắt buộc theo brief:**
  - `{{mandatory_rule_1}}`
  - `{{mandatory_rule_2}}`
- **Điều khoản cấm (Prohibitions):**
  - `{{prohibition_1}}`
  - Không tự bịa thông tin ưu đãi, số liệu đóng góp, thành tích cá nhân hay nhận xét chưa được xác minh.
- **Chính sách tách biệt:** Mọi quy tắc riêng của `{{brand_id}}` chỉ áp dụng trong dự án `{{project_id}}` và không ghi đè vào `studio/memory/user-preferences.md`.

---

## 3. Kiểm Kê Tài Nguyên Đầu Vào (`projects/{{project_id}}/input/`)

| Thư mục đầu vào (Read-Only) | Số lượng file | Trạng thái & Quyền sử dụng | Ghi chú |
| --- | ---: | --- | --- |
| `input/references/` | `{{ref_count}}` | `{{ref_status}}` | Chỉ trích xuất style, không sao chép tài nguyên gốc |
| `input/raw-videos/` | `{{raw_video_count}}` | `{{raw_video_status}}` | Nếu `0` → kích hoạt Nhánh A (`filming-guide.md`) |
| `input/voiceover/` | `{{vo_count}}` | `{{vo_status}}` | Nếu `0` → đánh dấu `NOT_TESTED` cho nhận diện tiếng Việt |
| `input/images/` | `{{image_count}}` | `{{image_status}}` | Không chỉnh sửa file gốc |
| `input/music/` | `{{music_count}}` | `{{music_status}}` | Chỉ dùng nhạc nguyên bản/có giấy phép hợp lệ |
| `input/sfx/` | `{{sfx_count}}` | `{{sfx_status}}` | Kiểm tra quyền sử dụng trước khi ghép |
| `input/brand-assets/` | `{{brand_asset_count}}` | `{{brand_asset_status}}` | Tuyệt đối không sửa biến dạng logo chính thức |

---

## 4. Thông Tin Còn Thiếu & Câu Hỏi Cần Người Dùng Xác Nhận (Nếu Có)

- [ ] `{{missing_info_or_none}}`
- *(Chỉ hỏi người dùng khi thiếu thông tin bắt buộc, cần quyết định sáng tạo lớn hoặc cần cấp quyền tài nguyên; các phần việc độc lập vẫn tiếp tục song song.)*

---

## 5. Ràng Buộc Kỹ Thuật, Tài Nguyên & Nghiệm Thu

- **Giới hạn tài nguyên CPU-only:** Tối đa `3` agent song song, tối đa `1` tác vụ render nặng và `1` tiến trình Whisper CPU tại một thời điểm; lưu checkpoint trước mọi bước nặng.
- **Vòng kiểm duyệt độc lập:** Mọi bản dựng phải qua `quality-controller` (Agent 08) chấm thang 100 điểm, 0 lỗi nghiêm trọng (Blocking Defects), tối đa `3` vòng sửa tự động (`maxAutoLoops: 3`).
- **Bảo toàn tài nguyên nền:** Tuyệt đối không ghi đè `out/previews/demo.mp4` hay các đường dẫn trong `studio/config/protected-baselines.json`.
- **Chính sách đăng tải:** Bàn giao trọn bộ tệp đầu ra tại `projects/{{project_id}}/final/`; **tuyệt đối không tự động đăng lên TikTok**.
