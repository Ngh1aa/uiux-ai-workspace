# Bố cục và nhịp

Làm sao màn trông có chủ ý, không phải các khối xếp lần lượt. Phần đo đạc ở
[`layout-and-density.md`](layout-and-density.md); trang này lo cảm nhận. Các gợi ý dưới đây là mặc định; bố cục
đối xứng, căn giữa, dày đặc hay phá lưới đều hợp lệ khi phong cách chọn và làm có chủ ý.

## 1. Năm công cụ

| Công cụ | Làm cụ thể |
|---|---|
| Điểm nhìn | Mỗi màn, mỗi section có thứ bậc rõ: mắt biết nhìn đâu trước |
| Cân bằng | Đối xứng cho màn trang trọng; còn lại bất đối xứng: khối nặng 7–8 cột, khối nhẹ nhưng dày thông tin 4–5 cột |
| Nhịp | Chỉ dùng thang token (4, 8, 12, 16, 24, 32, 48); giữa section > giữa nhóm > trong nhóm |
| Tương phản tỉ lệ | Thứ to cạnh thứ nhỏ: số 40 px cạnh nhãn 13 px. Mọi thứ cỡ trung bình là màn nhạt |
| Căn lề | Ít đường căn nhất; quá ba đường căn trái khác nhau trên một màn là lộn xộn |

Khối lượng thị giác: nền đậm nặng hơn nền nhạt, ảnh nặng hơn chữ, thứ xa tâm nặng hơn. Card nổi bật nền đậm
bên trái thì bên phải cần biểu đồ hoặc danh sách dày; không có thì cho card nổi bật chiếm cả hàng.

## 2. Chữ ký thị giác: điều lượt benchmark 30/10 thiếu

Lượt 2026-10-30-fresh qua hết checker nhưng chủ repo nhận xét "xấu quá". Dấu hiệu chung: màu trầm an toàn,
card viền mảnh, mọi thứ cỡ vừa, không có chỗ nào đáng nhớ. Trước khi dựng, chốt:

1. **Một ý tưởng hình ảnh lấy từ ngành** (sổ hẹn của phòng khám, vạch sân cầu lông, men gốm) và cho nó
   xuất hiện ở hình khối, không chỉ ở một hình minh hoạ.
2. **Một chỗ thật to** và phần còn lại lùi hẳn về. Chênh lệch cỡ, không chênh lệch màu.
3. **Bỏ bớt** viền, khung, nhãn phụ cho tới khi màn chỉ còn những thứ phải có.

Ví dụ thật từ trang chủ repo chọn: giao diện đổi theo giờ của hãng đèn, chữ logo tự xếp lại của agency, chữ
dọc kiểu in ấn của trang sự kiện ([`owner-picks.md`](owner-picks.md)). Đối chiếu với các trang đó trước, không
đối chiếu với starter.

## 3. Màn app: đặt theo ngón tay

Hành động chính trong vùng ngón cái chạm tới (nửa dưới điện thoại) hoặc góc trên phải trên desktop. Thông tin đọc
nhiều đặt trên, tra cứu đặt dưới hoặc vùng phụ.

## 4. Landing: mỗi section một hình

| Nội dung | Hình |
|---|---|
| Lời hứa | Lệch 7 + 5: chữ lớn và sản phẩm thật |
| Ba lý do | Lưới 3 cột, mỗi ô một số hoặc ảnh riêng, không chỉ icon và hai dòng |
| Quy trình | Dòng thời gian ngang hoặc bậc thang |
| Bảng giá | Ba cột bằng nhau, gói gợi ý nổi bằng viền |
| Lời mời cuối | Dải màu thương hiệu |

Đổi nhịp nền giữa các section để trang không đều một màu; bao nhiêu section nền đậm hay nền màu là tuỳ phong cách.

## 5. Dấu hiệu bố cục làm theo quán tính

Chỉ là vấn đề khi không ai chọn: mọi section cùng chiều cao và căn giữa; mọi card cùng cỡ dù khác tầm quan trọng; ảnh luôn bên phải; không có
chỗ nào thật to hay thật nhỏ. Thấy một dấu hiệu mà phong cách không yêu cầu thì quay lại kế hoạch thị giác trong [`CRAFT.md`](../CRAFT.md).

Nguồn chính: Arnheim *Art and Visual Perception*, Robin Williams *The Non-Designer's Design Book*.
