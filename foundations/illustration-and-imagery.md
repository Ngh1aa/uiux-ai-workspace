# Ảnh, minh hoạ và icon

Dùng ảnh hay minh hoạ, giữ đồng bộ thế nào, làm gì khi chưa có ảnh thật. Hướng nghệ thuật ở skill
[`asset-media-and-art-direction`](../skills_UIUX/asset-media-and-art-direction/SKILL.md); cắt ảnh ở
[`media-crop-and-layout-integrity`](../skills_UIUX/asset-media-and-art-direction/references/media-crop/README.md).

## 1. Ảnh hay minh hoạ

Ảnh thật khi cần niềm tin (người, sản phẩm, nơi thật) hoặc người dùng cần thấy thứ họ sẽ nhận. Minh hoạ cho
khái niệm trừu tượng, trạng thái rỗng, lỗi, onboarding; hoặc làm nhân vật chính của cả trang khi phong cách là
minh hoạ, 3D hay hoạt hình. Trộn ảnh và minh hoạ trong một khối (ảnh cắt dán, collage) là một lựa chọn phong
cách, cần làm có chủ ý.

## 2. Hệ minh hoạ đồng bộ

Chốt sáu thông số trước khi vẽ: nét (đều 2 px đầu tròn, hoặc chỉ mảng), màu (bảng màu của phong cách; hệ đơn giản
thì 3 bậc mỗi hình là đủ), hình khối (bo theo bán kính card), phối cảnh (một kiểu cho cả hệ: phẳng, isometric hay 3D), người (có hay không,
tỉ lệ cố định), mức chi tiết (bằng nhau ở cùng cỡ). Hoạ tiết và minh hoạ không làm chữ khó đọc (TASTE mục 3).

## 3. Ảnh

- Tỉ lệ theo vai trò: 16:9 bìa, 4:3 card, 1:1 chân dung và sản phẩm; khai báo `aspect-ratio`.
- Chủ thể trong 60% giữa khung; chỉnh `object-position` khi lệch.
- Cùng nhiệt độ màu và độ tương phản giữa các ảnh.
- Chữ trên ảnh có lớp phủ đạt 4,5:1 ở chỗ ảnh sáng nhất.
- `alt` nói điều ảnh nói trong ngữ cảnh; ảnh trang trí `alt=""`. Có `width`, `height`, `loading="lazy"`.
- Định dạng AVIF hoặc WebP, nhiều cỡ qua `srcset`.

## 4. Khi chưa có ảnh thật

Website và landing: đặt ảnh kho có giấy phép làm chỗ giữ, không giao khung xám. Chủ repo chấm phần nhìn qua ảnh
chụp, và trang chỉ có khối màu thì không chấm được ([owner-picks](owner-picks.md) mục 6).

1. Tìm theo design system của dự án: điền `brand.css` trước, rồi
   `node scripts/find-photos.cjs "<câu tìm hoặc nhãn>" --out <dự án>/img/chon --brand <dự án>/brand.css`. Script đo
   màu từng ảnh và xếp ảnh hợp bảng màu lên trước (có sắc gần màu nhấn, cùng nhiệt độ màu với nền trang, ít mảng
   màu gắt lạc bảng màu). Nguồn: **Unsplash** khi có `UNSPLASH_ACCESS_KEY` (ảnh đẹp, cỡ lớn; chủ repo cho phép dùng
   làm nguồn ảnh miễn phí), không có khoá thì Open Images (ảnh Flickr CC BY 2.0, nghiệp dư, dài nhất 1024 px; xem
   nhãn bằng `--labels <chữ>`).
2. **Mở `contact.png` ra xem rồi mới chọn.** Đây là ảnh nghiệp dư, phần lớn không dùng được. Giữ ảnh có: một chủ
   thể rõ, nền gọn, ánh sáng mềm, không chữ hay nhãn giá trong khung, đủ lớn cho khung sẽ đặt (ảnh dài 1024 px:
   tối đa nửa bề ngang màn 1440). Ưu tiên cận cảnh bàn tay, vật liệu, sản phẩm; tránh ảnh trưng bày bảo tàng,
   ảnh chụp có đèn flash, ảnh có mặt người nhận ra được.
3. Chọn **một bộ**, không chọn từng ảnh: cùng hướng sáng, cùng nhiệt độ màu, cùng độ gần, hợp bảng màu của design
   system. **Ảnh giữ màu**: không đổi cả bộ sang đen trắng hay phủ màu để ép đồng tông (chủ repo quyết ngày
   17/12/2026); ảnh lạc tông thì tìm ảnh khác.
4. Cắt theo khung bằng `object-fit: cover` và `object-position`; chủ thể không bị cắt mất phần chính ở 390 px.
5. `--keep <id,...>` để xoá ảnh không dùng; `CREDITS.md` (tác giả, giấy phép, link gốc) giao kèm sản phẩm.
   Ảnh Unsplash lấy qua API phải dùng **qua link** `images.unsplash.com` ghi ở cột "Dùng trong src" của `CREDITS.md`,
   không chép file vào dự án, và ghi tên tác giả kèm link hồ sơ (quy định API của Unsplash); `--keep` tự xoá bản
   xem thử. Nơi xem bản mẫu không tải được ảnh từ host ngoài thì dùng nguồn Open Images (`--source openimages`).
   Trong phần bàn giao ghi rõ đây là ảnh kho giữ chỗ cho ảnh của khách, **không ghi chú trên màn**.

Không dùng ảnh kho làm bằng chứng (ảnh "khách hàng", "đội ngũ", "sản phẩm của xưởng" trông như thật), không ảnh AI
cho người thật hay bằng chứng. Chủ repo nói không dùng ảnh, hoặc không tìm được bộ ảnh hợp tông: dùng khối nền
đúng tỉ lệ từ token `media` và ghi ảnh còn thiếu ("thao tác vuốt gốm, 4:3", asset `MISSING`) trong phần bàn giao.
Màn app và quản trị: khối nền đúng tỉ lệ là đủ khi ảnh không phải nội dung chính.

## 5. Icon

Một bộ cho cả sản phẩm: lưới 24 px, nét 1,75 px bo tròn (`design-system/components/icons.svg`). Cỡ 16 với chữ
13–14, 20 với chữ 15–17, 24 cho điều hướng. Nút chỉ có icon có `aria-label`. Không icon giống nhau ở mọi dòng.
Bottom nav điện thoại: tab đang chọn là viên có icon và nhãn, tab khác chỉ icon (TASTE); ví dụ
[Sai/Đúng, mục G](examples/README.md).

Nguồn chính: Material 3 *Imagery* và *Icons*, W3C *WAI Images Tutorial*, web.dev *CLS*.
