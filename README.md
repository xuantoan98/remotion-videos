# Claude Explainer Video Kit v0.5.3

Một hệ thống đơn giản, ưu tiên template, để tạo video explainer tiếng Việt từ **một chủ đề + một phong cách hình ảnh tùy chọn**. Art Direction mặc định: Premium Editorial Cutout + Hand-drawn (cắt ghép biên tập cao cấp + nét vẽ tay), được sản xuất bằng cách kết hợp cutout tư liệu, minh họa editorial 2D và chú thích SVG.

## Cách dùng

1. Mở Claude Code trong thư mục dự án.
2. Gửi một yêu cầu duy nhất:

```text
/explainer-video Thuế Mỹ ảnh hưởng đến Việt Nam như thế nào? | Premium Editorial Cutout + Hand-drawn
```

3. Claude tạo job, nghiên cứu, viết lời dẫn (narration), tạo storyboard nhiều layer, sản xuất các asset hình ảnh khả dụng, kiểm tra (validate) và render `jobs/<slug>/delivery/final.mp4`.

Bạn không cần chạy các prompt plan/produce/review riêng biệt. Claude tự chạy các giai đoạn đó bên trong.

## Các lệnh đơn giản

Thông thường Claude tự chạy các lệnh này.

```bash
node scripts/create-job.mjs "<topic>" --style "<style>"
node scripts/validate-storyboard.mjs jobs/<slug>/storyboard/video.json
node scripts/validate-assets.mjs <slug>
node scripts/render-video.mjs <slug>
```

## Thử nghiệm hình ảnh (tùy chọn)

`docs/visual-art-pilot-test.md` chỉ dùng để thử nghiệm một phong cách hình ảnh/provider mới. Không bắt buộc cho mọi chủ đề.

## Kiểm tra asset

Cổng kiểm tra preview mặc định chỉ kiểm tra những gì thực sự chặn render: đường dẫn cục bộ an toàn, các file được tham chiếu tồn tại và không rỗng, và asset không bị đánh dấu rõ ràng là rejected/prohibited. Metadata manifest chưa đầy đủ hoặc review hình ảnh đang chờ chỉ là cảnh báo, không phải yếu tố chặn. Chỉ dùng `--strict` cho một đợt kiểm định production riêng.

```bash
node scripts/validate-assets.mjs <slug> --strict
```

## Nâng cấp bản mirror của engine

Phiên bản này cập nhật `engine/src/`. Sau khi gộp file ZIP vào dự án hiện có, hãy đồng bộ engine chuẩn (canonical) vào runtime Remotion một lần:

```bash
node scripts/sync-engine.mjs
node scripts/sync-engine.mjs --apply
```

Script đồng bộ sẽ sao lưu các file `src/` bị thay thế trước khi sao chép.

## Voiceover và đồng bộ

Ứng dụng Python VieNeu và model được giữ nguyên. Để có video hoàn chỉnh với voiceover đồng bộ, hãy khởi động dịch vụ VieNeu cục bộ hiện có, rồi chạy:

```bash
node scripts/generate-voiceover.mjs <slug>
node scripts/render-video.mjs <slug> --prepare-only
node scripts/render-video.mjs <slug>
```

Trình tạo sẽ tạo một file WAV cho mỗi scene từ `scenes[].narration`, đo thời lượng thực tế của từng file và ghi vào storyboard. Remotion dùng các thời lượng đo được này làm ranh giới scene và co giãn thời gian của các layer bên trong từng scene. Điều này ngăn sai lệch thời gian tích lũy dần về cuối video.

Giữ lời dẫn của mỗi scene ở một nhịp ý nghĩa ngắn (tốt nhất một hoặc hai câu, khoảng 5–15 giây). Script có thể tiếp tục từ các đoạn đã tạo; dùng `--force` để tạo lại toàn bộ. Các job cũ dùng một track duy nhất `voiceover.wav`/`.mp3` vẫn được hỗ trợ kèm cảnh báo, nhưng có thể bị lệch vì ranh giới scene chỉ là ước lượng. Nếu không có audio, hãy render một bản preview không tiếng.

## Kiến trúc cố định

- `engine/src/`: Remotion engine tái sử dụng, được bảo vệ.
- `config/`: channel profile và các template/action đã đăng ký.
- `.claude/skills/explainer-video/`: bộ điều phối sản xuất một lượt (one-pass).
- `.claude/skills/explainer-visual-art/`: quy trình hình ảnh/asset nội bộ.
- `.claude/skills/explainer-thumbnail/`: tạo thumbnail (tùy chọn) để xuất bản.
- `jobs/<slug>/`: nội dung và các file media thực tế cho một video.
- `assets/reference-board/`: chỉ là tham chiếu phong cách; không phải asset production.

Không được sửa Core Engine cho một hình ảnh riêng của chủ đề.

## Tạo thumbnail để xuất bản lên mạng xã hội

Sau khi một job video hoàn tất, dùng:

```text
/explainer-thumbnail <job-slug> youtube
```

Với ảnh bìa Shorts dọc, dùng `shorts`. Skill sẽ nghiên cứu job đã hoàn tất, tạo ba concept thumbnail khác biệt và xuất các biến thể khả dụng. Các file ảnh thực tế cần có một provider tạo ảnh hoặc thiết kế khả dụng với Claude Code; nếu không có, skill sẽ xuất các design brief/prompt và báo cáo trung thực về giới hạn này.

## Đồng bộ audio (v0.5.3)

Tạo một file WAV cho mỗi scene bằng `node scripts/generate-voiceover.mjs <slug>`, sau đó render bằng `node scripts/render-video.mjs <slug>`. Giờ đây, thời lượng đo được của các đoạn, chứ không phải thời lượng scene do Claude ước tính, quyết định timeline cuối cùng.
