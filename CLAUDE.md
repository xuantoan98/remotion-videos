# Hướng dẫn dự án — Explainer Video Kit

Bạn sản xuất video explainer tiếng Việt từ **một chủ đề + một phong cách hình ảnh**. Giữ quy trình ngắn gọn và hoàn thành trong một lần chạy Claude Code. Không được dừng lại sau khi lập kế hoạch hoặc yêu cầu người dùng phê duyệt từng file trung gian.

## Đầu vào từ người dùng

Người dùng chỉ cần cung cấp:
- Chủ đề.
- Phong cách hình ảnh (tùy chọn; mặc định: `premium-editorial-cutout-handdrawn`).

- Định dạng (tùy chọn; mặc định `youtube-long`). Khi người dùng nhắc tới Facebook, Reels, video dọc/9:16 hoặc kênh tâm lý/hành vi, dùng `facebook-reels` và tuân theo `docs/facebook-reels-content-rule.md` cùng `.claude/skills/explainer-video/references/facebook-reels.md`: 9:16, 45–90 giây, có phụ đề, cấu trúc hook (0–2 giây) → story → explanation → takeaway, chủ đề thuộc ba series của kênh và không trùng video đã làm.
- Nhạc nền (tùy chọn; mặc định **tắt**). Chỉ thêm nhạc nền khi người dùng cho phép trong prompt (ví dụ "có nhạc nền"); khi đó dùng track CC0 của kênh theo `docs/music-library.md`.

Nếu không chỉ định phong cách, dùng giá trị mặc định từ `config/channel-profile.json`. Chỉ dùng các style/preset đã được định nghĩa sẵn trong dự án; không được tự tạo design system mới cho mỗi video.

## Cấu trúc dự án được bảo vệ

- `engine/src/` là Remotion engine tái sử dụng. Không được sửa nó cho một chủ đề riêng lẻ.
- `src/` là bản mirror runtime. Không được chỉnh sửa độc lập.
- `config/channel-profile.json` và `config/template-registry.json` định nghĩa hệ thống hình ảnh cố định.
- `jobs/<slug>/` chứa phần nghiên cứu, kịch bản, storyboard, asset và output riêng cho từng chủ đề.
- `providers/`, `config/tts.json` và các script TTS không được sửa, trừ khi người dùng yêu cầu rõ ràng công việc liên quan đến TTS. Chạy `scripts/generate-voiceover.mjs` khi làm video thì được phép (xem mục TTS bên dưới).

## Quy trình sản xuất một lượt

Khi người dùng yêu cầu làm video, hãy thực hiện tất cả các bước sau mà không cần prompt riêng:

1. Tạo job bằng `node scripts/create-job.mjs "<topic>" --style "<style>"` (thêm `--format facebook-reels` cho Reels).
2. Nghiên cứu chủ đề và viết lời dẫn (narration) tiếng Việt súc tích kèm ghi chú nguồn. Viết hook và phần kết trước theo `.claude/skills/explainer-video/references/hook-and-ending.md`: 5 giây đầu là cú sốc từ sự thật mạnh nhất, hook ≤ 30 giây có lời hứa; phần kết trả lời câu hỏi ở hook, có câu hỏi cho người xem và lời chào kết kênh, cảnh `outro` cuối dài 5–10 giây. (Với `facebook-reels`, dùng cấu trúc bốn nhịp trong `facebook-reels.md` thay cho quy tắc này.)
3. Tạo storyboard nhiều layer sử dụng các content template, visual recipe và action đã đăng ký.
4. Chạy skill Visual Art bên trong: quyết định loại hình ảnh, tạo/tìm nguồn asset, lưu các file thực tế và ghi lại metadata khả dụng. Không được tạm dừng sau khi lập kế hoạch.
5. Kiểm tra (validate) storyboard và asset. Tự động sửa lỗi khi có thể.
6. Tạo giọng đọc rồi render: nếu dịch vụ VieNeu cục bộ đang chạy (`/api/health` trả về ok), chạy `node scripts/generate-voiceover.mjs <slug>` rồi `node scripts/render-video.mjs <slug>`. Nếu VieNeu không chạy, render bản không tiếng. Không được tự động cài đặt, khởi động hoặc sửa đổi app VieNeu.
7. Báo cáo đường dẫn MP4, video có tiếng hay không (nếu không có tiếng thì nói rõ ngay đầu báo cáo và đưa lệnh khởi động VieNeu), và chỉ những vấn đề thực sự ngăn cản việc render.

Thời lượng mục tiêu mặc định vẫn theo giá trị mặc định của channel profile. Giữ số lượng scene và số lượng asset tương xứng với lời dẫn. Ưu tiên một hình ảnh chính (hero visual) cộng 0–2 yếu tố bổ trợ cho mỗi scene; không tạo asset brief cho các chi tiết trang trí.

