# Prompt Playbook — Premium Editorial Cutout + Hand-drawn

## Mục đích

Dùng playbook này để viết brief cho các công cụ tạo ảnh. Nó không gắn với một provider cụ thể nào. Trước tiên hãy kiểm tra những công cụ tạo/chỉnh sửa ảnh nào thực sự khả dụng. Không được khẳng định có các tùy chọn điều khiển riêng của provider trừ khi công cụ được chọn hỗ trợ chúng.

## Thứ tự prompt

Viết prompt theo thứ tự sau:

1. **Vai trò asset:** asset phải giải thích điều gì trong cảnh.
2. **Đối tượng:** loại vật thể/người chính xác và chỉ các chi tiết thiết yếu.
3. **Hành động/tư thế:** đối tượng đang làm gì; hướng và biểu cảm.
4. **Góc nhìn:** góc máy, phối cảnh và khung cắt (crop).
5. **Nhóm hình ảnh:** ảnh tư liệu hoặc minh họa editorial 2D; tuyệt đối không trộn lẫn hai kiểu mô tả.
6. **Art direction:** xử lý editorial cao cấp (premium), tiết chế, vẽ tay khi phù hợp; nhất quán với Reference Board của kênh.
7. **Bố cục:** silhouette, điểm nhấn, khoảng trống (negative space) và vị trí có thể đặt asset.
8. **Bảng màu:** bảng màu của kênh hoặc xử lý màu nhiếp ảnh trung tính.
9. **Nền/đầu ra:** nền trong suốt hoặc nền trơn, đối tượng được tách riêng, tỉ lệ/khung cắt dự định.
10. **Loại trừ:** chữ, nhãn, logo, vật thể thừa, style không mong muốn và các lỗi thường gặp.

## Quy tắc prompt cho ảnh tư liệu

Không được dùng việc tạo ảnh để mô tả một người thật, sự kiện thực tế hoặc địa điểm như thể đó là một bức ảnh xác thực. Hãy tìm hình ảnh tư liệu có nguồn và quyền sử dụng truy vết được. Chỉ dùng chỉnh sửa ảnh cho các thao tác kỹ thuật được phép như cắt khung hoặc xóa nền, không làm thay đổi danh tính thực tế hay bối cảnh sự kiện.

## Mẫu prompt cho minh họa editorial

```text
Create one isolated asset for a premium editorial explainer video.

Asset role: [what concept this asset explains].
Subject: [one exact subject and essential features].
Action/pose: [clear action, pose and orientation].
View: [front / three-quarter / side; camera height].
Visual style: premium 2D editorial illustration, organic controlled hand-drawn linework, clear silhouette, considered proportions, subtle textured shading, restrained detail, polished art-directed finish.
Composition: single focal subject, balanced silhouette, readable at 1080p, enough negative space around the subject.
Palette: use the project's restrained ink, red, navy, yellow and blue palette; avoid adding unrelated accent colors.
Background: transparent if supported; otherwise plain clean white with no scene environment.
Output: one independent asset, suitable for compositing and motion.
Exclude: words, letters, numbers, captions, logos, watermarks, UI, decorative frames, unrelated props, glossy 3D, anime, chibi, childish clip-art and distorted anatomy.
```

## Quy tắc prompt cho nét vẽ tay/vector

Ưu tiên các SVG path tự tạo cho bất cứ thứ gì cần animate kiểu draw-on. Mô tả path như một nét vẽ rõ ràng, có mục đích: điểm đầu/điểm cuối, hướng, ý nghĩa hình ảnh, nhóm nét (stroke family), kiểu cap/join và quan hệ với các layer khác. Không được dùng một nét vẽ nguệch ngoạc dạng raster khi engine cần một path có thể chỉnh sửa.

## Sử dụng tham chiếu

Khi provider hỗ trợ, chỉ dùng các tham chiếu đã được phê duyệt của dự án làm định hướng style. Mô tả các đặc điểm cần giữ (tính chất nét vẽ, sự tiết chế bảng màu, thứ bậc collage, đổ bóng) và các đặc điểm cần tránh. Không được yêu cầu một bản sao chính xác, một bố cục gần như trùng lặp hoặc một nhân vật độc quyền dễ nhận diện.

## Kỷ luật biến thể

- Bắt đầu với một ứng viên cho mỗi brief.
- Xem xét nó so với brief và Reference Board trước khi tạo thêm cái khác.
- Mỗi lần lặp chỉ thay đổi một biến có ý nghĩa (tư thế, silhouette, khung cắt, đổ bóng, bảng màu hoặc nền).
- Ghi lại phiên bản được chọn và lý do loại bỏ.
- Không được chạy hàng loạt lượt tạo ảnh mang tính thử nghiệm hoặc các lệnh gọi trả phí khi chưa được phê duyệt.

## Bàn giao prompt bắt buộc

Lưu prompt cuối cùng hoặc một tham chiếu prompt ngắn gọn vào `brief_id_or_prompt_ref` trong asset manifest. Giữ lại job ID của provider hoặc metadata tạo ảnh khi có và phù hợp.
