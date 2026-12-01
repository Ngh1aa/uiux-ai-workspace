# Gu thiết kế

Nguyên tắc chủ repo đã yêu cầu ở các dự án trước. Áp dụng từ bản đầu tiên. Dự án cụ thể yêu cầu khác
thì làm theo dự án và ghi lý do. File do chủ repo sở hữu; mỗi dòng ngắn, nhìn ảnh là kiểm được.

**File này đứng trên `FLOW.md`, `CRAFT.md`, skill, rubric và checker.** Các tài liệu đó chỉ được làm chặt
hơn hoặc nói cách làm; không được nới một dòng ở đây thành "gợi ý" hay thêm ngoại lệ. Muốn đổi thì sửa
file này, do chủ repo duyệt.

**Đẹp hay xấu do chủ repo chấm khi xem ảnh.** Checker và rubric chỉ bắt lỗi giao diện và luồng; qua checker
chưa phải là đẹp. Phần thị giác luôn ghi `CHƯA DUYỆT` cho tới khi chủ repo xem.

## 1. Luật chung

### Phong cách

- Minimalism, hiện đại, **khoảng thở có chủ đích**: bớt nhiễu (màu, viền, bóng, chữ thừa), không bớt thông
  tin. Màn gọn mà vẫn đầy đặn.
- Ít màu. Màu nhấn chỉ cho thứ thật sự quan trọng.
- Mỗi màn **một** thông tin chính; phân cấp chính, phụ nhìn ra ngay. Thừa thì tách màn hoặc thu gọn.
- **Không tự thêm** bất cứ thứ gì brief không yêu cầu: dòng, nút, nhãn, mục, số đếm, thứ trong ngày. Có mockup
  thì dựng đúng mockup.
- Không để màn trống: không mảng trống lớn ở đáy, bên phải hay giữa các khối. Thiếu nội dung thì thu khung
  hoặc chia lại cột; không kéo giãn khoảng cách hay card để lấp, không bịa nội dung để lấp. Đổi nội dung xong
  thì đo lại chiều cao khung.
- **Không dấu hiệu "AI hoá"**: gradient, glow màu, ô icon mỗi ô một màu, nhãn nhỏ in hoa trên mọi tiêu đề,
  emoji, hero căn giữa với hai nút và hình trừu tượng, section nào cũng "tiêu đề + 3 card giống nhau".
  Danh sách đầy đủ ở `CRAFT.md` mục 2.

### Chữ

- **Một họ chữ mỗi trang.** Không trộn font, không chêm một từ nghiêng, chữ có chân hay chữ viết tay làm
  điểm nhấn trong tiêu đề. Phân cấp bằng cỡ và độ đậm.
- Chữ phụ ≥ 12 px. Không thu nhỏ chữ để che lỗi bố cục.
- **Không bao giờ cắt chữ**: không "…", không nhãn bị khung che, trên mọi màn. Nhãn và giá trị luôn hiện đủ;
  nới ô hoặc cho xuống dòng.
- **Không để một từ rớt xuống dòng một mình.** Nhãn ngắn giữ trên một dòng; chữ dài thì ngắt dòng có chủ đích.
- **Không dòng giải thích phụ** dưới tiêu đề, trên card, trên màn: ghi chú kỳ, giờ cập nhật, "bấm để…",
  cách hệ thống hoạt động, chú giải biểu đồ, "đã thông báo X". Chỉ giữ lý do lỗi, dữ liệu thật, trạng thái.
- **Không ghi chú bản mẫu trên màn** ("dữ liệu mẫu", "minh hoạ", công tắc đổi vai trò để demo); ghi trong
  phần bàn giao. Không lộ `{{biến}}` hay ghi chú nội bộ.
- **Không nối cụm từ bằng " · "**; viết lại bằng khoảng trắng, xuống dòng có chủ đích hoặc câu.
- Từ ngữ **thường ngày, văn viết**, không "AI": "Thời gian bị bệnh" (không "Bị từ khi nào"), "Các thứ cần
  chuẩn bị" (không "Chuẩn bị trước khi đến"); không "Ai đi khám", "Thao tác", "Ngày làm cuối". Bỏ câu mô tả
  khi giao diện tự nói lên; bỏ phần thừa trong tiêu đề ("Khối 4, chưa học Anh" → "Khối 4").
- Một khái niệm một thuật ngữ trên toàn sản phẩm. Tiêu đề section dùng **đúng chữ ở menu**.
- Nhãn nút tối đa 3 từ, động từ + đối tượng, tên quen thuộc ("Hủy", không "Rút đề xuất"). Cùng nhãn trên nút,
  tiêu đề sheet xác nhận và nút xác nhận. **Nút không kèm số lượng**: "Lưu hồ sơ", không "Lưu 12 hồ sơ".
