# Chi tiết thực hành

Mở khi gặp điều kiện nêu trong SKILL.md. Quy trình và thứ tự đọc chỉ do WORKFLOWS.md sở hữu.

Các mục trong [TASTE.md](../../../TASTE.md) (chuẩn chất lượng) là lỗi, không phải "dấu hiệu cần xem xét"; TASTE
thắng phần dưới. Luật phong cách (thanh màu trái, " · ", dòng giải thích phụ...) chỉ là lỗi khi dự án dùng bộ gu
có các luật đó, ví dụ [`toi-gian`](../../../foundations/styles/toi-gian.md).

# UI Craft & Visual QA

## Goal

Biến UI từ “đã code” thành **coherent, intentional, production-grade**.

## Non-negotiable evidence rule

Với substantial UI/redesign work, **source code + build success không phải visual QA**.

Muốn kết luận `PASS` phải có actual rendered evidence của implementation và phải **mở/inspect bằng mắt** evidence đó. Evidence phù hợp có thể là live/local browser, screenshots hoặc equivalent render capture.

Nếu không thể render/capture/inspect implementation:

- ghi `VISUAL QA: BLOCKED` hoặc `UNVERIFIED`;
- nêu blocker cụ thể;
- không gọi UI `finished`, `polished`, `visually verified` hoặc `production-grade`;
- không dùng static assertions/CSS grep thay cho nhìn giao diện thật.

## Expert defaults

When the target has no design system for a decision, start from the numeric defaults in
[craft standards](../references/craft-standards.md) (spacing, type, colour, elevation, motion, states,
polish pass) and, for product software, [web app patterns](../references/web-app-patterns.md).
Project tokens and brand rules override them. Score rendered work with the
[quality bar rubric](../../design-critique-and-rationale/references/quality-bar-rubric.md).

## Mandatory elementary visual sanity gate

Trước khi chấm craft/aesthetic sâu hơn, chạy [Elementary Visual Sanity Gate](../checklists/elementary-visual-sanity-gate.md) khi task là substantial visual work, multi-page/whole-site, production-candidate/release, hoặc remediation của một lỗi obvious mà QA trước đã bỏ lọt.

Các failure sau là **hard blockers** dù build/CI/screenshot generation xanh:

- important text chỉ nhìn thấy khi bôi đen/select;
- foreground và rendered surface gần như cùng màu (`1:1` hoặc visually equivalent);
- button/CTA label biến mất ở hover/focus/active/disabled;
- shared surface đổi light↔dark nhưng descendant foreground/link/icon/button không được audit lại;
- CSS intended color đúng nhưng computed color bị selector/cascade layer khác override;
- hero/feature media cắt mất face/head/focal subject một cách không có chủ đích.

Deep review có thể dùng representative routes, nhưng **shared-owner elementary sanity không được chỉ sample**. Nếu header/footer/nav/button token/theme/shared surface bị đổi, phải smoke/check mọi route/template mà owner đó render.

