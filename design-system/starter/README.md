# Starter kit

**Starter không bắt buộc.** Nó tiết kiệm công khi phong cách của dự án gần với cấu trúc có sẵn. Phong cách khác
xa (minh hoạ tràn trang, bố cục phá lưới, 3D, trang kể chuyện bằng cuộn) thì dựng từ trang trắng với token
riêng; vẫn dùng được font, checker và `brand.css` làm chỗ khai màu.

Bộ khung để bắt đầu thiết kế app hoặc trang web theo đúng gu trong [`TASTE.md`](../../TASTE.md),
dựng trên token và component của design system này. Cấu trúc màn (bố cục, trạng thái, thứ bậc)
là phần dùng lại được. Bề mặt hiện tại (nền xám, card trắng bo 12px, card nổi bật màu mực xám đen, cố ý trung
tính) chỉ là **chỗ giữ chỗ**: dự án khách hàng thay bằng thương hiệu trong brand
brief ([`BRAND-BRIEF.template.md`](../../BRAND-BRIEF.template.md)).

| File | Là gì |
|---|---|
| [`mobile.html`](mobile.html) | 8 màn app mẫu: trang chủ, danh sách, chi tiết, biểu mẫu, rỗng, đang tải, lỗi, chọn nhanh |
| [`web.html`](web.html) | Trang quản trị mẫu, co giãn từ máy tính xuống điện thoại |
| [`editorial.html`](editorial.html) | **Khung landing mặc định**, kiểu biên tập rút từ `foundations/owner-picks.md`: hai ảnh dọc chia đôi màn (thêm `hero--b` để có hướng chữ lớn trái, một ảnh lệch phải), hàng sản phẩm cuộn ngang, danh sách nhóm chữ lớn, ảnh và câu tuyên bố, form nhận tin có màn kết quả. Dùng cùng [`editorial.css`](editorial.css) và [`editorial.js`](editorial.js) (ba chuyển động có bản tĩnh). Khối `.ph` chỉ là chỗ giữ ảnh: trước khi đưa chủ repo xem, đổi thành `<img data-img>` cùng class tỉ lệ (ảnh của khách hoặc `scripts/find-photos.cjs`); ảnh giữ màu, chọn theo bảng màu của dự án bằng `--brand brand.css`. Màu nhấn là một token cho cả trang (`--ed-accent`, lấy từ `--ds-action-primary-bg` trong `brand.css`): nút chính, gạch chân liên kết, trang đang mở, focus, ô nhập đang gõ |
| [`landing.html`](landing.html) | Khung section kiểu trang bán phần mềm (`--kind landing-saas`), chỉ dùng khi brief đúng loại đó: header, hero, bằng chứng, vấn đề, lợi ích, cách hoạt động, bảng giá, lời khách, câu hỏi, lời mời cuối, footer |
| [`mobile-ios.html`](mobile-ios.html), [`mobile-android.html`](mobile-android.html) | Cùng một luồng 4 màn (danh sách, chi tiết, form, xác nhận phá huỷ) theo chrome iOS và Material 3. Dùng cùng [`native.css`](native.css); bảng đối chiếu trong `PATTERNS.md` |
| [`desktop.html`](desktop.html) | 6 khung app desktop 1440 × 900: tổng quan, danh sách và chi tiết, form nhiều bước, chi tiết đối tượng, cài đặt, đăng nhập chia đôi. Dùng cùng [`desktop.css`](desktop.css) |
| [`web-states.html`](web-states.html) | Trạng thái từng khối của trang web: đang tải, dữ liệu cũ, lỗi, rỗng |
| [`SIGNATURE.md`](SIGNATURE.md) | Cách tạo dấu ấn riêng cho từng dự án, để màn không chỉ là starter kit đổi màu |
| [`PATTERNS.md`](PATTERNS.md) | Quy tắc bố cục cho từng loại màn |
| [`brand.css`](brand.css) | Lớp thương hiệu: màu, nền, bo góc. Giá trị hiện tại là chỗ giữ chỗ; dự án chép ra rồi điền theo brand brief |
| [`app.css`](app.css) | Khối bố cục app mà design system chưa có. Không chứa mã màu |
| [`icons-app.svg`](icons-app.svg) | Icon bổ sung, cùng kiểu với `components/icons.svg` |
| [`inline-icons.py`](inline-icons.py) | Nhúng đúng những icon trang đang dùng vào trang |

