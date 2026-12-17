# Bộ công cụ vẽ tay — miễn phí, offline

Dùng khi không có (hoặc không muốn trả phí cho) provider tạo ảnh. Mọi thứ chạy trên máy qua headless Chrome; cùng đầu vào + seed luôn cho cùng kết quả.

| Công cụ | Dùng cho | Giấy phép |
|---|---|---|
| `scripts/roughen-svg.mjs` (svg2roughjs + Rough.js) | Biến SVG minh họa sạch thành nét vẽ tay: viền run tay, tô đặc + lớp gạch bóng mờ kiểu bút dạ | MIT |
| `scripts/make-peep.mjs` (@dicebear/open-peeps) | Nhân vật vẽ tay (đầu + vai) cho người không định danh | Code MIT; artwork Open Peeps của Pablo Stanley, CC0 1.0 |
| `perfect-freehand` | Nét bút có đậm nhạt cho thumbnail/ghép tĩnh (mũi tên, gạch chân, vòng khoanh) | MIT |
| `roughjs` generator | Mảng màu nền, hình khối vẽ tay trong thumbnail | MIT |

## 1. Minh họa đồ vật/khái niệm

1. Viết SVG sạch như bình thường (`assets/<ten>.svg`): hình khối rõ, viền `ink`, màu từ palette, không chữ.
2. Hoàn thiện vẽ tay:
   ```bash
   node scripts/roughen-svg.mjs jobs/<slug>/assets/<ten>.svg [them.svg ...]
   ```
   Tạo `jobs/<slug>/assets/<ten>-rough.svg` cạnh file gốc (không ghi đè). Tùy chọn: `--seed <n>` đổi kiểu nét, `--no-shade` bỏ lớp gạch bóng (hợp với hình rất nhỏ hoặc rất nhiều chi tiết), `--out-dir`.
3. Xem bản `-rough` ở kích thước dự định. Nếu gạch bóng làm rối chi tiết nhỏ, chạy lại với `--no-shade`.
4. Storyboard và manifest trỏ tới bản `-rough.svg`. Ghi `creator_or_provider` = `Claude (SVG viết tay) + roughen-svg.mjs`.

Không chạy roughen cho: layer `path` của engine (mũi tên/vòng/đường draw-on đã do engine vẽ), bản đồ cần chính xác địa lý, cờ quốc gia, logo, ảnh tư liệu.

## 2. Người không định danh

```bash
node scripts/make-peep.mjs jobs/<slug>/assets/manager-worried.svg --face concernedFear --head short2 --clothing navy
node scripts/make-peep.mjs --list   # xem các face/head/clothing/skin/hair hợp lệ
```

- `--clothing` chỉ nhận token palette của kênh (`ink secondary red navy yellow blue`). Tóc mặc định đen (tóc bạc cho head `gray*`), đổi bằng `--hair`.
- Chọn biểu cảm đúng narration, không cường điệu (`calm`, `serious`, `concerned`, `concernedFear`, `explaining`, `smile`, `tired`…).
- Đa dạng hợp lý (`--skin`, `--head`) khi một scene có nhiều người; không gán ngoại hình theo khuôn mẫu.
- Không dùng peep để mô tả người thật có tên (CEO, nhà khoa học…). Với người thật: ảnh tư liệu có nguồn, hoặc bỏ hình người và dùng vật thể/biểu tượng.
- Không chạy roughen trên peep (nét gốc đã là vẽ tay; gạch bóng làm bẩn khuôn mặt).
- Manifest: `source_type` = `open_peeps_cc0`, `creator_or_provider` = `Open Peeps by Pablo Stanley via @dicebear/open-peeps`, `license_or_usage_status` = `CC0 1.0`, `attribution_required` = `no`.

## 3. Kiểm tra trước khi dùng

- Render thử 1 frame hoặc ghép xem trên nền trắng 1920×1080; đối chiếu với `assets/reference-board/`.
- Bản `-rough` và peep đã được kiểm tra hiển thị đúng qua `<Img>` của Remotion (filter + mix-blend-mode bên trong SVG được giữ nguyên).
