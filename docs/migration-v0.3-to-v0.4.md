# Chuyển đổi — v0.3.0 lên v0.4.0

Đây là bản nâng cấp visual engine và định dạng storyboard. Đây không phải bản nâng cấp TTS.

## Những gì thay đổi

- Dữ liệu scene cũ dùng `motionPreset` + `content` và render các component dạng slide cố định.
- Dữ liệu scene mới dùng `visualRecipe` + `layers` với vị trí, thời gian độc lập và các action đã được phê duyệt.
- Composition ID `ExplainerVideo` và quy trình voiceover một file vẫn được giữ nguyên.

Storyboard cũ không thể chuyển đổi an toàn chỉ bằng cách đổi tên trường. Các đối tượng `content` cũ cần được biên soạn lại thành các layer có định thời để mỗi ý được thể hiện bằng cutout, path, shape và chữ ngắn.

## Các bước nâng cấp

1. Sao lưu dự án hiện tại và toàn bộ thư mục `jobs/<slug>/`.
2. Sao chép các file của kit v0.4.0 vào thư mục gốc dự án. Không được ghi đè một cách mù quáng lên các file không liên quan của dự án.
3. Xem trước các thay đổi của runtime engine:

   ```bash
   node scripts/sync-engine.mjs
   ```

4. Áp dụng bản cập nhật engine sau khi xem lại danh sách file:

   ```bash
   node scripts/sync-engine.mjs --apply
   ```

   Các file bị thay đổi trong `src/` được sao lưu tại `.engine-backup/pre-whiteboard-v0.4.0/src/`.

5. Tạo một job thử nghiệm mới theo cấu trúc mới:

   ```bash
   node scripts/create-job.mjs "Whiteboard motion test"
   ```

6. Yêu cầu Claude soạn một storyboard nhiều layer ngắn và ít nhất một asset cutout. Kiểm tra (validate) nó:

   ```bash
   node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
   ```

7. Render trước một bản preview chuyển động không tiếng:

   ```bash
   node scripts/render-video.mjs <slug> --allow-silent
   ```

8. Xem lại các path draw-on, con trỏ bàn tay di chuyển, hiệu ứng hiện chữ viết tay, hiệu ứng xuất hiện độc lập của cutout và nhịp độ. Chỉ sau đó mới tạo/dùng voiceover và render video hoàn chỉnh.

## Ranh giới TTS

Giữ nguyên `config/tts.json`, `providers/vieneu/`, `providers/tts/` và các script TTS hiện có. Gói v0.4.0 không thay đổi source TTS, adapter hay cơ chế audio một-file-cho-mỗi-video.

## Ghi chú về font

Renderer tham chiếu một font stack viết tay (`Kalam`, sau đó là các font dự phòng cục bộ), nhưng gói này không kèm file font. Để render nhất quán giữa các máy, hãy thêm một font viết tay có giấy phép hợp lệ vào dự án Remotion và đăng ký nó cục bộ. Không được phụ thuộc vào một font chỉ tình cờ được cài trên một máy.
