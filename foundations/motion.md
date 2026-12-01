# Chuyển động

Khi nào có chuyển động, nhanh bao nhiêu, theo đường cong nào. Mẫu code ở skill
[`motion-and-microinteractions`](../skills_UIUX/motion-and-microinteractions/SKILL.md).

## 1. Chỉ khi có việc

Mỗi chuyển động phải làm một trong bốn việc, nếu không thì bỏ: **phản hồi** (nút lún, công tắc trượt),
**liên tục** (sheet trượt từ đáy, chi tiết mở từ dòng được chọn), **trạng thái** (tiến độ, dấu tích khi lưu),
**chú ý** (badge mới nảy một lần). Thêm việc thứ năm khi phong cách chọn: **cá tính** (nhân vật nhún nhảy, nền
chuyển động, chuyển cảnh vui nhộn, kể chuyện theo cuộn ở mục 4). Mặc định app và màn quản trị chỉ dùng bốn việc
đầu; phong cách vui nhộn hay thương hiệu mạnh được dùng cả năm, miễn không làm chậm thao tác và có bản tĩnh.

## 2. Thời lượng và đường cong

| Token | Thời lượng | Dùng cho |
|---|---|---|
| `duration.fast` | 120 ms | Hover, nhấn, công tắc, tooltip |
| `duration.base` | 200 ms | Menu, đổi tab, toast |
| `duration.slow` | 320 ms | Sheet, modal, chuyển màn |

Không thao tác nào chờ quá ~400 ms; đóng nhanh hơn mở (70–80%). `easing.enter` cho vật xuất hiện,
`easing.exit` cho vật rời đi, `easing.standard` cho vật di chuyển; `linear` chỉ cho thanh tiến độ.
Hiệu ứng nảy chỉ cho phản hồi vui (thả tim), không cho modal hay sheet.
Chỉ animate `transform` và `opacity`; mở rộng chiều cao bằng `grid-template-rows: 0fr → 1fr`.

## 3. Giảm chuyển động

Khi hệ điều hành bật giảm chuyển động: thay trượt và phóng bằng mờ dần hoặc đổi ngay, tắt chuyển động tự chạy,
giữ phản hồi trạng thái. Chuyển động tự chạy quá 5 giây phải có nút dừng (WCAG 2.2.2).

Tự kiểm: quay màn ở 0,25×; bật giảm chuyển động và đi lại luồng chính; bấm liên tục 5 lần xem có chồng hay khoá.

## 4. Website thương hiệu và landing

Theo 9 trang chủ repo chọn ([`owner-picks.md`](owner-picks.md)). Hai nhịp, không trộn:

- **Nhịp kể chuyện:** chữ trồi từng dòng, khối hiện ra, ảnh nở, đổi màu section. 0,8–1,4 s,
  `cubic-bezier(.16,1,.3,1)` hoặc `(.165,.84,.44,1)`, trễ 60–100 ms giữa các dòng. Bắt đầu khi khối qua 75–90%
  chiều cao màn. Hiệu ứng gắn với cuộn thì chạy theo vị trí cuộn, không theo thời gian.
- **Nhịp thao tác:** rê chuột, nút, menu. Giữ bảng mục 2.

Cuộn mượt cho chuột (R8) không tính là hiệu ứng kể chuyện; nên bật khi trang có hiệu ứng theo cuộn.
Mặc định mỗi trang khoảng 3 loại hiệu ứng kể chuyện; nhiều hơn khi phong cách cần, miễn trang vẫn mượt. Màn chờ có logo dưới 1,2 s, chỉ lần đầu trong phiên. Công thức dựng
sẵn kèm bản tĩnh: [`motion-recipes/index.html`](motion-recipes/index.html).

Nguồn chính: Material 3 *Motion*, Apple HIG *Motion*, MDN `prefers-reduced-motion`.