Với trang HTML tĩnh hoặc prototype, chạy [`scripts/taste-check.cjs`](../scripts/README.md#soát-theo-gu-taste-checkcjs) trước khi review bằng mắt: nó bắt tương phản, tràn chữ, gãy dòng, dấu " · ", số card nổi bật, bo góc và vùng chạm theo `TASTE.md`. Hết lỗi rồi vẫn phải mở ảnh chụp ra nhìn.

## Review order

Không bắt đầu bằng shadow/radius. Review từ macro đến micro:

1. Elementary visual sanity: visibility, state contrast, cascade/specificity, focal crop.
2. Page purpose và visual hierarchy.
3. Cross-page composition / template monotony.
4. Section rhythm và density.
5. Grid/alignment.
6. Typography/readability.
7. Components/states.
8. Imagery/icon consistency + native asset quality.
9. Text-on-image legibility.
10. Micro-details/motion.

## Mandatory cross-page review

Với multi-page website, capture representative **top-of-page screenshots side-by-side** trước khi soi micro-detail.

Review ít nhất các primary page roles khác nhau và hỏi:

- first visual anchor có phản ánh đúng page task không?
- hero/top-of-page có bị copy cùng shell rồi thay copy/image không?
- page nào cần map, floor plan, product object, evidence, form, data, timeline... nhưng lại bị ép thành image banner?
- hierarchy giữa các page có đủ khác để người dùng hiểu “mình đang ở page loại gì”, nhưng vẫn cùng brand system?
- navigation/tokens/signature motif tạo consistency hay toàn layout đang tạo monotony?

Với site có 5+ materially different primary page roles, nếu gần như toàn bộ top-of-page dùng một composition family mà không có documented rationale, mặc định là **P1 design-system/composition issue**.

## Anti-generic UI checks

### Checklist review ảnh — đủ 7 dấu hiệu

Với mỗi representative route/viewport/state trong phạm vi visual review, ghi nhận **đủ 7 dấu hiệu** dưới đây sau khi mở ảnh hoặc live render. Đây là cách phát hiện lựa chọn thiếu chủ đích, **không phải bộ nhận diện tác giả AI hay danh sách cấm phong cách**. Neon, dark mode, glow, emoji, gradient tím, card, thanh màu và status dot có thể phù hợp với brand/task; sự hiện diện của chúng không tự tạo thành lỗi.

| ID | Dấu hiệu cần kiểm tra trên ảnh | Vai trò hoặc vấn đề cần xác minh |
|---|---|---|
| AI-01 | Nhiều màu neon/high-chroma cạnh tranh | Map màu vào primary action, supporting, neutral, semantic hoặc brand role; kiểm xem decision object/CTA còn thắng về hierarchy hay mọi thứ cùng nổi bật. |
| AI-02 | Dark mode kèm glow/bloom/aurora trang trí | Dark mode có phù hợp context; từng effect hỗ trợ feedback, orientation, hierarchy hoặc brand expression cụ thể thế nào; kiểm legibility và mức cạnh tranh với content. |
| AI-03 | Emoji thay icon, bullet hoặc navigation | Giải thích vai trò tone/content hoặc interaction; kiểm consistency, cách render và accessible label. Emoji trong giao tiếp có thể đúng, nhưng không được làm action khó hiểu hoặc phá icon system. |
| AI-04 | Gradient tím–indigo dùng mặc định khắp nơi | Trace màu/effect về brand hoặc mục tiêu trang; kiểm chỗ nào cần nhấn, contrast và việc gradient có bị lặp như filler. Không coi màu tím là lỗi tự thân. |
| AI-05 | Mọi block thành card hoặc card lồng card | Mỗi lớp card phải có grouping, comparison, interaction hoặc hierarchy role rõ; cân nhắc proximity, whitespace, divider và typography nếu border/surface không thêm nghĩa. |
| AI-06 | Thanh màu bên trái nhiều block, mỗi block một màu | Mỗi màu/bar biểu đạt selection, category, severity, wayfinding hoặc brand role nào; mapping phải nhất quán và không tạo rainbow emphasis vô nghĩa. |
| AI-07 | Status dot không có trạng thái xác định | Nối dot với named state và nguồn dữ liệu/điều kiện thay đổi thực tế; có text label/legend và không dựa vào màu đơn thuần. Nếu chỉ là motif trang trí, phải nhận diện rõ như decoration, không gợi trạng thái online/live/health giả. |

Mỗi dấu hiệu dùng **đúng một kết luận**:

- `không xuất hiện` — không quan sát thấy trong scope đã inspect; ghi route, viewport/state và ảnh/vùng đã kiểm, không bịa tọa độ của phần tử không tồn tại.
- `có mục đích rõ` — có xuất hiện; ghi mọi vị trí liên quan hoặc nhóm vị trí có cùng owner/role, rationale cụ thể và bằng chứng rendered cho thấy vai trò đó hoạt động. “Modern”, “premium” hoặc “brand yêu cầu” không kèm nguồn/biểu hiện cụ thể chưa đủ.
- `cần sửa` — có xuất hiện nhưng vai trò không rõ, mapping sai hoặc gây vấn đề hierarchy/usability/brand; ghi vị trí, impact, severity, owning component/token/composition và cách sửa/re-test.

Ghi vào visual QA report hiện có, mỗi dấu hiệu một dòng; nếu cùng dấu hiệu vừa có vị trí hợp lý vừa có vị trí lỗi, dùng `cần sửa` và liệt kê riêng hai nhóm để không che lỗi:

```text
ID | kết luận | route + viewport + data/interaction state | capture/link + vùng/element (tọa độ nếu cần) | role/rationale + source/observed evidence | issue/severity/owner + fix/re-test khi cần
```

Màu, effect, card và status phải giải thích được **vai trò**, không chỉ mô tả CSS. Với status, screenshot chứng minh appearance; named-state/data binding cần đối chiếu source/runtime, không suy ra service đang online chỉ từ dot xanh. Với lựa chọn brand có chủ đích, ghi source constraint và kiểm hierarchy/accessibility thực tế thay vì loại bỏ phong cách đó.

Nếu ảnh thiếu, chưa mở, bị crop mất vùng cần kiểm hoặc chưa render state cần thiết: ghi scope/evidence gap là `UNVERIFIED`/`BLOCKED`, để kết luận tương ứng chưa hoàn tất; **không** điền `không xuất hiện`. Không suy rộng representative review thành all-route coverage; shared-owner elementary sanity vẫn theo coverage gate hiện có.

Checklist chỉ hoàn tất khi đủ 7 kết luận có evidence cho scope đã khai báo. `cần sửa` phải được đưa vào fix loop; DUE-NOW P0/P1 chặn handoff theo gate hiện có, không được bù bằng điểm trung bình. Sau sửa, recapture cùng scope và cập nhật kết luận. Một checklist điền đủ không tự chứng minh UI đẹp hoặc đã được người dùng xác nhận.

### Các pattern liên quan

Tiếp tục cảnh báo nếu xuất hiện hàng loạt pattern thiếu rationale:

- Mọi section đều là card bo tròn.
- Gradient/glass/shadow dùng khắp nơi.
- Mọi title đều centered.
- Icon nằm trong badge tròn chỉ để trang trí.
- Section lặp `heading + 3 cards` liên tục.
- Nhiều màu accent cạnh tranh.
- Hero quá nhiều label/badge/CTA.
- Nhiều primary page dùng cùng `copy + image` hero chỉ đổi text/asset.
- Domain-native decision objects bị đẩy xuống dưới để nhường hero cho ảnh trang trí.

Nếu brand yêu cầu minimal, editorial, institutional, luxury... phải để visual grammar phản ánh đúng personality, không dùng default SaaS template.

## 5-second first-impression test

Cho mỗi primary page screenshot, trong 5 giây phải trả lời được:

1. Đây là page về việc gì?
2. Thứ quan trọng nhất user nên nhìn thấy là gì?
3. Primary action là gì?
4. Visual này có thuộc brand/domain này không, hay có thể đổi logo cho project khác?

Nếu không trả lời được, chưa xuống micro-polish; quay lại hierarchy/composition owner.

## Spacing audit

- Kiểm vertical rhythm giữa section, heading, paragraph, controls.
- Chỉ dùng spacing scale; exception phải có lý do.
- Parent dùng `gap`; tránh margin ngẫu nhiên giữa siblings.
- Cùng một relationship phải có cùng khoảng cách.

## Typography audit

- H1/H2/H3 khác nhau đủ rõ nhưng không nhảy scale vô lý.
- Body line-height và line length dễ đọc.
- Button/nav text không quá nhỏ.
- Font weight không dùng thay cho hierarchy duy nhất.
- Vietnamese diacritics và font fallback phải render tốt nếu site tiếng Việt.
- Large display text phải được inspect tại narrow/mobile widths; `clamp()` tồn tại không chứng minh chữ không overlap/clip.

## Alignment audit

- Text, image, card, CTA bám cùng grid line.
- Optical alignment được phép nhưng phải có chủ đích.
- Không để container widths thay đổi tùy page vô lý.

## Color/contrast and brand-role audit

Không chỉ check palette tồn tại. Kiểm actual rendered states:

- logo trên mọi nav/background state;
- CTA text/icon trên default/hover/focus;
- active nav/link states;
- text trên image/gradient/overlay;
- muted/meta text readability;
- accent color có semantic/brand role hay bị rải ngẫu nhiên.

Một logo hoặc CTA biến mất vì white-on-white / low contrast là P0/P1 visual defect tùy mức ảnh hưởng và phải chặn handoff.

### Surface-pair integrity

`background/surface` và `foreground/content` là **một contract**, không phải hai chỉnh sửa độc lập.

Khi một shared surface đổi màu/theme:

- audit computed text/link/icon/divider/control colors trong cùng commit/change set;
- kiểm cascade layer và specificity thắng thật trong browser;
- không coi source declaration là evidence nếu computed style khác;
- nếu shared owner xuất hiện trên nhiều route, elementary visibility scan phải phủ mọi affected route/template.

Một fix đổi `background` nhưng không xét foreground descendants là incomplete và phải FAIL gate.

## Text-on-image legibility gate — hard gate

Text đặt trên photography/video/variable imagery phải được kiểm ở **actual crop hiện tại**, không dựa trên average image brightness hay một screenshot đẹp duy nhất.

Kiểm:

- vùng sáng nhất và tối nhất phía sau text;
- crop desktop/tablet/mobile;
- ảnh thay đổi theo CMS/content khi applicable;
- default/hover/focus nếu text là interactive;
- font weight/size thực tế;
- text color có bị cascade/specificity ghi đè không.

Nếu background luminance thay đổi và readability không ổn định, ưu tiên một trong:

1. **local contrast backplate/scrim** ngay sau text;
2. directional gradient chỉ ở vùng text;
3. reposition text vào safe area ổn định;
4. tách text khỏi ảnh.

Không làm tối toàn bộ ảnh quá mức chỉ để cứu chữ nếu local treatment giải quyết được.

Các anti-pattern phải FAIL:

- text màu tối nằm trực tiếp trên ảnh tối/chuyển động;
- white text trên vùng ảnh sáng mà không có stable contrast treatment;
- global overlay làm ảnh mất detail nhưng text vẫn khó đọc;
- CSS owner nói `color:#fff` nhưng selector tổng quát có specificity cao hơn khiến rendered text thành màu khác;
- text panel chạm/cắt nhau ở mobile;
- chỉ test một crop desktop.

Nếu nội dung quan trọng không đọc được ngay → P0/P1 tùy task impact.

## Human-subject / focal-crop gate — hard gate when applicable

Nếu hero/feature media có người hoặc focal subject rõ:

- inspect actual rendered crop ở mọi viewport/pressure point trong declared scope;
- `object-fit: cover` hoặc một giá trị `object-position` không phải evidence;
- face, eyes, top of head hoặc primary identifying feature không được bị cắt vô lý;
- kiểm overlay/panel có che subject không;
- nếu một asset không sống được qua các crop cần thiết, dùng responsive art direction/alternate crop/layout thay vì ép một `cover` crop.

Crop obvious sai ở primary hero/decision media là P1; nếu làm mất nội dung quyết định chính có thể P0.

## Raster native-resolution / media-quality gate — hard gate

Trước khi dùng raster asset làm hero, diagram, floor plan, map, card lớn hoặc full-width object:

- inspect intrinsic pixel dimensions khi tooling cho phép;
- inspect file quality/compression và source provenance;
- so intrinsic size với rendered CSS box + target DPR;
- kiểm `object-fit`, crop và scaling;
- ưu tiên SVG/PDF/vector hoặc higher-resolution first-party asset cho diagrams khi có;
- nếu chỉ có thumbnail/low-resolution raster, **không phóng thành hero**.

Decision rule:

```text
low-resolution raster + large rendered box
→ replace with higher-resolution/vector source
OR
→ reduce rendered size and label it as preview
OR
→ choose another verified high-resolution decision object
```

Không dùng CSS filter/contrast/sharpen như cách “sửa” một asset thiếu resolution.

Blur/pixelation obvious ở target viewport là P1 visual-quality defect; nếu diagram cần đọc để user quyết định mà unreadable thì có thể P0.

## State audit

Mọi interactive component kiểm: default, hover, focus-visible, active, disabled, loading, error và selected/expanded nếu có.

Không chỉ nhìn xem state “có CSS”. Kiểm label/icon thực tế vẫn nhìn thấy được trên rendered surface và selector winning state đúng như intended contract.

## Responsive visual QA

Tại mobile/tablet/desktop kiểm riêng theo declared scope:

- Reading order.
- Crop ảnh.
- Line wrapping ở title/button/nav.
- Touch target.
- Overflow.
- Sticky/fixed elements che content.
- Density và white space.
- Hero/page composition có được **recomposed** hay chỉ stack/shrink desktop.
- Overlay labels/pseudo-elements có va chạm, clip hoặc chồng chữ không.
- Text-on-image safe zone còn tồn tại sau crop không.
- Raster/diagram có bị phóng lớn hơn mức source chịu được không.

## Evidence set

Trước done, với substantial multi-page website nên có tối thiểu:

- desktop representative captures theo project target;
- mobile representative captures khi mobile nằm trong scope;
- tablet/intermediate width khi layout có risk và nằm trong scope;
- cross-page top-of-page montage/contact sheet;
- changed interactive state capture nếu state visual quan trọng;
- text-on-image examples có actual crop;
- large media/diagram examples đủ để đánh giá sharpness;
- all-affected-route elementary sanity scan khi shared owner thay đổi.

Không bắt buộc một viewport cố định cho mọi project; chọn theo audience/device evidence. Nhưng không được inspect ngoài declared scope rồi suy ra `fully responsive`.

Ghi issue severity P0/P1/P2 và phân biệt:

- `[product]` actual rendered UI sai;
- `[evidence]` screenshot/capture/render artifact không đủ để kết luận.

## Fix loop

`capture → inspect elementary sanity → inspect macro → log P0/P1/P2 → fix owning component/token/composition/media source → recapture → compare`

- P0/P1 phải được xử lý hoặc ghi rõ blocker trước handoff.
- Không sửa micro-detail P2 trong khi composition/hierarchy P1 còn sai.
- Nếu user phải chỉ ra một lỗi obvious mà rendered evidence lẽ ra đã phát hiện, thêm lỗi đó thành regression check/checklist cho **project và owning skill/eval** thay vì chỉ vá project.
- Nếu defect do media source không đủ chất lượng, sửa source/media strategy trước khi thêm visual effect để che lỗi.

### Cải thiện giao diện hiện có

- Chọn cỡ việc theo [WORKFLOWS](../../../WORKFLOWS.md); skill này không có quy trình định tuyến riêng.
  Khi cần đổi hướng toàn site hoặc IA, dùng track redesign và `website-audit-and-redesign`.
- Được nhờ thiết kế lại một sản phẩm đã có code (không chỉ polish) thì theo
  [`brownfield-redesign`](../../brownfield-redesign/SKILL.md). Polish cũng sửa ở token và CSS đang sở hữu
  thành phần, không thêm file đè nạp sau cùng.
- Đối chiếu source và render trước khi sửa. Ghi phần cần giữ: brand, ý nghĩa nội dung, hành trình,
  URL có giá trị SEO, interaction/API đang hoạt động và token/component đúng hiện có.
- Mỗi finding cần vị trí, evidence, tác động, nguyên nhân, owner cần sửa và cách kiểm lại;
  tránh đổi style chỉ vì sở thích. Nếu người dùng yêu cầu redesign, không hạ thành polish CSS.
- Ưu tiên sửa shared owner cho lỗi lặp lại. So before/after với cùng nội dung, viewport và state;
  kiểm tra tác vụ chính, quay lại sửa và dữ liệu xác nhận theo WORKFLOWS.

### Soát prototype

- Ghi ai xem, điều họ cần hiểu và đường demo từ đầu đến cuối; chọn signature moment theo brief.
  Áp dụng rubric/craft hiện có, không tạo một thang điểm hay gate riêng cho prototype.
- Thử các trạng thái demo thực sự đi tới được; không chỉ đặt các nhãn loading/error/success lên
  một trang rồi coi luồng đã hoạt động. Nêu rõ dữ liệu giả định và tác vụ mô phỏng.
- Dùng nội dung dài, dấu tiếng Việt và các giá trị biên để thử bố cục. Kiểm squint/5-second theo
  mục hiện có; tự đánh giá không phải bằng chứng người dùng hiểu hay thích thiết kế.
- UI demo được kiểm chứng không tự chứng minh backend, thanh toán, SMS, app native hoặc production.

## Acceptance criteria

- [ ] Actual rendered implementation đã được mở/inspect; nếu không thì status là BLOCKED/UNVERIFIED, không PASS.
- [ ] Elementary Visual Sanity Gate đã chạy khi applicable và không còn DUE-NOW P0/P1.
- [ ] Shared surface/background changes có matched foreground/state audit và không còn cascade/specificity mismatch.
- [ ] Shared owner change có all-affected-route sanity coverage.
- [ ] Không có spacing/alignment inconsistency rõ ràng.
- [ ] Không có component variant trùng chức năng.
- [ ] Visual hierarchy đọc được trong 5–10 giây.
- [ ] Cross-page composition không rơi vào template monotony vô lý.
- [ ] Checklist 7 dấu hiệu có kết luận, vị trí/scope và role/evidence; không biến evidence gap thành `không xuất hiện` hoặc cấm phong cách có chủ đích.
- [ ] Primary page roles có first visual anchor phù hợp user task.
- [ ] Responsive claims đúng declared scope; mobile không bị “compressed desktop” khi mobile in-scope.
- [ ] Focus/error/loading states nhìn thấy được.
- [ ] Logo/nav/CTA vẫn rõ ở các background/state thực tế.
- [ ] Text-on-image có stable local contrast ở representative crops/viewports.
- [ ] Human/focal-subject media không bị crop vô lý ở declared viewports.
- [ ] Large raster/media không bị obvious upscaling blur ở target viewport.
- [ ] Overlay/pseudo labels không overlap/clip ở mobile/intermediate widths khi in-scope.
- [ ] UI phản ánh brand/domain thay vì generic template.

## Hướng dẫn con

Các skill trước đây tách riêng, nay gộp vào đây. Chỉ mở hướng dẫn con khi việc đang làm khớp cột bên phải.

| Hướng dẫn | Mở khi |
|---|---|
| [`visual-redesign-delta-gate`](../references/visual-redesign-delta-gate.md) | Hard gate cho substantial redesign để chặn failure mode "code thay nhiều nhưng website nhìn vẫn như cũ". Bắt buộc so before/after cùng viewport, kiểm silhouette/composition/page-role diversity và FAIL nếu thay đổi… |
| [`visual-regression-and-design-drift`](../references/visual-regression-and-design-drift.md) | Protects UI quality across repeated human/AI changes using baseline screenshots, representative viewports/states, intentional-change review, token/component drift detection and regression triage. Use for mature… |
