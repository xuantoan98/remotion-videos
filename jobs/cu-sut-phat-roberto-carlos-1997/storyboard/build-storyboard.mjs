// Nguồn duy nhất của kịch bản + storyboard. Chạy: node jobs/<slug>/storyboard/build-storyboard.mjs
// Ghi video.json (cho giọng đọc + Remotion), script/voiceover.md, script/voiceover.txt và storyboard/shot-list.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const job = path.dirname(here);

// Tên riêng viết đúng dạng gốc; cách phát âm nằm ở audio/make-voice.py.
const DISPLAY = [['xăng-ti-mét', 'cm'], ['niu-tơn', 'newton']];
const display = (s) => DISPLAY.reduce((a, [x, y]) => a.replaceAll(x, y), s);

// Mỗi câu: [lời đọc, nghỉ sau (giây), nhịp đọc (1 = bình thường, nhỏ hơn = chậm, nhấn)]
const S = 0.92; // câu nhấn
const Q = 1.05; // câu dồn
/** id, chương, tiêu đề, mục đích, hình ảnh, chuyển động, dữ liệu, nguồn, đệm đầu cảnh (giây), lời đọc */
const SHOTS = [
  ['hook', 'Mở đầu', 'Khung hình vô lý', 'Đặt người xem vào giữa cú sút, dừng đúng lúc bóng đang bay ra ngoài.', 'Sân đêm 3D từ sau lưng người sút. Khung ngắm bám quả bóng, đường kéo thẳng chỉ ra ngoài cột.', 'Bóng bay, đóng băng, từng chi tiết được khoanh; rồi bóng cua vào lưới, nhạc bật lên.', 'Đường bay từ remotion/model.ts (minh họa).', 'S1 S3 S4 S9', 0.9, [
    ['Dừng lại. Ngay khung hình này.', 0.45, S],
    ['Ba mươi lăm mét. Bốn người dựng hàng rào. Và quả bóng, đang bay ra ngoài.', 0.35],
    ['Cậu bé nhặt bóng, đứng tận ngoài khung thành, đã cúi đầu né.', 0.25],
    ['Thủ môn Barthez thì đứng im. Ông tin chắc, quả này hỏng rồi.', 0.55],
    ['Và rồi, chuyện vô lý xảy ra.', 1.5, S],
    ['Quả bóng bẻ lái, sượt mép trong cột dọc, và nằm gọn trong lưới.', 0.8]]],
  ['quote', 'Mở đầu', 'Ai biết?', 'Nâng độ bí ẩn: người trong cuộc cũng không giải thích được.', 'Câu trích lớn, chữ hiện theo giọng; ba dấu gạch loại dần những người "không biết".', 'Chữ gõ vào theo nhịp, nhạc rút xuống rồi tắt hẳn trước câu chốt.', 'Trích ESPN 2017 (lược dịch).', 'S4', 0.3, [
    ['Hai mươi năm sau, người ta hỏi chính người sút: ông làm thế nào vậy?', 0.25],
    ['Roberto Carlos trả lời: đến hôm nay, tôi cũng không biết.', 0.75, S],
    ['Ơ kìa. Người sút không biết. Thủ môn không hiểu. Vậy thì, ai biết?', 0.8],
    ['Vật lý biết.', 0.9, S]]],
  ['promise', 'Mở đầu', 'Lời hứa: năm bằng chứng', 'Nói rõ người xem sẽ nhận được gì và cài cú lật cuối video.', 'Hồ sơ mở ra với năm ô bằng chứng; ô cuối bị che.', 'Năm ô lật lần lượt; ô thứ năm nhấp nháy dấu niêm phong.', '', '', 0.3, [
    ['Đa số chúng ta xem xong chỉ buột miệng: trời ơi, sút xoáy ghê thật!', 0.35],
    ['Nhưng xoáy, mới chỉ là lớp vỏ bên ngoài.', 0.4, S],
    ['Hôm nay, ta mở lại hồ sơ này, và lật từng bằng chứng một. Cú chạm. Không khí. Khoảng cách. Đôi mắt.', 0.35],
    ['Còn bằng chứng thứ năm, nằm trong chính lời kể của người sút. Nghe xong, có thể bạn sẽ nhìn bàn thắng này khác hẳn.', 0.7]]],

  ['context', 'Hiện trường', 'Lyon, 3/6/1997', 'Đặt bối cảnh thật, ngắn.', 'Máy quay bay qua khán đài xuống điểm đá phạt.', 'Chữ ngày giờ đóng dấu; điểm đặt bóng sáng lên.', 'Ngày, sân, phút 21.', 'S3 S4 S7', 0.3, [
    ['Hiện trường: thành phố Lyon, nước Pháp. Mùng ba tháng sáu, năm một chín chín bảy.', 0.3],
    ['Phút hai mươi mốt, Brazil được hưởng đá phạt. Nhưng nhìn vị trí này đi. Xa kinh khủng.', 0.4]]],
  ['distance', 'Hiện trường', 'Xa bao nhiêu?', 'Trung thực về dữ kiện, và làm con số 35 m trở nên dễ hình dung.', 'Ba thước đo trên sân; ba chiếc xe buýt đỗ nối đuôi lấp đầy khoảng cách.', 'Thước chạy ra, xe buýt lần lượt thả xuống sân.', '30 m, khoảng 35 m, 36,6 m; xe buýt 12 m.', 'S1 S2 S8', 0.3, [
    ['Xa bao nhiêu thì đến sách báo cũng cãi nhau: từ ba mươi, tới gần ba mươi bảy mét.', 0.25],
    ['Ta lấy ba mươi lăm mét, con số mà một nhóm nhà vật lý đã dùng khi bàn về chính cú sút này.', 0.35],
    ['Hình dung thế này nhé: ba chiếc xe buýt, đỗ nối đuôi nhau.', 0.6]]],
  ['setup', 'Hiện trường', 'Mười tám bước', 'Gom chi tiết hiện trường thành bằng chứng, tạo hồi hộp trước cú sút.', 'Hàng rào, điểm đặt bóng, đường lấy đà; mỗi chi tiết có nhãn viền sáng.', 'Nhãn bật ra đúng từ; dấu chân đếm tới 18; nhịp trống dồn khi chạy đà.', 'Số người, số bước.', 'S1 S3', 0.3, [
    ['Bóng đặt hơi chếch phải. Trước mặt là hàng rào bốn người, có cả Zidane.', 0.3],
    ['Còn Roberto Carlos thì, lùi. Lùi nữa. Lùi mười tám bước, tới tận vòng tròn giữa sân.', 0.45, S],
    ['Thử hỏi, có ai lấy đà sút phạt, mà như chuẩn bị chạy nước rút thế không?', 0.4],
    ['Rồi ông lao lên. Và vung chân trái.', 0.9, Q]]],
  ['gap', 'Hiện trường', 'Ba mét không ai giải thích được', 'Biến bí ẩn thành một con số cụ thể.', 'Nhìn từ trên: đường đáng lẽ phải đi và đường đã đi.', 'Hai đường tách nhau; khoảng trống được khoanh đỏ.', 'Mô hình: lệch 3,13 m; đường thẳng trượt cột 2,97 m.', 'S2', 0.3, [
    ['Cứ theo hướng lúc rời chân, quả bóng phải tới đây. Ra ngoài, cách cột dọc gần ba mét.', 0.35],
    ['Nhưng nó lại tới đây.', 0.7, S],
    ['Hơn ba mét chênh lệch, mà không một ai chạm vào bóng. Vậy cái gì đã kéo nó?', 0.8]]],

  ['contact', 'Bằng chứng 1: Cú chạm', 'Quẹt lệch tâm', 'Nguyên nhân đầu tiên: lực đặt lệch tâm sinh ra độ xoáy.', 'Cận cảnh bàn chân và quả bóng nhìn từ trên; so với cánh cửa và bản lề.', 'So hai cú chạm: giữa tâm và lệch tâm; cánh cửa ì ra rồi quay vèo.', 'Hơn 10 vòng/giây là ước tính trong nguồn; khoảng 16 vòng là phép tính của mô hình.', 'S1 S3', 2.1, [
    ['Tua chậm lại, đúng khoảnh khắc bàn chân gặp quả bóng.', 0.3],
    ['Nếu đá trúng chính giữa, toàn bộ lực dồn vào việc đẩy. Bóng lao thẳng, gần như không xoay.', 0.3],
    ['Nhưng Roberto Carlos dùng má ngoài chân trái, quẹt lệch sang nửa bên phải.', 0.4],
    ['Lệch đi thì sao? Bạn thử mở một cánh cửa mà xem. Đẩy sát bản lề, cửa ì ra. Đẩy ở mép ngoài, cửa quay vèo.', 0.4],
    ['Quả bóng cũng vậy. Lực đặt lệch tâm, nên nó vừa lao đi, vừa quay tít.', 0.35],
    ['Nhanh cỡ nào? Các nhà nghiên cứu ước tính, hơn mười vòng, mỗi giây.', 0.35, S],
    ['Nghĩa là từ chân tới lưới, nó kịp quay khoảng mười sáu vòng. Mắt nào theo cho kịp!', 0.9]]],

  ['airflow', 'Bằng chứng 2: Không khí', 'Bàn tay vô hình', 'Nguyên nhân thứ hai: bóng xoay hất không khí, không khí đẩy lại.', 'Bóng lớn giữa dòng khí phát sáng; thuyền và mái chèo; công thức lực Magnus.', 'Hạt khí chạy nhanh bên trái, bị ghì bên phải; vệt khí lệch; mũi tên lực bật ra.', 'Sơ đồ định tính. Lực tỉ lệ với tốc độ xoay nhân tốc độ bay.', 'S1 S2 S10', 2.1, [
    ['Nhưng khoan. Xoay thì xoay, việc gì nó phải rẽ?', 0.45],
    ['Vì nếu không có không khí, thì dù quay tít cỡ nào, bóng cũng không rẽ ngang lấy một phân.', 0.35],
    ['Tức là thủ phạm không nằm trong quả bóng. Nó nằm ngay xung quanh.', 0.5, S],
    ['Hãy bay cùng quả bóng, và nhìn từ trên xuống.', 0.2],
    ['Bên trái, mặt bóng quay xuôi theo dòng khí, nên khí lướt qua nhanh hơn. Bên phải, mặt bóng quay ngược, khí bị ghì lại.', 0.3],
    ['Hai bên không còn cân nhau. Luồng khí phía sau bị hất lệch, sang phải.', 0.35],
    ['Mà ngồi trên thuyền, bạn quạt nước sang phải, thì thuyền dạt sang đâu? Sang trái.', 0.4],
    ['Bóng hất không khí sang phải, không khí đẩy bóng sang trái. Đó là hiệu ứng Magnus.', 0.45, S]]],
  ['formula', 'Bằng chứng 2: Không khí', 'Công thức và phép thử', 'Cho thấy công thức nói gì: đổi nguyên nhân thì kết quả đổi theo.', 'Công thức lớn ở trên, sân nhìn từ trên ở dưới, thanh trượt độ xoáy.', 'Thanh xoáy chạy 0, một nửa, đủ; ba quả bóng tới ba chỗ khác nhau.', 'Mô hình: xoáy 0 lệch cột 2,97 m; một nửa lệch 1,40 m; đủ thì vào.', 'S2', 0.3, [
    ['Viết gọn lại thì nó thế này. Lực đẩy ngang, tỉ lệ với tốc độ xoay, nhân tốc độ bay.', 0.35],
    ['Công thức này nói gì? Thử vặn từng con số nhé.', 0.3],
    ['Cho độ xoáy bằng không. Nhân với không, lực biến mất. Bóng ra ngoài.', 0.35],
    ['Cho xoáy một nửa. Bóng có cong đấy, nhưng vẫn ra ngoài.', 0.35],
    ['Trả lại đủ độ xoáy. Bàn thắng.', 0.7, S]]],
  ['real', 'Bằng chứng 2: Không khí', 'Ngoài đời thật', 'Dẫn chứng có thật: đập Gordon, tàu E-Ship 1, Quang Hải ở Thường Châu.', 'Ba hoạt cảnh: đập nước, con tàu với trụ quay, sân tuyết Thường Châu.', 'Bóng rổ rơi rồi lao vút ra xa; trụ quay đẩy tàu; vệt cong vàng trong tuyết.', 'Đập 126,5 m (2015); tàu có 4 trụ quay; 27/1/2018, phút 41.', 'S10 S11 S12 S13', 0.3, [
    ['Nghe như chuyện trên giấy? Vậy ra ngoài đời mà xem.', 0.35],
    ['Năm hai nghìn không trăm mười lăm, từ đỉnh một con đập ở Úc, cao hơn một trăm hai mươi mét, người ta thả một quả bóng rổ, và vặn cho nó xoáy ngược một chút.', 0.3],
    ['Nó không rơi thẳng xuống. Nó lao vút ra xa, cứ như có ai ném đi vậy.', 0.45],
    ['Có hẳn một con tàu chở hàng, dựng bốn cây trụ khổng lồ quay tít trên boong. Gió thổi qua, và chính lực này góp sức đẩy cả con tàu.', 0.45],
    ['Còn với người Việt mình, chắc bạn chưa quên Thường Châu. Giữa trời tuyết trắng, Quang Hải vung chân trái.', 0.35],
    ['Cầu vồng trong tuyết. Vẫn là bàn tay vô hình ấy đấy.', 1.0, S]]],
  ['force', 'Bằng chứng 2: Không khí', 'Mạnh bằng một lon nước', 'Làm lực 3,5 N trở nên cảm nhận được.', 'Cân hai đĩa: lon nước và quả bóng; mũi tên lực cùng tỉ lệ.', 'Lon nước rơi xuống đĩa cân, cán cân gần như ngang.', '3,5 N là ước tính cho cú đá phạt điển hình; bóng nặng 410 tới 450 g.', 'S1 S6', 0.3, [
    ['Vậy bàn tay ấy đẩy mạnh cỡ nào? Với một cú đá phạt điển hình, ước tính khoảng ba phẩy năm niu-tơn. Cỡ sức nặng của, một lon nước ngọt.', 0.4],
    ['Hả? Có thế thôi á?', 0.45, Q],
    ['Đừng coi thường. Chính quả bóng cũng chỉ nặng hơn lon nước ấy một chút.', 0.3],
    ['Thử tưởng tượng bạn đang chạy, mà có người đẩy ngang, bằng gần cả sức nặng của bạn, suốt dọc đường. Bạn có chạy thẳng nổi không?', 0.9]]],

  ['slingshot', 'Bằng chứng 3: Khoảng cách', 'Cái ná cao su', 'Đặt lại câu hỏi: vì sao riêng cú này? Rồi đưa thí nghiệm thật.', 'Bể nước, ná cao su, viên bi cuộn xoắn ốc.', 'Viên bi bắn xuống nước, vệt bọt cuộn gắt dần.', 'Thí nghiệm công bố năm 2010.', 'S2', 2.1, [
    ['Nhưng mà này. Sút xoáy thì cuối tuần nào chẳng có người làm được. Sao gần ba mươi năm rồi, ta vẫn nhắc mãi cú này?', 0.45],
    ['Manh mối đến từ một chỗ chẳng ai ngờ: một cái ná cao su, và một bể nước.', 0.35],
    ['Năm hai nghìn không trăm mười, một nhóm nhà vật lý ở Pháp dùng ná, bắn những viên bi xoay tít xuống nước.', 0.3],
    ['Viên bi không đi theo một vòng cung đều. Nó cuộn lại, càng lúc càng gắt, như hình vỏ ốc. Lạ chưa?', 0.6]]],
  ['clocks', 'Bằng chứng 3: Khoảng cách', 'Hai chiếc đồng hồ', 'Nguyên nhân: bóng chậm lại. Kết quả: khúc cua gắt lên.', 'Hai đồng hồ lớn cạnh đường bay; công thức độ gắt; so với viên bi lăn trên bàn nghiêng.', 'Kim tốc độ tụt, kim xoay đứng yên; vạch đỏ trên đường bay dài dần.', 'Mô hình: còn 53% tốc độ, độ gắt gấp 1,89 lần.', 'S2', 0.3, [
    ['Vì trên quả bóng, có hai chiếc đồng hồ chạy lệch nhau.', 0.3],
    ['Tốc độ bay thì tụt rất nhanh, vì bị không khí cản. Còn tốc độ xoay, gần như vẫn y nguyên.', 0.35],
    ['Giống như lăn viên bi qua một mặt bàn hơi nghiêng. Lăn nhanh, nó đi gần như thẳng. Lăn chậm, nó bị kéo cong vòng.', 0.4],
    ['Công thức đây. Độ gắt của khúc cua, bằng tốc độ xoay, chia cho tốc độ bay.', 0.35],
    ['Số bị chia giữ nguyên, số chia tụt xuống, thì kết quả phải tăng lên. Toán tiểu học thôi.', 0.35],
    ['Trong mô hình, tới khung thành, bóng chỉ còn hơn một nửa tốc độ. Khúc cua gắt lên, gần gấp đôi.', 0.45],
    ['Bạn thấy nó ác chưa? Đúng lúc thủ môn yên tâm nhất, là lúc quả bóng cua gắt nhất.', 1.0, S]]],
  ['twenty', 'Bằng chứng 3: Khoảng cách', '20 mét và 35 mét', 'Nguyên nhân: bay xa hơn. Kết quả: độ lệch phình ra.', 'Cùng một cú xoáy, hai quãng đường, hai thanh so sánh.', 'Bóng dừng ở 20 m, rồi bay tiếp tới 35 m; thanh độ lệch vọt lên.', 'Mô hình: 0,92 m và 3,13 m.', 'S2', 0.3, [
    ['Giờ tới chi tiết đáng sợ nhất: khoảng cách.', 0.3],
    ['Vẫn cú xoáy đó, nếu chỉ bay hai mươi mét, bóng lệch chưa tới một mét.', 0.3],
    ['Bay ba mươi lăm mét: hơn ba mét. Quãng đường chưa gấp đôi, mà độ lệch gấp hơn ba lần.', 0.45],
    ['Ai cũng nghĩ sút xa là thiệt. Ở đây thì ngược lại. Chính cái xa ấy, nuôi lớn cú cua.', 1.0, S]]],

  ['ballboy', 'Bằng chứng 4: Đôi mắt', 'Cậu bé không hề nhát', 'Nguyên nhân: não đoán bằng đường thẳng. Kết quả: ai cũng tưởng bóng ra ngoài.', 'Cận cảnh cậu bé cúi đầu, rồi máy vọt lên cao; đường đoán thẳng và đường thật.', 'Đường đoán kéo ra ngoài cột; đồng hồ đếm ngược 0,85 giây.', 'Mô hình: đoán từ nửa đường trượt cột 0,80 m; còn 0,85 giây.', 'S1 S3', 2.1, [
    ['Quay lại với cậu bé nhặt bóng. Cậu nhát quá chăng? Oan cho cậu ấy lắm.', 0.35],
    ['Khi bóng đi được nửa đường, thử kéo thẳng hướng bay của nó xem. Vẫn trượt cột dọc, khoảng tám mươi xăng-ti-mét.', 0.35],
    ['Ta vẫn quen đoán bằng đường thẳng. Có lẽ cậu bé đoán thế, Barthez cũng đoán thế. Và nếu đứng ở đó, tôi với bạn, chắc cũng thế thôi.', 0.4],
    ['Mà từ giây phút ấy tới lúc bóng vào lưới, còn chưa đầy một giây.', 0.35],
    ['Lúc nhận ra mình đoán sai, thì đã muộn rồi.', 0.9, S]]],
  ['camera', 'Bằng chứng 4: Đôi mắt', 'Hạ máy quay', 'Cho người xem tự thấy góc máy phóng đại cú cua.', 'Cùng một đường bay, máy quay hạ từ trên trời xuống sau lưng người sút trong một cú máy liền.', 'Đường cong hiền biến thành cú ngoặt trước mắt.', 'Mô hình: đổi hướng 11,5 độ.', 'S2', 0.3, [
    ['Chưa hết. Góc máy truyền hình cũng góp phần đánh lừa bạn.', 0.3],
    ['Nhìn từ trên xuống, đường cong này hiền khô. Từ đầu tới cuối, bóng chỉ đổi hướng chừng mười một độ. Chưa bằng kim phút nhích đi hai phút.', 0.4],
    ['Bây giờ, hạ máy xuống sau lưng người sút. Vẫn quả bóng đó. Vẫn đường bay đó.', 1.6],
    ['Thấy chưa? Chiều sâu bị ép lại, đường cong êm ru, bỗng hóa thành cú ngoặt.', 0.4],
    ['Bóng cong là thật. Còn cái cảm giác nó đổi ý giữa chừng, là do mắt ta tự thêm vào.', 1.0, S]]],

  ['wind', 'Bằng chứng 5: Lời khai', 'Cơn gió', 'Kiểm tra lời khai của người sút một cách công bằng.', 'Gió lùa từ bên phải; bật tắt công tắc gió trong mô hình.', 'Luồng gió chạy ngang; công tắc gạt về 0, bóng vẫn vào.', 'Không có số đo gió; mô hình gió bằng 0.', 'S5', 2.1, [
    ['Bằng chứng cuối cùng, do chính người sút cung cấp.', 0.3],
    ['Ông kể, có một cơn gió lùa vào sân từ bên phải, đưa quả bóng trở lại.', 0.35],
    ['Cũng có thể lắm. Nhưng chúng tôi không tìm thấy số đo gió nào của khoảnh khắc đó.', 0.3],
    ['Còn trong mô hình, tắt hết gió đi, bóng vẫn vào. Vậy nên cơn gió, tạm tha, vì thiếu bằng chứng.', 0.7]]],
  ['aim', 'Bằng chứng 5: Lời khai', 'Chữ A trong La Poste', 'Cú lật: theo lời ông kể, đây là một cú sút không trúng chỗ mình nhắm.', 'Tấm biển quảng cáo sau khung thành, chữ A sáng lên; bóng đi một nơi khác hẳn.', 'Máy đẩy vào chữ A; nhạc ngắt; vòng ngắm và quả bóng tách xa nhau.', 'Lời kể với FourFourTwo; các phỏng vấn khác kể khác.', 'S8 S9 S14', 0.3, [
    ['Nhưng trong lời kể của ông, có một chi tiết khác, khiến ta phải sững lại.', 0.45],
    ['Ông nói với tạp chí FourFourTwo: tôi nhắm vào chữ A, trên tấm biển quảng cáo La Poste, phía sau khung thành.', 0.4],
    ['Và quả bóng đi chệch chữ A ấy, rất xa.', 0.9, S],
    ['Khoan, nghĩ lại câu đó mà xem. Bàn thắng được nhắc mãi gần ba mươi năm, theo lời ông, lại là một cú sút không trúng chỗ mình nhắm.', 0.6],
    ['Có lần khác ông lại kể khác đi, nên ta đừng vội đóng đinh. Nhưng có một điều tính được.', 0.4]]],
  ['degree', 'Bằng chứng 5: Lời khai', 'Sai một độ', 'Nguyên nhân nhỏ xíu, kết quả khổng lồ.', 'Nhìn từ trên, hướng sút xoay thêm đúng một độ.', 'Hai đường gần như trùng nhau ở chân, tách xa ở khung thành.', 'Mô hình: lệch thêm 1 độ thì tâm bóng ở 4,11 m, ngoài cột 3,66 m.', 'S2', 0.3, [
    ['Ở khoảng cách này, hướng bóng chỉ cần lệch ra ngoài thêm đúng một độ lúc rời chân...', 0.35],
    ['Là không còn bàn thắng nào để kể nữa.', 1.7, S],
    ['Ông tập những cú như vậy rất nhiều. Vậy mà chính ông nói, sau hôm đó, ông không bao giờ thử sút lại kiểu ấy nữa.', 1.0]]],

  ['chain', 'Kết luận', 'Ghép các mắt xích', 'Trả lời câu hỏi mở đầu bằng một chuỗi nhân quả liền mạch.', 'Năm mắt xích nối thành sợi xích dẫn tới khung thành.', 'Mỗi mắt xích sáng lên đúng lúc được nhắc; gỡ một mắt thì cả chuỗi tắt.', 'Tổng hợp từ các phần trên.', 'S1 S2', 0.3, [
    ['Giờ, ghép tất cả lại.', 0.3],
    ['Chân quẹt lệch tâm, nên bóng xoáy.', 0.15],
    ['Bóng xoáy, nên không khí đẩy nó sang ngang.', 0.15],
    ['Không khí hãm nó chậm lại, nên khúc cua càng gắt.', 0.15],
    ['Khung thành ở xa, nên cú cua đủ chỗ lớn lên.', 0.15],
    ['Còn mắt ta đoán đường thẳng, nên tất cả cùng bất ngờ.', 0.45],
    ['Gỡ đi một mắt xích thôi, là không có huyền thoại nào hết.', 0.8, S],
    ['Nói cho sòng phẳng: đây là mô hình minh họa, có vài con số giả định. Nó cho thấy cú sút hợp với vật lý, chứ không đo lại được cú sút năm ấy.', 0.7]]],
  ['replay', 'Kết luận', 'Xem lại', 'Phần thưởng: nhìn bàn thắng bằng con mắt mới.', 'Lặp lại góc máy của phần mở đầu, có vệt sáng và mũi tên lực.', 'Bóng bay trọn đường, chỉ còn nhạc; đường ngắm ban đầu tách dần khỏi đường bay.', 'Mô hình minh họa.', 'S2', 0.3, [
    ['Giờ, xem lại nhé. Lần này đừng nhìn khung thành. Hãy nhìn quả bóng, ngay từ mét đầu tiên.', 6.4],
    ['Thấy không? Nó chưa bao giờ đổi ý.', 0.5, S],
    ['Nó đã rẽ, ngay từ lúc rời chân. Chỉ là chúng ta, nhận ra hơi muộn.', 1.6, S]]],
  ['outro', 'Kết luận', 'Câu hỏi cho bạn', 'Mời tranh luận, mời theo dõi kênh.', 'Sân đêm nhìn từ cao, đường bay còn sáng; hai lựa chọn lớn.', 'Hai lựa chọn hiện theo lời đọc, máy quay lùi xa dần.', '', '', 0.3, [
    ['Vậy theo bạn, đó là thiên tài? Hay là, cú sút trượt mục tiêu đẹp nhất lịch sử?', 0.5],
    ['Viết cho tôi biết ở phần bình luận nhé. Và nếu muốn lật tiếp những hồ sơ như thế này, hãy theo dõi kênh. Hẹn gặp lại.', 4.0]]],
];

