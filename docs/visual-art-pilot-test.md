# Pilot hình ảnh nhanh — 3 scene

Chỉ dùng khi thử nghiệm một visual style hoặc nhà cung cấp asset mới. Không bắt buộc cho mọi video.

Tạo ba scene ngắn trong cùng một chủ đề:
1. **Documentary Cutout:** một ảnh chụp/cutout thật có thể truy xuất bản quyền.
2. **Editorial Illustration:** một minh họa khái niệm 2D được tạo bằng AI hoặc tự thiết kế.
3. **Mixed-media Collage:** một ảnh + một minh họa + một chú thích SVG.

Giữ pilot trong khoảng 45–60 giây. Lưu file asset thực tế trước khi thêm chúng vào các đường dẫn `src` của storyboard. Cập nhật manifest với thông tin nguồn hiện có.

Chỉ chạy:

```bash
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

Bước kiểm tra asset thông thường cho phép metadata review ở trạng thái chờ (pending) đối với bản preview cục bộ. File ảnh bị thiếu, đường dẫn không an toàn và asset bị đánh dấu rõ ràng là bị từ chối/bị cấm vẫn là yếu tố chặn. Kiểm tra nghiêm ngặt (strict audit) là tùy chọn và không bắt buộc cho pilot này.