- Ngày luôn có ngày tháng, không chỉ giờ. Không tự thêm thứ. Danh sách Lịch sử: chỉ dd/mm ở cột trái.
- Giá trị trong thẻ thông tin ngắn, chuyên nghiệp: Giáo viên ghi họ tên đầy đủ (không "Cô Thu Anh"), Phòng
  chỉ số ("105", không "phòng 105"), Sĩ số "6/6" (không "6 học sinh").

### Card

- Bo góc **đồng nhất** trên toàn sản phẩm, độ bo theo brand brief, không mặc định 24px.
- **Padding card đều bốn cạnh.** Card chứa danh sách dòng: dòng đầu và dòng cuối sát padding thường, không
  khoảng trống gấp đôi. Icon hay avatar trong ô: cách trên, dưới, trái bằng nhau.
- **Card không rộng quá nội dung**: thu card, ghép hàng hoặc xếp ngang.
- Nội dung phủ phần lớn card. Card cao mà chữ chỉ ở nửa trên là lỗi bố cục; sửa khung, không thêm dòng để lấp.
- Card nổi bật (nền thương hiệu đậm, chữ trắng): tối đa một mỗi màn, màu từ brand brief (không mặc định
  navy). Không chỉ một con số trơ trọi trên nền màu; nội dung lấy từ brief. Nút trên card nền đậm là nút trắng.
- Hoạ tiết trang trí không bao giờ đè lên chữ.
- **Không thanh màu bên trái card** hay dòng. Trạng thái dùng nhãn chữ, chip hoặc icon.
- Cùng loại card trông **giống hệt nhau** trên mọi màn (dòng nào cũng có chevron ">" thì mọi dòng đều có),
  bất kể giới hạn của prototype. Không giải thích lý do kỹ thuật; cứ giữ hình thức đồng nhất.
- Người trong danh sách, popup, sheet luôn hiện **avatar + tên + mã**, không tên trần.
- Trước khi tự chế card, xem [`design-system/patterns/`](design-system/patterns/README.md).

### Luồng và hành động

- Mọi nút, dòng bấm được dẫn tới màn thật; không `href="#"` cho hành động chính. Màn mới có ít nhất một
  đường vào. Thiếu màn thì dựng màn mẫu đúng nghĩa.
- Back về đúng màn vừa rời. Người dùng luôn ở trong vai trò của mình (đăng nhập, đăng xuất, quên mật khẩu,
  thanh điều hướng đều đúng vai trò).
- Trường trong form không nhảy sang luồng khác; form có picker/sheet riêng và quay về đúng form.
- Không mở nhầm đối tượng: mỗi dòng, chat, môn, buổi, file mở đúng chính nó.
- Việc không hoàn tác hoặc liên quan tiền (rời, xoá, chặn, giải tán, rời nhóm, khoá tài khoản, đăng xuất,
  rút tiền, thu phí, nhắc hàng loạt) **luôn** có sheet xác nhận có Hủy, rồi màn kết quả. Tin hàng loạt dùng
  biến theo từng người.
- Hành động chính (Lưu, Gửi, Tạo, Duyệt) có màn kết quả hoặc thẻ trạng thái; màn quay về hiện số đã cập nhật.
  Hoàn tác về đúng trạng thái trước.
- **Nút chính khoá khi thiếu dữ liệu, không dòng cảnh báo hay lý do phía trên.** Lỗi từng trường chỉ hiện
  sau khi bấm gửi. Hành động theo thời gian hiện đúng trạng thái (chưa mở, đã khoá).
- Nút thêm (+) tô đầy màu thương hiệu, icon trắng.

### Màn kết quả

Mọi màn kết quả và trạng thái dùng **một bố cục**, chỉ khác nội dung theo luồng:

1. Icon và tiêu đề "Đã …", không dòng phụ dưới tiêu đề.
2. Thẻ trắng ghi người liên quan (avatar, tên, mã) nếu có.
3. Thẻ trắng dạng nhãn xám, giá trị đen (không nền navy), dòng cuối là "<hành động> lúc" kèm ngày giờ.
4. Một dòng tóm tắt ngắn.
5. Nút: chỉ "Xong", "Về trang chủ" hoặc nút "tạo thêm / tiếp tục" của chính hành động đó. **Không** Hoàn tác,
   Sửa, Hủy lịch gửi trên màn thành công hay toast thành công.

## 2. Website và landing

Chuẩn gu lấy từ 9 trang chủ repo chọn ở [`foundations/owner-picks.md`](foundations/owner-picks.md); đối chiếu
với các trang đó, không đối chiếu với starter.

- **Hỏi trước khi dựng** hai điều: có được dùng ảnh thật không, và chữ với màu nên gần trang mẫu nào. Dựng
  theo phán đoán rồi bị bỏ tốn hơn một câu hỏi.
