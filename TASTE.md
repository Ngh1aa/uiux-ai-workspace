# Chuẩn chất lượng

Những điều đúng với **mọi phong cách**: tối giản hay rực rỡ, sang trọng hay vui nhộn, minh hoạ hay ảnh thật,
website hay app. File này không quy định gu. Phong cách lấy từ brief, mẫu tham khảo (link hoặc ảnh), design
system của khách, hoặc một bộ gu có sẵn trong [`foundations/styles/`](foundations/styles/README.md) khi brief chọn.

**File này đứng trên `FLOW.md`, `CRAFT.md`, skill, rubric và checker.** Các tài liệu đó chỉ được làm chặt
hơn hoặc nói cách làm; không được nới một dòng ở đây. Muốn đổi thì sửa file này, do chủ repo duyệt.
Mẫu tham khảo và bộ gu quyết định phần nhìn; không mẫu nào được phép phá một dòng dưới đây.

**Đẹp hay xấu, giống mẫu hay không, do chủ repo chấm khi xem ảnh.** Checker và rubric chỉ bắt lỗi; qua checker
chưa phải là đẹp. Phần nhìn luôn ghi `CHƯA DUYỆT` cho tới khi chủ repo xem.

## 1. Làm đúng yêu cầu

- **Không tự thêm** thứ brief hay mẫu không có: dòng, nút, nhãn, mục, số đếm. Có mockup thì dựng đúng mockup.
- Phần mẫu không cho biết (bản điện thoại, trạng thái, chuyển động khi chỉ có ảnh tĩnh) thì làm đơn giản nhất
  hợp với mẫu, và liệt kê trong phần bàn giao để chủ repo quyết.
- Không chép hình minh hoạ, ảnh, logo hay chữ của trang mẫu. Lấy bố cục, nhịp, màu, kiểu chữ; ảnh và hình minh
  hoạ thay bằng khung giữ chỗ hoặc ảnh của khách.

## 2. Luồng và hành động

- Mọi nút, dòng bấm được dẫn tới màn thật; không `href="#"` cho hành động chính. Màn mới có ít nhất một
  đường vào. Thiếu màn thì dựng màn mẫu đúng nghĩa.
- Back về đúng màn vừa rời. Người dùng luôn ở trong vai trò của mình (đăng nhập, đăng xuất, quên mật khẩu,
  thanh điều hướng đều đúng vai trò).
- Trường trong form không nhảy sang luồng khác; form có picker hoặc sheet riêng và quay về đúng form.
- Không mở nhầm đối tượng: mỗi dòng, thẻ, file mở đúng chính nó.
- Việc không hoàn tác hoặc liên quan tiền (xoá, chặn, rời nhóm, khoá tài khoản, đăng xuất, thanh toán, rút
  tiền, gửi hàng loạt) **luôn** có bước xác nhận có Hủy, rồi kết quả. Tin hàng loạt dùng biến theo từng người.
- Hành động chính (Lưu, Gửi, Tạo, Duyệt, Đặt) có màn kết quả hoặc thông báo trạng thái; màn quay về hiện số
  đã cập nhật. Hoàn tác về đúng trạng thái trước.
- Nút chính khoá khi thiếu dữ liệu; lỗi từng trường hiện sau khi bấm gửi, nói rõ cần sửa gì, giữ chữ đã nhập.
- Hành động theo thời gian hiện đúng trạng thái (chưa mở, đã khoá, hết hạn).
- Form, tìm kiếm, danh sách có đủ trạng thái liên quan: rỗng, đang tải, lỗi, nội dung dài.

## 3. Chữ đọc được

- **Không cắt chữ**: không "…", không nhãn bị khung che. Nhãn và giá trị luôn hiện đủ; nới ô hoặc cho xuống dòng.
- Chữ không chồng lên chữ, ảnh hay hoạ tiết làm khó đọc. Chữ trên ảnh có nền đủ tương phản.
- Tương phản theo WCAG AA (chữ thường 4,5:1, chữ lớn 3:1) ở mọi chế độ sáng, tối có hỗ trợ. Chữ ≥ 12 px.
- Nhãn nút ngắn không gãy dòng; không để một từ rớt xuống dòng một mình ở nhãn và tiêu đề.
- Không lộ `{{biến}}`, ghi chú nội bộ hay ghi chú bản mẫu ("dữ liệu mẫu", "minh hoạ") trên màn; ghi trong
  phần bàn giao.
- Một khái niệm một thuật ngữ trên toàn sản phẩm. Nút nói đúng hành động; cùng nhãn trên nút, tiêu đề bước
  xác nhận và nút xác nhận. Giọng chữ theo brief, dùng từ tự nhiên của người đọc, không văn mẫu.
- Ngày tháng, giá tiền, số đo đúng định dạng của ngôn ngữ trang; ngày có ngày tháng, không chỉ giờ.

## 4. Bố cục và chạm

- Không tràn ngang, không phần tử chồng lấn ngoài ý muốn. Nội dung và nút không bị thanh cố định che.
- Vùng chạm ≥ 44 px trên điện thoại (iOS 44 pt, Android 48 dp), cách nhau ≥ 8 px. Focus bàn phím nhìn thấy được.
- Trạng thái không chỉ truyền bằng màu: có chữ, icon hoặc hình dạng đi kèm.
- Khung, card, artboard ôm nội dung: đổi nội dung xong thì đo lại chiều cao; không để mảng trống do khung
  không đo lại (khoảng trắng có chủ đích của phong cách thì được).
- Chuyển động có bản tĩnh khi bật giảm chuyển động; không chuyển động nào che hay trì hoãn nội dung chính quá
  1,2 s.
- Theo quy ước nền tảng: vuốt lùi iOS, nút Back Android, Back trình duyệt đều chạy đúng.

## 5. Nhất quán

- Cùng loại card, dòng, nút trông giống hệt nhau trên mọi màn, bất kể giới hạn của prototype.
- Màu, chữ, bo góc, khoảng cách đi qua token hoặc biến chung, không gán cứng từng chỗ.
- Website nhiều trang: cùng header, footer, lưới, bộ chữ, bảng màu; tên trang và tiêu đề section dùng đúng chữ
  ở menu.

## 6. Khi soát và sửa bản mẫu

- Dữ liệu mẫu chỉ là chỗ giữ chỗ: không tốn công sửa lệch tên, số, ngày giữa các màn; tập trung lỗi giao diện
  và luồng.
- Sửa một chỗ thì **sửa mọi chỗ tương tự**: cùng loại card, cùng màn ở vai trò khác, màn trạng thái anh em của
  cùng luồng. Thiếu một bản đồng bộ là lỗi nặng.
- Yêu cầu đổi hay bỏ "toàn bộ": quét hết mọi màn, kể cả nhãn sinh trong logic màn và bảng design system.
- Đã sửa thì mở lại ảnh ở điện thoại và máy tính, sáng và tối. Cách chạy checker:
  [README công cụ QA](skills_UIUX/ui-craft-and-visual-qa/scripts/README.md).

## Vòng học

Lỗi mà checker và rubric bỏ qua: ghi một dòng vào [`TASTE-LOG.md`](TASTE-LOG.md). Lỗi đúng với mọi phong cách
thì đưa lên file này; lỗi chỉ đúng với một phong cách thì đưa vào bộ gu tương ứng trong `foundations/styles/`.
Đo được bằng DOM thì thêm vào checker kèm test; luật chỉ đúng với một phong cách thì xếp vào
`style-rules.cjs`. Quy tắc hết đúng thì chỉ chủ repo xoá, ghi lý do vào log.