const file = path.join(here, 'video.json');
let n = 0;
const scenes = [];
for (const [shot, , , , , , , src, , lines] of SHOTS) {
  for (const [narration, gapSec, tempo = 1] of lines) scenes.push({ id: `SC${String(++n).padStart(3, '0')}`, shot, narration, gapSec, tempo, sourceIds: src.split(' ').filter(Boolean) });
}
const shots = SHOTS.map(([id, chapter, title, purpose, visual, motion, data, , leadSec]) => ({ id, chapter, title, purpose, visual, motion, data, leadSec }));
fs.writeFileSync(file, JSON.stringify({ project: { title: 'Giải mã cú sút phạt của Roberto Carlos', language: 'vi-VN', width: 1920, height: 1080, fps: 30 }, shots, scenes }, null, 2) + '\n');

// Khớp với remotion/timeline.tsx: thời lượng giọng đã xử lý + nghỉ + đệm đầu cảnh.
const timingFile = path.join(job, 'remotion', 'voice-timing.json');
const timing = fs.existsSync(timingFile) ? JSON.parse(fs.readFileSync(timingFile, 'utf8')) : {};
const measured = scenes.every((s) => timing[s.id]);
const est = (s) => (measured ? timing[s.id] : s.narration.split(/\s+/).length / 4.1);
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let md = '# Kịch bản: Giải mã cú sút phạt của Roberto Carlos\n\nMã nguồn S1-S14: xem `research/source-ledger.csv`.\n';
let sl = `# Shot list\n\nThời lượng ${measured ? 'đo từ giọng đọc thật' : 'ƯỚC TÍNH, chưa có giọng đọc'}.\n`;
let t = 0;
let chapter = '';
for (const s of shots) {
  const mine = scenes.filter((x) => x.shot === s.id);
  const dur = mine.reduce((a, x) => a + est(x) + x.gapSec, s.leadSec);
  if (s.chapter !== chapter) { chapter = s.chapter; md += `\n## ${chapter}\n`; }
  md += `\n### ${s.title}\n\n${mine.map((x) => display(x.narration)).join('\n\n')}\n`;
  sl += `\n## ${mmss(t)}-${mmss(t + dur)} · ${s.title} (\`${s.id}\`, ${dur.toFixed(1)} giây)\n\n- **Mục đích:** ${s.purpose}\n- **Hình ảnh:** ${s.visual}\n- **Chuyển động:** ${s.motion}\n- **Dữ liệu:** ${s.data || 'không dùng số liệu'}\n- **Nguồn:** ${mine[0].sourceIds.join(', ') || 'không cần'}\n- **Lời đọc:** ${mine.map((x) => `[${x.id}] ${display(x.narration)}`).join(' ')}\n`;
  t += dur;
}
fs.writeFileSync(path.join(job, 'script', 'voiceover.md'), md);
fs.writeFileSync(path.join(job, 'script', 'voiceover.txt'), scenes.map((s) => s.narration).join('\n\n') + '\n');
fs.writeFileSync(path.join(here, 'shot-list.md'), sl);
console.log(`${scenes.length} câu, ${shots.length} cảnh, ${scenes.reduce((a, s) => a + s.narration.split(/\s+/).length, 0)} từ, tổng ${mmss(t)}`);
