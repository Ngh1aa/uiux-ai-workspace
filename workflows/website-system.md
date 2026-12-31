# Hệ thống website (từ hai trang)

Mở khi việc là website từ hai trang trở lên. Cỡ việc ít nhất L theo [WORKFLOWS.md](../WORKFLOWS.md); sản phẩm
đã có code thì thêm [`brownfield-redesign`](../skills_UIUX/brownfield-redesign/SKILL.md). Gu ở
[TASTE.md](../TASTE.md) (chuẩn chất lượng); phong cách theo brief, mẫu hoặc [bộ gu](../foundations/styles/README.md); đẹp hay xấu do chủ repo chấm khi xem ảnh.

Thứ tự dưới đây là bắt buộc. Lý do: lỗi đắt nhất của website nhiều trang là dựng xong mười trang rồi mới bị
đổi hướng, và mỗi trang một kiểu header, chữ, màu.

## 1. Hỏi trước khi làm

Hỏi một lượt, rồi dừng chờ trả lời. Hai câu đầu chặn phần thị giác; các câu sau thiếu thì ghi giả định.

1. Có được dùng ảnh thật không? Ảnh của khách, hay ảnh kho làm chỗ giữ? Chưa có ảnh của khách (hoặc không ai trả
   lời) thì dùng ảnh kho có giấy phép qua `node scripts/find-photos.cjs`, không giao khung xám: xem
   [landing-fast](landing-fast.md) bước 6.
2. Phong cách lấy từ đâu: mẫu (link hoặc ảnh, theo [from-reference](from-reference.md)), một [bộ gu](../foundations/styles/README.md), hay để mình gợi ý?
3. Website gồm những trang nào, trang nào quan trọng nhất?
4. Nội dung thật đã có chưa (chữ, giá, địa chỉ, sản phẩm)? Brand brief đã có chưa?
5. Bàn giao dạng nào: HTML tĩnh, Tailwind cho đội dựng, hay khác?

## 2. Sơ đồ trang và nội dung

- Điền bảng [vai trò người dùng](user-roles.md) trước. Sơ đồ trang suy ra từ đường đi của các vai trò: trang không nằm
  trên đường của ai thì hỏi lại brief; vai trò chưa có trang trả lời điều họ lo thì thêm khối vào trang sẵn có.
- Lập bảng trang trong ghi chú dự án: trang, file, **nhãn ở menu**, vai trò và việc của họ ở trang đó, loại trang (trang chủ,
  danh sách, chi tiết, giới thiệu, liên hệ hoặc form, bài viết), đường vào. Chỉ có các trang brief yêu cầu;
  không tự thêm trang.
- Chốt menu header và footer một lần: nhãn, thứ tự, đích. Tên trang và tiêu đề section dùng đúng chữ ở menu.
- Nội dung thật cho từng trang có trước bố cục. Cần sâu hơn thì mở
  [`information-architecture`](../skills_UIUX/information-architecture/SKILL.md) và playbook đúng ngành trong
  [`industry-playbooks`](../skills_UIUX/industry-playbooks/SKILL.md).

## 3. Nền chung, một nguồn

Mọi trang nạp cùng một bộ CSS chung và dùng cùng một header, footer:

- `brand.css` (màu, bo góc, họ chữ theo brand brief) và một `site.css` cho lưới, header, footer, nhịp section,
  nút, khối dùng lại. Khung từ `new-project --kind website` đặt tên file này là `editorial.css`: giữ tên đó
  hoặc đổi thành `site.css`, miễn mọi trang nạp cùng một file. Họ chữ khai **một lần** ở đây; trang không tự khai font trong `<style>`.
- Header và footer viết một lần rồi chép y nguyên sang mọi trang (hoặc dùng partial của công cụ dựng). Menu
  đánh dấu trang đang xem bằng `aria-current="page"`.
- Khối riêng của một trang nằm ở CSS của trang đó, vẫn dùng token chung. Không gán cứng màu.

