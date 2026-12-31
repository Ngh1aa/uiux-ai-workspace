# Scripts

## Ba lệnh ở gốc repo

Chạy từ gốc repo; tất cả chỉ cần Node.

Mặc định mọi checker chỉ soát **chuẩn chất lượng** của `TASTE.md`, đúng với mọi phong cách. Luật phong cách
(gradient, nhiều màu, " · ", dòng phụ dưới tiêu đề, nhãn nút quá 3 từ...) liệt kê ở [`style-rules.cjs`](style-rules.cjs),
chỉ chạy khi thêm `--style toi-gian` (bộ gu trong `foundations/styles/`). Chưa ghi phong cách lấy từ đâu (dòng "Phong cách
lấy từ" của `DESIGN-NOTES.md`, hoặc `--style-source`) thì `design-check` thêm cảnh báo các dấu hiệu mặc định kiểu AI của
[CRAFT mục 2](../../../CRAFT.md) (`--generic`): font mặc định, câu quảng cáo rỗng, hero căn giữa không ảnh, khối giống hệt nhau.

| Lệnh | Việc |
|---|---|
| `node scripts/doctor.cjs` | Kiểm Node, Python, Playwright, Chromium, axe-core, git và in lệnh Python chạy được trên máy này. `--install` cài Playwright, Chromium, axe-core vào thư mục công cụ ngoài repo (`UIUX_TOOLS`, mặc định `~/.uiux-tools`); các checker tự tìm ở đó |
| `node scripts/new-project.cjs <thư mục> --kind mobile|web|landing|landing-saas|website|desktop|ios|android` | Tạo khung dự án: trang starter, `brand.css`, design system chép vào `ds/`, `BRAND-BRIEF.md` và `DESIGN-NOTES.md` (kế hoạch thị giác, màn × trạng thái, cổng duyệt hướng, mẫu ghi luồng) |
| `node scripts/design-check.cjs <trang.html> [--kind app|web|desktop] [--style toi-gian]` | Chạy `static-check`, `flow-check`, `taste-check` (đúng cỡ màn của loại sản phẩm, có chụp ảnh) và `check-brand` khi có `brand.css` cạnh trang; ghi `qa/design-check.json`. Loại `web` từ hai trang chạy thêm `site-check`; có bảng vai trò trong `DESIGN-NOTES.md` thì chạy `role-check` |
| `node scripts/landing-flow.cjs <trang.html>` | Bấm thử thật bằng Playwright: menu trong header, Back, mỗi `form[data-flow-form]` (khoá khi trống, lỗi đúng trường, `[data-result]` khi đúng, Back về form nút không khoá khi ô còn chữ, kết quả nêu đúng mục đã chọn trong `<select>`, không gửi lặp được), liên kết `href="#"` trong nội dung, nút bấm không có tác dụng, form chưa khai `data-flow-form` (`UNKNOWN`), chữ không bị che khi bật giảm chuyển động, tràn ngang, lỗi JavaScript. `design-check --kind web` tự chạy lệnh này |
| `node scripts/app-flow.cjs <trang.html>` | Bấm thử prototype app bằng Playwright, từng điều khiển một: nút và liên kết bấm phải có tác dụng, không `href="#"`, việc không hoàn tác hoặc liên quan tiền có bước xác nhận có Hủy, mỗi `[data-screen]` có đường vào, Back về đúng màn, không lỗi JavaScript. Trang khai `data-flow-mode="gallery"` thì `UNKNOWN`. `design-check --kind app|desktop` tự chạy lệnh này |
| `node scripts/find-photos.cjs "<nhãn>" --out <dự án>/img/chon` | Tải ảnh chụp thật có giấy phép theo nhãn (Open Images, CC BY 2.0), ghi `contact.png` để mở xem và chọn, `CREDITS.md` để giao kèm; `--keep <id,...>` giữ ảnh đã chọn. `static-check` cảnh báo `media-placeholder` khi trang còn khung giữ chỗ ảnh |
| `node scripts/ref-extract.cjs <link \| trang.html> --out qa/ref` | Đo trang mẫu bằng trình duyệt: chữ, màu, hình khối, bố cục từng section, chuyển động, và chỗ mẫu phạm chuẩn chất lượng. Ghi `ref.md` để dán vào ghi chú thiết kế, `ref.json` và ảnh chụp. Chạy lại trên bản dựng để so số đo. Cần Playwright |
| `python3 scripts/ref-palette.py <ảnh mẫu>` | Bảng màu từ ảnh mẫu kèm vai trò gợi ý (nền, chữ, nhấn); `--compare <ảnh bản dựng> --out <ảnh.png>` ghép hai ảnh cạnh nhau để chủ repo so. Cần Pillow |
| `node scripts/role-check.cjs <thư mục dự án>` | Đọc bảng "Vai trò người dùng" trong `DESIGN-NOTES.md` ([cách điền](../../../workflows/user-roles.md)): đường đi của từng vai trò có trang thật và trang trước dẫn được sang trang sau không; cảnh báo vai trò điền dở và trang không ai dùng |
| `node scripts/site-check.cjs <thư mục website>` | Soát liên trang, không cần trình duyệt: liên kết gãy, trang không có đường vào, menu và footer lệch giữa các trang, trang thiếu CSS chung, tên trang khác chữ ở menu |

`design-check` kết luận `FAIL` (có lỗi), `UNKNOWN` (lớp render hoặc brand chưa chạy được) hoặc `CHECKER_PASS`.
Lớp chưa chạy được nêu ngay cạnh kết luận, ví dụ `CHECKER_PASS, thiếu: axe, vai trò người dùng`.
`CHECKER_PASS` chưa phải "Đạt": lớp hành vi (`landing-flow` cho web, `app-flow` cho app và desktop) chỉ bấm luồng
chung, nên vẫn phải mở ảnh và bấm thử luồng riêng của sản phẩm theo [`FLOW.md`](../../../FLOW.md); phần nhìn do chủ repo chấm khi xem ảnh. Các mục dưới đây mô tả từng checker khi cần chạy riêng.

Tài liệu ghi `python3`; máy nào lệnh đó bị chặn hoặc không có (thường gặp trên Windows) thì dùng lệnh
`doctor` in ra, ví dụ `py -3 -X utf8 <script.py>`, hoặc đặt `UIUX_PYTHON`.

## Soát theo gu (`taste-check.cjs`)

Soát trang đã render theo [`TASTE.md`](../../../TASTE.md) trong Chromium, cả chế độ sáng và tối.
Mỗi phần tử có `data-screen="Tên màn"` được soát như một màn riêng.

- **Lỗi:** dấu " · " nối cụm từ, chữ dưới ngưỡng tương phản AA, nhãn điều khiển ngắn bị gãy dòng, nội dung
  tràn ngang hoặc bị khung cha cắt mất, chữ hay nút tràn ra ngoài card (`card-spill`), icon trỏ tới
  symbol không có trong trang (`icon-missing`), hơn một card nổi bật trong một màn, ảnh/font/CSS tải lỗi,
  vi phạm axe-core mức serious/critical (khi có cài axe-core), tràn ngang ở 320 px (với `--reflow`).
- **Cảnh báo:** card có nhiều bán kính bo góc, hơn 3 nhóm màu, vùng chạm dưới 44×44 px, chữ bị cắt
  bằng "…", dòng cuối chỉ còn một chữ, chữ sát mép màn hẹp, heading/nội dung ngắn xuống dòng cần review,
  vân nền phủ kín card chạy qua chữ cỡ lớn (`decor-texture`).
- **Cảnh báo bố cục** (thành lỗi khi thêm `--layout strict`): `void` khoảng trống dọc lớn, `coverage`
  nội dung dồn một bên trên màn rộng, `flat-scale` thang chữ phẳng, `thin-highlight` card nổi bật quá
  mỏng, `table-scroll` bảng phải cuộn ngang ở màn ≥ 1024 px (cột cuối bị khuất). Ngưỡng và cách sửa: [`layout-and-density.md`](../../../foundations/layout-and-density.md).
  Vùng trống có chủ đích đánh dấu `data-whitespace`.

```bash
node skills_UIUX/ui-craft-and-visual-qa/scripts/taste-check.cjs design-system/starter/mobile.html --screenshot qa/
```

Mặc định soát ở 390 px và 1280 px. Ghi `--width` là thay mặc định; website nên dùng
`--width 390 --width 768 --width 1280 --width 1440 --reflow`. `--reflow` thêm một lượt ở 320 px
(tương đương phóng to 400%, WCAG 1.4.10), chỉ bắt tràn ngang; không dùng cho trang có khung điện
thoại cố định. axe-core chạy khi tìm thấy (`npm install axe-core@4` cùng chỗ với Playwright),
`--no-axe` để tắt; kết quả luôn ghi axe đã chạy hay chưa.

Tuỳ chọn: `--root` (thư mục phục vụ file, mặc định thư mục hiện tại), `--width` (lặp được),
`--height`, `--theme light|dark|both`, `--screenshot <thư mục>`, `--json <file>`,
`--layout warn|strict`. Thoát với mã 1
khi có lỗi, mã 2 khi không chạy được. Cần Playwright: script tự tìm qua `NODE_PATH`, `node_modules`
gần đó và thư mục npm toàn cục; không thấy thì in cách xử lý (xem mục "Khi không chạy được taste-check" bên dưới).
Test: `node --test skills_UIUX/ui-craft-and-visual-qa/scripts/taste-check.test.cjs`.

`taste-check.cjs` chỉ lo tham số, phục vụ file và in kết quả. Luật chạy trong trang nằm ở
[`taste-check/`](taste-check/), mỗi nhóm một file: `text.js` (chữ), `card.js` (card và dấu hiệu "AI hoá"),
`layout.js` (bố cục, vùng chạm, panel), `chart.js` (biểu đồ), `generic.js` (dấu hiệu mặc định), `ux.js` (lỗi trải nghiệm); `shared.js` là hàm dùng chung, `audit.js` gọi
các nhóm theo thứ tự cố định. Thêm luật thì sửa đúng file nhóm và thêm test.

Script là tín hiệu tự động, không thay việc mở ảnh chụp ra nhìn.

Luật theo [`TASTE.md`](../../../TASTE.md), là **lỗi**: `demo-note` (ghi chú bản mẫu trên màn), `template-var`
(`{{…}}`), `small-text` (chữ < 12 px), `left-bar` (thanh màu bên trái card), `decor-overlap` (hoạ tiết đè chữ),
`fixed-overlap` (thanh cố định ở đáy che nội dung khi đã cuộn hết). `subtitle` (dòng giải thích phụ dưới tiêu
đề) là cảnh báo phải xem từng chỗ. Nhãn artboard hay gallery nằm ngoài màn thì đánh dấu `data-annotation`.

Lỗi trải nghiệm hay gặp trên website, luôn chạy ở mọi phong cách:

| Luật | Checker | Bắt điều gì |
|---|---|---|
| `placeholder-label` (lỗi) | static | Ô nhập chỉ có placeholder, gõ vào là mất tên ô |
| `image-distorted` (lỗi) | taste | Ảnh bị kéo méo quá 8% |
| `nav`, `popup`, `anchor` (lỗi) | landing-flow | Điện thoại mất menu mà không có nút mở; lớp phủ lúc mở không đóng được; thanh cố định che tiêu đề khi nhảy tới mục |
| `form` (lỗi) | landing-flow | Bỏ trống ô không bắt buộc thì kết quả hiện dòng thiếu giá trị |
| `select-preselected` | static | Ô chọn trong form chọn sẵn mục đầu, dễ gửi nhầm |
| `input-type`, `input-zoom` | static, taste | Ô điện thoại, email không mở đúng bàn phím; chữ ô nhập dưới 16 px làm iPhone tự phóng to |
| `vague-error`, `vague-link`, `foreign-label` | static | Lời lỗi không nói cách sửa; nhiều "Xem thêm" dẫn tới nơi khác nhau; nút tiếng Anh trên trang tiếng Việt |
| `phone-plain` | static | Số điện thoại ở chân trang không bấm gọi được |
| `first-action`, `popup-on-load`, `line-length` | taste | Nút chính nằm dưới màn đầu trên điện thoại; lớp phủ che trang khi mở; dòng chữ quá 105 ký tự |

Luật dashboard và biểu đồ, theo [`data-visualization-and-dashboard-ux`](../../data-visualization-and-dashboard-ux/SKILL.md).
Không cần đánh dấu gì thêm: script tự nhận canvas, SVG có đường/cột/vòng, `[role="img"]` có vạch, donut
`conic-gradient` và `[data-chart]`.

- **Lỗi:** `chart-donut` donut/pie quá 3 phần; `chart-name` biểu đồ không có tên cho trình đọc màn hình.
- **Cảnh báo:** `chart-gauge` vòng tiến độ cho một con số; `chart-values` cột không có giá trị đọc được;
  `chart-legend` chú giải ô màu tách khỏi biểu đồ; `status-series` màu dữ liệu trùng sắc màu trạng thái.
- **Cảnh báo bố cục** (thành lỗi với `--layout strict`): `panel-void` panel trong lưới trống đáy vì hàng kéo
  giãn; `panel-orphan` panel lẻ ở hàng cuối.

Luật card và dấu hiệu "AI hoá", theo bộ gu [`toi-gian`](../../../foundations/styles/toi-gian.md); phần lớn là luật phong cách, chỉ chạy với `--style toi-gian` (danh sách ở [`style-rules.cjs`](style-rules.cjs)). Card là khối có nền, viền hoặc
bóng, bo ≥ 8 px, cao ≥ 72 px, không phải nút, nav, figure hay landmark.

- **Lỗi:** `card-padding` padding bốn cạnh lệch nhau quá 2 px (padding 0 để khối con lo lề thì bỏ qua);
  `emoji` emoji trong chữ.
- **Cảnh báo bố cục** (thành lỗi với `--layout strict`): `card-inset` khoảng từ mép card tới nội dung, trên và
  trái, lệch quá 8 px (nội dung căn giữa thì bỏ qua); `card-wide` card ≥ 360 px mà nội dung chiếm dưới 55% bề ngang.
- **Cảnh báo:** `gradient-surface` nền hay chữ gradient có màu (ảnh thật, mặt thẻ ngân hàng thì gắn `data-artwork`);
  `glow` bóng màu phát sáng; `tile-rainbow` ≥ 3 ô cùng loại tô ≥ 3 sắc khác nhau; `eyebrow` từ hai tiêu đề trở
  lên có nhãn nhỏ phía trên.

App nhiều màn chọn màn bằng query: `taste-check.cjs "app.html?screen=home" --layout strict`.
Ca gốc: [Nova Home](../../data-visualization-and-dashboard-ux/references/nova-dashboard-case.md).

### Khi không chạy được taste-check

Theo thứ tự:

1. Cài Playwright ngoài repo, một lần cho cả máy, rồi chạy lại: `node scripts/doctor.cjs --install`
   (vào `~/.uiux-tools`; không cần đặt `NODE_PATH`).
2. Mạng chặn, không cài được: mở trang bằng trình duyệt có sẵn trong phiên, chụp 390 px và 1280 px ở
   cả sáng và tối, soát bằng mắt, đối chiếu từng dòng của [`TASTE.md`](../../../TASTE.md).
3. Luôn chạy thêm `static-check.cjs` (không cần cài gì).

Khi giao, ghi rõ đã soát bằng cách nào và phần nào chưa soát được. Không nói "đã đạt" khi mới chỉ
soát tĩnh.

Trên website, section/header/footer full-bleed là vùng bố cục, không tự động tính là card nổi bật.
Các card thật và canvas `data-screen` vẫn được kiểm tra. Khi runtime thay nguồn ảnh, request cũ
bị hủy được ghi cảnh báo; ảnh hiện tại chưa tải được vẫn là lỗi. Mọi tín hiệu cần đối chiếu brief
và render, không phải bằng chứng luồng dữ liệu hay khả năng sử dụng đã đạt.

## Soát tĩnh khi không có trình duyệt (`static-check.cjs`)

Chỉ cần Node, không cài gì. Đọc mã nguồn trang và CSS cục bộ nó nạp, bắt những lỗi thấy được mà
không cần render: dấu " · " nối cụm từ, thiếu `lang`/viewport/`title`, viewport chặn phóng to, ảnh
thiếu `alt`, nút hoặc liên kết không có tên, chữ "Lorem ipsum"; cảnh báo màu viết cứng ngoài token,
`transition: all`, bỏ outline mà không có `:focus-visible`, chữ dưới 12px, emoji làm icon.

```bash
node skills_UIUX/ui-craft-and-visual-qa/scripts/static-check.cjs <trang.html>
```

Không đo được tương phản thật, tràn chữ hay gãy dòng, nên không thay được taste-check.
Test: `node --test skills_UIUX/ui-craft-and-visual-qa/scripts/static-check.test.cjs`.

## Soát lớp thương hiệu (`design-system/scripts/check-brand.py`)

Soát `brand.css` của dự án chồng lên design system: mọi cặp chữ/nền ở chế độ sáng và tối, hai khối
tối có giống nhau không, tên token có gõ nhầm không. Chỉ cần Python.

```bash
python3 design-system/scripts/check-brand.py <dự-án>/brand.css
```

## Phạm vi kiểm tra

`taste-check` kiểm trang ở state đã render; nó không tự đi qua mọi hover/focus, seed dữ liệu,
auth hay nhánh lỗi. Các tình huống đó cần browser test của dự án hoặc thao tác review riêng.
Giữ [elementary visual sanity checklist](../checklists/elementary-visual-sanity-gate.md) để soát
matched foreground/surface, state và crop khi shared owner thay đổi. Các thuộc tính khai báo crop
không thay cho mở ảnh thật. Không suy ra coverage mà lệnh đã chạy chưa thực hiện.


## Soát luồng (`flow-check.cjs`)

Chỉ cần Node. Đọc cây HTML nguồn bằng tokenizer có trạng thái; không thực thi JS và không suy ra
đồ thị điều hướng hay nghiệp vụ từ regex. Dùng cùng browser test của dự án:

```sh
node skills_UIUX/ui-craft-and-visual-qa/scripts/flow-check.cjs page.html --mode prototype --json qa/flow-source.json
node --test skills_UIUX/ui-craft-and-visual-qa/scripts/flow-check.test.cjs
node --test design-system/tests/gom-moc-flow.test.cjs
```

- `errors` / `FAIL`: liên kết giữ chỗ hoặc đích fragment thiếu trong nguồn khi không có khả năng
  JS xử lý; biến mẫu/ghi chú nội bộ trong text; khai báo rủi ro cao nhưng cố tình bỏ review.
- `warnings` / `WARN`: `no-entry`, `no-confirm`, `no-result`, `disabled-reason`, `row-mismatch`,
  `label-long`, `time-no-date`, `caption` cần xem từng chỗ; quy tắc gốc ở `TASTE.md` không có ngoại lệ ngoài brief. Các nhóm có thể trở
  thành lỗi chắc chắn khi có hợp đồng tường minh. Không lấy từ khóa để kết luận giao dịch xảy ra.
- `unknown` / `UNKNOWN`: event handler, submit form, thao tác tại chỗ, Back và navigation động cần
  kiểm hành vi thực tế. `static_status: PASS` và exit 0 chỉ nghĩa không thấy lỗi chắc chắn trong
  nguồn; `flow_status` luôn `UNKNOWN` ở lớp này. Không đổi UNKNOWN thành PASS trong báo cáo.
- `--mode gallery` hoặc `data-flow-mode="gallery"`: artboard không hứa hoạt động như prototype.
  Màn gốc đầu tiên, `data-entry`, `data-deep-link` có thể không có đường vào nội bộ.
- `data-confirm` hoặc dialog/alertdialog cho bước review; `data-confirm-action` và `data-result`
  mô tả hợp đồng kết quả. `data-review="inline|undo"` mô tả lựa chọn theo hậu quả. Metadata là
  chỉ dẫn kiểm tra, không chứng minh hành vi hoạt động.
- Nhãn số và chọn giờ hợp lệ; ngày có thể ở tiêu đề màn, `datetime` hoặc ngữ cảnh. Đơn vị biểu đồ,
  nguồn, thời điểm cập nhật và nhãn minh họa được giữ khi hữu ích. “Thu gọn” không phải thu tiền.

Fixture hợp lệ, sai và ngoại lệ cho cả 10 nhóm nằm trong `flow-check.test.cjs`. Booking regression
chạy 390/1280 px, sáng/tối: root → review → kết quả, Back/sửa, tổng tiền, đúng lớp/khách, buổi kín và
chọn lại, modal Escape/focus, lịch .ics. Đây là kiểm browser trên fixture, chưa xác minh backend,
thiết bị native hoặc người dùng thật.

| Checker | Chịu trách nhiệm |
|---|---|
| `static-check` | HTML/CSS cơ bản, accessible name, metadata, placeholder nội dung (Lorem/John Doe) |
| `taste-check` | State đã render, layout, contrast, reflow, tài nguyên và axe; không đi luồng |
| `flow-check` | Liên kết/hợp đồng nguồn và tín hiệu cần kiểm; biến template; không đo thị giác |
| Browser tests | Hành động thật, dữ liệu, đối tượng/vai trò và khôi phục theo kịch bản cụ thể |

`dead-link` chỉ nằm ở flow-check, không báo trùng `href` trong static-check. Một số phép đo như
accessible name/contrast có thể được checker tĩnh hoặc render kiểm ở tầng bằng chứng khác nhau;
không cộng lặp chúng thành nhiều lỗi nghiệp vụ.

Trên Windows, chạy Python với `python -X utf8 ...` hoặc `$env:PYTHONUTF8='1'`; đọc/ghi file UTF-8.
Node đã dùng `utf8` cho source/JSON. Không suy từ chữ console sai encoding rằng dữ liệu nguồn hỏng.

`--locale vi-VN` chọn locale trình duyệt cho ngày/số/control bản địa. Benchmark ghi locale này tường minh; không suy format từ screenshot ở locale khác.