## Bắt đầu một dự án

Cách nhanh: `node scripts/new-project.cjs <thư mục dự án> --kind mobile|web|landing|landing-saas|website|desktop|ios|android` làm
bước 1 và phần chép của bước 2 (design system vào `ds/`, đường dẫn CSS đã đổi), kèm brand brief và ghi chú
giao để điền. Làm tay thì theo các bước dưới.

1. Chép `mobile.html`, `web.html` hoặc `desktop.html` sang dự án, giữ thứ tự nạp CSS:
   `fonts.css` → `tokens.css` → `components.css` → `brand.css` → `app.css` (→ `desktop.css`).
2. Chép `brand.css` vào dự án và điền theo brand brief, cả khối sáng lẫn hai khối tối (giống hệt
   nhau), rồi soát bằng `python3 design-system/scripts/check-brand.py <dự-án>/brand.css`. Sau đó
   tạo dấu ấn riêng theo [`SIGNATURE.md`](SIGNATURE.md): đổi ít nhất 3 thứ ngoài màu.
3. Với mỗi màn cần làm, chọn loại màn trong [`PATTERNS.md`](PATTERNS.md), chép khối `.app-phone`
   tương ứng, rồi thay nội dung. Giữ cấu trúc, đừng thêm card nổi bật thứ hai.
4. Thêm hoặc bớt icon xong thì chạy:

   ```sh
   python3 design-system/starter/inline-icons.py <trang.html>
   ```

5. Soát trước khi giao (cần Playwright):

   ```sh
   node skills_UIUX/ui-craft-and-visual-qa/scripts/taste-check.cjs <trang.html> --screenshot qa/
   ```

   Màn desktop và artboard canvas thêm `--width 1440 --height 900 --layout strict`.
   Sửa hết lỗi, xem lại từng cảnh báo, rồi **mở ảnh chụp ra nhìn**.

6. Nối luồng. Các màn trong starter là artboard đặt cạnh nhau: liên kết để `href="#"` và nhiều nút chưa làm gì.
   Prototype giao đi phải bấm được: mỗi liên kết trỏ tới `#id` của màn thật, mỗi nút có tác dụng, việc không
   hoàn tác có bước xác nhận có Hủy. `node scripts/design-check.cjs <trang.html> --kind app` chạy
   [`app-flow`](../../scripts/app-flow.cjs) và báo FAIL khi còn nút chết, `href="#"`, màn không có đường vào, hoặc
   `brand.css` còn nguyên màu giữ chỗ. Chỉ giao artboard minh hoạ thì khai `data-flow-mode="gallery"` trên
   `<main>` và ghi phạm vi trong phần bàn giao; lớp hành vi khi đó là `UNKNOWN`, không phải PASS.

## Giới hạn

- Đây là bản mẫu HTML/CSS để thiết kế và làm prototype, không phải code app native.
- Landing page và website giới thiệu cần hướng nghệ thuật riêng cho từng dự án. [`landing.html`](landing.html)
  chỉ là **khung section** (thứ tự, việc của từng section, cấu trúc HTML), cố ý để trơn với chữ
  trong [ngoặc]. Hướng thị giác lấy từ [`visual-design-direction`](../../skills_UIUX/visual-design-direction/SKILL.md),
  [`landing-page`](../../skills_UIUX/industry-playbooks/references/landing-page.md) và kế hoạch
  thị giác trong [`CRAFT.md`](../../CRAFT.md).
- Mọi tên người, mã số và con số trong màn mẫu là dữ liệu giả.