Dự án mới: `node scripts/new-project.cjs <thư mục> --kind website` tạo `index.html`, `brand.css`, `ds/` và ghi
chú dự án có sẵn bảng sơ đồ trang. Menu của khung trỏ tới `#section` của một trang: đổi sang file trang
(`lop-hoc.html`...) theo bảng sơ đồ trang, và thay mọi chữ `[trong ngoặc vuông]` (static-check báo `starter-left`
khi còn sót). Form của khung (`editorial.js`) chịu được nhiều trường: `[data-result-<name>]` hiện giá trị ô cùng
`name`, và liên kết `?<name>=<giá trị>` chọn sẵn ô đó (ô chọn vẫn có mục đầu trống "Chọn...", để ai vào thẳng form không gửi nhầm), để nút "Đặt chỗ" của từng mục mở đúng mục.
Thẻ sản phẩm của khung chưa có liên kết: bọc ảnh và tên bằng `<a>` tới trang chi tiết hoặc đúng mục trong trang
danh sách (`flow-check` cảnh báo `item-no-link` khi thẻ có giá mà không bấm được, `same-target` khi mọi thẻ dẫn về
cùng một chỗ).

## 4. Trang chủ trước, qua cổng duyệt hướng

1. Điền khối kế hoạch thị giác của [CRAFT.md](../CRAFT.md), ghi tên trang mẫu đã chọn ở bước 1 và ý tưởng của
   ngành sẽ thành tương tác hoặc hình khối (chữ ký thị giác).
2. Dựng 2–3 hướng cho **trang chủ**, cùng nội dung thật, khác nhau về cấu trúc và thứ bậc, không chỉ khác màu.
   Chuyển động theo phong cách; công thức dựng sẵn ở [motion-recipes](../foundations/motion-recipes/index.html).
3. Chụp 390 và 1440 px, gửi chủ repo chọn theo [cổng duyệt hướng](../WORKFLOWS.md#cổng-duyệt-hướng-m-l-xl).
   **Dừng** các trang còn lại cho tới khi có câu trả lời.

## 5. Thử trên ba trang khác bản chất

Hướng được chọn dựng tiếp trên ba loại trang khác nhau, ví dụ trang chủ, một trang danh sách, một trang chi
tiết hoặc form. Đặt ảnh ba trang cạnh nhau: cùng header, footer, lưới, họ chữ, bảng màu, kiểu nút. Chạy
`site-check` ngay ở bước này. Gửi chủ repo xem lần hai trước khi nhân rộng.

## 6. Nhân rộng

- Mỗi trang còn lại dựng từ trang cùng loại đã duyệt, đổi nội dung. Các section theo phong cách đã chọn, nhưng
  nền chung không đổi.
- Sửa một chỗ ở nền chung thì sửa tại `site.css` hoặc header, footer gốc rồi đồng bộ mọi trang; không vá riêng
  từng trang.
- Form, tìm kiếm, bộ lọc có đủ trạng thái (rỗng, đang tải, lỗi) và màn kết quả theo TASTE mục 2.

## 7. Soát

```sh
node scripts/design-check.cjs <mọi trang .html> --kind web
```

Lệnh soát từng trang ở 390, 768, 1280, 1440 px và reflow 320 px, rồi chạy `site-check` cho cả website: liên
kết gãy, trang không có đường vào, menu và footer lệch giữa các trang, trang thiếu CSS chung, tên trang khác
chữ ở menu; và `role-check`: đường đi của từng vai trò có thật không. Chạy riêng: `node scripts/site-check.cjs <thư mục website>`.

Sau đó tự làm ba việc công cụ không làm thay:

1. Mở ảnh từng trang, điện thoại và máy tính, đối chiếu TASTE và phong cách đã chọn.
2. Bấm thử theo [FLOW.md](../FLOW.md): từ trang chủ tới từng trang qua menu, Back, nút chính của từng trang,
   form gửi được và có màn kết quả, một nhánh lỗi. Đi hết đường của từng vai trò theo
   [user-roles](user-roles.md) mục 3 và ghi kết quả vào `DESIGN-NOTES.md`.
3. Xem chuyển động thật trong trình duyệt và bản tĩnh khi bật giảm chuyển động.

## 8. Giao

Gửi chủ repo: ảnh mọi trang ở hai cỡ, link bản bấm được, danh sách lỗi đã soát và phần chưa kiểm
(`UNKNOWN`). Phần nhìn ghi `CHƯA DUYỆT`; không tự kết luận đẹp. Bàn giao cho đội dựng theo dạng đã chốt ở bước 1.
