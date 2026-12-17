NHIỆM VỤ: Viết visual brief cho từng cảnh của video "{{topic}}" (định dạng {{format}}, khung {{frame}}).

## Phong cách cố định của kênh
- Premium Editorial Cutout + Hand-drawn trên nền trắng.
- Ảnh tư liệu/cutout cho người thật, địa điểm, sản phẩm, sự kiện có thật (không được tạo ảnh tư liệu giả).
- Minh hoạ editorial 2D cho khái niệm, ẩn dụ; nhân vật không định danh dùng nhân vật vẽ tay kiểu Open Peeps.
- SVG vẽ tay cho bản đồ, mũi tên, sơ đồ, chú thích.
- Không chèn chữ vào ảnh; chữ là layer riêng.
- Mỗi cảnh: 1 hình chính + 0–2 yếu tố phụ. Không mô tả chi tiết trang trí.

## Visual recipe được phép
{{recipes}}

## Beat sheet
```json
{{beatSheet}}
```

## Định dạng đầu ra
Markdown tiếng Việt, mỗi cảnh một mục:

### SCxx — (tóm tắt 3–6 từ)
- **Hình chính:** … (loại: cutout tư liệu | minh hoạ 2D | SVG vẽ tay | nhân vật)
- **Yếu tố phụ:** … (tối đa 2, hoặc "không")
- **Chuyển động gợi ý:** vẽ dần / hiện ra / viết tay … theo nhịp lời dẫn
- **Recipe gợi ý:** id trong danh sách trên
- **Lưu ý:** nguồn ảnh tư liệu cần tìm (nếu là người/sự kiện thật), hoặc "không"

Không thêm cảnh mới, không đổi sceneId, không viết lại lời dẫn.