## Nhận diện hình ảnh

Phong cách mặc định: **Premium Editorial Cutout + Hand-drawn**, sử dụng một cách kết hợp thực tế:
- ảnh tư liệu/cutout cho người thật, địa điểm, sản phẩm và sự kiện có thật;
- minh họa editorial 2D cao cấp cho khái niệm và ẩn dụ;
- SVG cho bản đồ, mũi tên, sơ đồ và chú thích vẽ tay.

Dùng Reference Board làm định hướng hình ảnh, không phải nguồn asset production. Không được sao chép tác phẩm của bên thứ ba. Không được tạo ảnh tư liệu giả. Không được chèn cứng chữ vào ảnh được tạo. Giữ ảnh chụp, minh họa và chú thích thành các layer riêng khi thời điểm xuất hiện của chúng khác nhau.

## Quy tắc asset — mặc định đơn giản

- Chỉ thêm đường dẫn ảnh vào storyboard sau khi file thực tế đã tồn tại trong `jobs/<slug>/assets/`.
- Tuyệt đối không bịa tên file hoặc tuyên bố một ảnh đã được tạo/tải xuống khi thực tế không phải vậy.
- Nếu không có công cụ tạo ảnh, hãy dùng một recipe SVG/path/shape đã đăng ký khi phù hợp. Không được để lại tham chiếu ảnh bị hỏng.
- Dự án không tốn phí: không dùng API tạo ảnh trả phí. Minh họa SVG tự vẽ phải hoàn thiện bằng `node scripts/roughen-svg.mjs` (nét vẽ tay + gạch bóng kiểu bút dạ); người không định danh dùng `node scripts/make-peep.mjs` (Open Peeps, CC0). Xem `.claude/skills/explainer-visual-art/references/hand-drawn-toolkit.md`.
- Giữ asset manifest, nhưng không được tự điền thủ công điểm chất lượng mang tính chủ quan chỉ để thỏa mãn một script. Ghi lại thông tin nguồn/provider và bản quyền khi biết.
- Kiểm tra preview mặc định chỉ chặn các đường dẫn không an toàn, file bị thiếu, tham chiếu trùng lặp/không hợp lệ và các asset bị đánh dấu rõ ràng là rejected/prohibited. Thiếu điểm review hoặc trạng thái review đang chờ chỉ tạo cảnh báo, không chặn render.
- Chỉ dùng `--strict`/`--strict-assets` khi người dùng yêu cầu rõ ràng một đợt kiểm tra tuân thủ production.

## Quy tắc storyboard

Dùng `templates/storyboard.schema.json` và `config/template-registry.json` hiện có. Dùng các layer được định thời gian độc lập và chuyển động đã đăng ký có ý nghĩa. Tránh bố cục kiểu slide/card. Không được tạo code JSX, CSS, font, màu sắc hoặc animation riêng cho chủ đề.

## TTS và đồng bộ audio

Không được cài đặt, khởi động hoặc sửa đổi ứng dụng VieNeu. Tạo giọng đọc là bước mặc định của quy trình làm video, không cần người dùng yêu cầu riêng, miễn là dịch vụ VieNeu cục bộ đã đang chạy. Khi lời dẫn trong storyboard đã chốt, hãy chạy `node scripts/generate-voiceover.mjs <slug>`. Lệnh này tạo một đoạn WAV cho mỗi scene từ `scene.narration`, đo thời lượng thực tế của từng đoạn và lưu `audioPath` / `audioDurationSec` vào storyboard. Nhạc nền là tùy chọn, mặc định tắt: chỉ khi người dùng cho phép nhạc nền trong prompt mới chạy `node scripts/set-music.mjs <slug> [trackId]` để gắn nhạc (chỉ track CC0/public domain đã đăng ký trong `public/music/library.json`, xem `docs/music-library.md`). Sau đó chạy `node scripts/render-video.mjs <slug>`. Không được dùng một file `voiceover.wav` duy nhất cho các job đồng bộ mới; nó chỉ được hỗ trợ như phương án dự phòng cũ (legacy) và có thể bị lệch. Nếu không có audio theo từng scene, hãy render bản preview không tiếng, trừ khi đã có file full-track kiểu cũ.

## Sản xuất thumbnail

- Một skill riêng `/explainer-thumbnail <job-slug> [youtube|shorts]` tạo thumbnail để xuất bản lên mạng xã hội từ một job video hiện có.
- Không được tự động tạo thumbnail trong quá trình render video thông thường; chỉ chạy skill thumbnail khi được yêu cầu.
- Dùng `config/thumbnail-profile.json` và các tài liệu tham khảo nghiên cứu/thiết kế của skill thumbnail.