- **Ảnh thật là nhân vật chính.** Hình vẽ SVG thay ảnh bị chê dù vẽ kỹ. Chưa có ảnh thì dùng ảnh kho làm chỗ
  giữ và ghi mã ảnh trong phần bàn giao.
- **Ít màu:** đen trắng hoặc trung tính ấm, cộng tối đa một màu nhấn. Màu đến từ ảnh. Không tự pha bảng màu
  "có gu" (kem + đất nung, đen + xanh chuối).
- **Một họ chữ, chênh cỡ rất lớn:** tiêu đề 56–120 px, khoảng dòng 0,85–1,0; chữ thường 12–16 px. Font phải
  có bộ chữ tiếng Việt.
- **Một ý tưởng của ngành thành tương tác hoặc hình khối** của cả trang (chữ ký thị giác). Che tên vẫn nhận
  ra ngành.
- **Chuyển động theo cuộn, hai nhịp tách bạch:** kể chuyện 0,8–1,4 s (chữ trồi từng dòng, ảnh nở, khối hiện,
  đổi màu section); thao tác 0,15–0,4 s. Mỗi trang tối đa 3 công thức kể chuyện. Luôn có bản tĩnh khi bật
  giảm chuyển động. Màn chờ có logo dưới 1,2 s, chỉ lần đầu. Công thức ở
  [`foundations/motion-recipes/`](foundations/motion-recipes/index.html).
- Lưới lệch, khoảng trắng chủ động: mỗi section một hình khác, ít card, ít viền, bo góc 0–6 px hoặc nút viên.
  Section cao theo nội dung, không ép 100vh.
- Nhiều trang: mọi trang cùng header, footer, lưới, họ chữ và bảng màu; tiêu đề section và tên trang dùng
  đúng chữ ở menu.
- Vẫn giữ: chữ ≥ 12 px, vùng chạm 44 px, tương phản theo `CRAFT.md`.

## 3. App

- Vùng chạm ≥ 44 px. Chữ phụ ≥ 12 px.
- Bottom nav: tab đang chọn nở thành viên (pill) icon trái, nhãn phải; tab khác chỉ icon. Viên không chạm mép nav.
- Nội dung và nút không bị thanh cố định (bottom nav, thanh hành động) che.
- Màn con mở từ trang chủ có Back trên appbar, không tô sáng một tab.
- Từ 1024 px dùng lưới 12 cột. Không để một cột hẹp lọt thỏm giữa khung rộng: form dài đi kèm cột phụ,
  danh sách đi kèm vùng chi tiết. Mật độ theo [`layout-and-density.md`](foundations/layout-and-density.md).

## 4. Dashboard

- Việc cần xử lý (cảnh báo, quá hạn) đứng trước số liệu tham khảo.
- Kỳ và đơn vị nằm trong tiêu đề hoặc chip, khớp trục biểu đồ. Không dòng ghi giờ cập nhật; dữ liệu cũ quá
  hạn thì thành chip trạng thái.
- Nhãn trực tiếp trên vạch hoặc đầu dòng, không chú giải ô màu. Màu trạng thái không làm màu dữ liệu.
- Donut tối đa 3 phần; một con số % dùng thanh ngang. Panel trong lưới cân hàng, không panel lẻ hay trống đáy.

## 5. Khi soát và sửa bản mẫu

- Dữ liệu mẫu chỉ là chỗ giữ chỗ: không tốn công sửa lệch tên, số, ngày giữa các màn; tập trung lỗi giao diện
  và luồng.
- Sửa một chỗ thì **sửa mọi chỗ tương tự**: cùng loại card, cùng màn ở vai trò khác, màn trạng thái anh em
  của cùng luồng (ví dụ GV14b và GV14g). Thiếu một bản đồng bộ là lỗi nặng.
- Yêu cầu đổi hay bỏ "toàn bộ": quét hết mọi màn, kể cả nhãn sinh động trong logic màn và bảng design system.
- Đã sửa thì mở lại ảnh ở điện thoại và máy tính, sáng và tối, đối chiếu từng dòng ở trên. Cách chạy checker:
  [README công cụ QA](skills_UIUX/ui-craft-and-visual-qa/scripts/README.md).

## Vòng học của gu

Lỗi mà `taste-check` và rubric bỏ qua: ghi một dòng vào [`TASTE-LOG.md`](TASTE-LOG.md). Lặp từ hai dự án,
hoặc chủ repo yêu cầu trực tiếp, thì đưa lên file này. Đo được bằng DOM thì thêm vào `taste-check.cjs` kèm
test. Quy tắc hết đúng thì chỉ chủ repo xoá, ghi lý do vào log.
