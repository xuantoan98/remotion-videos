# Thư viện nhạc nền

Nhạc nền là một lớp âm thanh dùng chung của kênh. Engine phát nhạc lặp suốt video, tự hạ nhỏ khi giọng đọc phát (ducking), lên lại ở khoảng nghỉ và đoạn kết, đồng thời có fade in và fade out. Dữ liệu cấu hình nằm ở `project.music` trong storyboard.

## Quy tắc giấy phép (bắt buộc)

- Chỉ nhận track **CC0 1.0** hoặc **public domain**. Giấy phép phải được kiểm tra trực tiếp trên trang nguồn, không dựa vào trang tổng hợp hay bản sao.
- Không dùng nhạc có bản quyền, nhạc "royalty-free" không rõ giấy phép (ví dụ Pixabay License), nhạc CC BY-NC/ND, hay nhạc AI ở gói miễn phí hoặc trả phí.
- Mỗi track phải có một bản ghi trong `public/music/library.json`, gồm các trường:
  - `id`, `file`, `title`, `artist`
  - `source_url`: trang của track
  - `license` (`CC0-1.0` hoặc `public-domain`) và `license_url`
  - `checked_at`: ngày kiểm tra giấy phép
  - `notes`: các vấn đề đã biết, ví dụ từng bị Content ID gắn cờ nhầm
- `validate-storyboard.mjs` sẽ báo lỗi nếu `project.music` trỏ tới track chưa đăng ký, sai giấy phép hoặc thiếu nguồn.
- Một số track CC0 vẫn có thể bị hệ thống nhận diện bản quyền gắn cờ nhầm. Không dùng track đã có báo cáo như vậy. Nếu Facebook gắn cờ, hãy khiếu nại và đính kèm `source_url`.

## Dùng cho video

Nhạc nền là **tùy chọn, mặc định tắt**. Chỉ gắn khi người dùng cho phép trong prompt (ví dụ "có nhạc nền"). `default_track_by_format` chỉ quy định *track nào* được dùng khi nhạc đã được cho phép, không có nghĩa là tự động thêm nhạc.

1. Chốt storyboard và tạo giọng đọc như bình thường.
2. Chạy `node scripts/set-music.mjs <slug> [trackId]`. Nếu không chỉ định track, script dùng `config/channel-profile.json → music.default_track_by_format`.
3. Chạy `node scripts/render-video.mjs <slug>`.

Mức âm lượng mặc định:
- 0,18 ở khoảng nghỉ.
- 0,06 khi có giọng đọc.
- Fade in 1 giây, fade out 1,5 giây.

Chỉ chỉnh từng video bằng `--volume` hoặc `--duck` khi nghe thử thấy cần. Để bỏ nhạc, chạy `--remove`.

**Lưu ý:** chạy lại `build-storyboard.mjs` của một job sẽ ghi đè `video.json`, nên phải chạy lại `set-music` sau đó.

## Bản sắc âm thanh

Kênh chỉ nên dùng 2–3 track cố định cho mọi video cùng định dạng, để giữ trải nghiệm xem đồng nhất. Chỉ thêm track mới khi có lý do rõ ràng.
