# Visual Style Guide — Hệ Thống Hình Ảnh, Màu Sắc & Typography Dự Án

- **Project ID:** `{{project_id}}`
- **Phụ trách:** `visual-director` (Agent 05)
- **Hồ sơ thương hiệu áp dụng (`brand_id`):** `{{brand_id}}` *(nạp từ `studio/brands/{{brand_id}}.json`)*
- **File cấu hình JSON đi kèm:** `analysis/color-palette.json`, `analysis/typography.json`, `analysis/style.json` *(nếu có video mẫu)*

---

## 1. Hệ Thống Màu Sắc (Color Palette & Grading)

| Tên màu | Vai trò | Mã Hex / RGBA | Ứng dụng cụ thể trong video |
| --- | --- | --- | --- |
| `{{color_1_name}}` | `primary` | `{{color_1_hex}}` | `{{color_1_usage}}` |
| `{{color_2_name}}` | `secondary` | `{{color_2_hex}}` | `{{color_2_usage}}` |
| `{{color_3_name}}` | `accent` | `{{color_3_hex}}` | `{{color_3_usage}}` |
| `{{color_4_name}}` | `background` | `{{color_4_hex}}` | `{{color_4_usage}}` |
| `{{color_5_name}}` | `text-primary` | `{{color_5_hex}}` | `{{color_5_usage}}` |

- **Remotion CSS Filter / Color Grading gợi ý:** `{{css_color_filter}}`
- **Ghi chú tách biệt thương hiệu:** Bảng màu trên chỉ áp dụng cho `{{brand_id}}`; không làm lệch chuẩn bảng màu mặc định của kênh (`#8664ED`, `#329D87`, `#E78844`, `#E6D9F7`) khi chuyển sang dự án khác.

---

## 2. Typography & Quy Chuẩn Dấu Tiếng Việt (Bắt Buộc)

| Thuộc tính | Giá trị chuẩn |
| --- | --- |
| **Font tiêu đề (Title / Kinetic Display)** | `Be Vietnam Pro` (weight `600–900`, subset `vietnamese`, `lineHeight >= 1.40`) |
| **Font thân bài & phụ đề (Body / Captions)** | `Montserrat` (weight `500–800`, subset `vietnamese`, `lineHeight >= 1.35`) |
| **Fallback tương thích Linux** | `DejaVu Sans`, `Liberation Sans`, `sans-serif` *(cấm phụ thuộc font chỉ có trên macOS)* |
| **Chống cắt dấu tiếng Việt** | `overflow: "visible"`, `paddingTop/paddingBottom >= 6–10px`, cấm `lineHeight < 1.25` |
| **Quy chuẩn phụ đề** | Tối đa **2 dòng ngắn**, tương phản rõ (không stroke thô `> 3px`), không ngắt giữa từ ghép vô nghĩa |

---

## 3. Vùng An Toàn TikTok (Safe Zones — 1080×1920)

- **Top:** `>= 150px` *(tránh thanh tab Đang Follow / Dành cho bạn)*
- **Bottom:** `>= 380px` *(tránh tên kênh, caption, thanh nhạc và thanh tua)*
- **Left:** `>= 60px` | **Right:** `>= 160px` *(tránh cột nút Tim, Bình luận, Lưu, Chia sẻ)*
- **Bảo vệ chủ thể:** Không đặt chữ hoặc đồ họa che khuôn mặt nhân vật hoặc tâm điểm nội dung.

---

## 4. Quy Tắc Logo, Đồ Họa & Danh Sách Kiểm Tra Tính Nhất Quán

- **Quy tắc logo & tài nguyên thương hiệu:** Chỉ dùng file hợp lệ tại `input/brand-assets/`; tuyệt đối không tự sửa/kéo giãn logo chính thức và không vẽ UI ứng dụng giả.
- **Checklist nhất quán giữa các cảnh (Visual Continuity):**
  - [ ] Đồng bộ nhiệt độ màu, độ sáng và độ tương phản giữa các cảnh (không nhảy màu đột ngột).
  - [ ] Đồng bộ hệ font (`Be Vietnam Pro` + `Montserrat`), kích thước chữ và biên căn lề trong vùng an toàn.
  - [ ] Không dùng phong cách slide PowerPoint phẳng/tĩnh; mọi thành phần đồ họa có ánh sáng, chiều sâu và mục đích thị giác rõ ràng.
  - [ ] Không sửa đổi bất kỳ file ảnh/video gốc nào trong `input/`.
