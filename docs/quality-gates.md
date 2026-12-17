# Quality Gates — Ưu tiên preview thực tế

Các bước kiểm tra này hỗ trợ cho lần render đầu tiên nhanh chóng. Không được biến mọi ghi chú chất lượng thành yếu tố chặn render.

## A. Nghiên cứu và tính xác thực
- [ ] Các khẳng định quan trọng về sự kiện được hỗ trợ bởi nguồn đáng tin cậy hoặc được gắn nhãn là phân tích/dự báo.
- [ ] Số liệu có đơn vị, giai đoạn và bối cảnh.
- [ ] Không được bịa đặt sự kiện, trích dẫn hoặc nguồn tham khảo.

## B. Kịch bản
- [ ] Phần mở đầu cho người xem một lý do rõ ràng để xem tiếp: 5 giây đầu là tương phản/hệ quả/nghịch lý từ sự thật mạnh nhất (có nguồn), hook ≤ 30 giây và có lời hứa (xem `.claude/skills/explainer-video/references/hook-and-ending.md`).
- [ ] Phần kết trả lời đúng câu hỏi ở hook, có ẩn dụ cuối, câu hỏi cho người xem và lời chào kết kênh; cảnh `outro` cuối dài 5–10 giây.
- [ ] Lời thuyết minh là tiếng Việt tự nhiên và trả lời câu hỏi trọng tâm.
- [ ] Chữ trên màn hình ngắn gọn.

## C. Storyboard
- [ ] Content template, visual recipe, loại layer và action đều có trong registry.
- [ ] Các layer có ID duy nhất, thời gian hợp lệ và vị trí trên canvas hợp lệ.
- [ ] Đường dẫn ảnh là cục bộ và trỏ tới file có thật.
- [ ] Các scene dùng chuyển động có ý nghĩa; tránh một chuỗi slide tĩnh.

## D. Chất lượng hình ảnh
- [ ] Tuân theo style của kênh và Reference Board.
- [ ] Dùng một hero visual và chỉ những yếu tố hỗ trợ hữu ích.
- [ ] Giữ ảnh tư liệu đúng sự thật và gắn nhãn các concept được tạo bằng AI là minh họa.
- [ ] Tránh các lỗi ảnh dễ thấy, cutout bị lỗi, clip-art chung chung và lưới slide/card.

## E. Kiểm tra asset — preview
- [ ] `node scripts/validate-assets.mjs <slug>` chạy thành công.
- [ ] Mọi file ảnh được tham chiếu đều tồn tại trong `jobs/<slug>/assets/`.
- [ ] Không tham chiếu đường dẫn không an toàn hoặc asset bị đánh dấu rõ ràng là bị cấm/bị từ chối.
- [ ] Thiếu metadata về nguồn, bản quyền hoặc review được báo cáo dưới dạng cảnh báo, không phải yếu tố chặn preview.

Kiểm tra nghiêm ngặt (strict audit) tùy chọn trước khi phát hành:

```bash
node scripts/validate-assets.mjs <slug> --strict
```

Chế độ strict yêu cầu có dòng trong manifest, trạng thái đã duyệt (approved), điểm chất lượng 90–100 và metadata nguồn/bản quyền đầy đủ. Không được bịa điểm số hoặc phê duyệt giấy phép để vượt qua bước này.

## F. Render
- [ ] File MP4 tồn tại và phát được.
- [ ] Không có ảnh bị thiếu, frame trống hoặc media bị hỏng.
- [ ] Chuyển động hình ảnh bám theo lời thuyết minh và không chỉ đơn thuần là fade-in cho mọi scene.
- [ ] Nếu không có voiceover, đánh dấu đầu ra là bản preview không tiếng.

Nên có người review hình ảnh trước khi phát hành, nhưng việc đó không được ngăn việc render bản preview cục bộ.
