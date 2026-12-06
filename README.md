<p align="center">
  <img src="assets/916F35EE-AC4C-44E6-8C5D-6902C69246E2.gif" alt="Yuki Bot avatar" width="180">
</p>

<h1 align="center">Yuki Bot</h1>

<p align="center">
  <strong>Một bot Discord đa chức năng, viết bằng Node.js và discord.js v14.</strong><br>
  Quản lý Embed Template, lời chào thành viên, lời tạm biệt và các thông tin vận hành của máy chủ.
</p>

<p align="center">
  <a href="https://github.com/trkhoaa/yuki-bot/actions/workflows/ci.yml"><img src="https://github.com/trkhoaa/yuki-bot/actions/workflows/ci.yml/badge.svg?branch=main" alt="Yuki CI"></a>
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A522.12.0-339933?logo=node.js&logoColor=white" alt="Node.js 22.12+">
  <img src="https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white" alt="discord.js v14">
  <a href="https://github.com/trkhoaa/yuki-bot/stargazers"><img src="https://img.shields.io/github/stars/trkhoaa/yuki-bot?style=social" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="#tính-năng">Tính năng</a> ·
  <a href="#cài-đặt-và-chạy">Cài đặt</a> ·
  <a href="#các-lệnh-slash">Lệnh Slash</a> ·
  <a href="#quản-lý-quyền-và-phản-hồi-lệnh">Quyền lệnh</a> ·
  <a href="#màu-embed-của-yuki">Màu Embed</a> ·
  <a href="#embed-template">Embed</a> ·
  <a href="#placeholder">Placeholder</a> ·
  <a href="#cấu-trúc-mã-nguồn">Cấu trúc mã nguồn</a>
</p>

---

## Giới thiệu

**Yuki Bot** là bot Discord được xây dựng theo cấu trúc mô-đun: mỗi lệnh, sự kiện, thành phần tương tác và tiện ích được tách thành các tệp riêng. Dự án hiện tập trung vào:

- Tạo và quản lý các mẫu Discord Embed có thể tái sử dụng.
- Tự động gửi lời chào khi thành viên tham gia và lời tạm biệt khi thành viên rời máy chủ.
- Thay thế placeholder về thành viên, máy chủ và thời gian ngay khi dựng nội dung.
- Quản lý quyền sử dụng và chế độ phản hồi của từng Slash Command bằng tệp cấu hình tập trung (pr, em, pm); lệnh không khai báo mặc định công khai và phản hồi công khai.
- Dùng một mã màu thương hiệu tập trung cho Embed hệ thống của Yuki; Embed Template do người dùng thiết kế vẫn giữ màu riêng.
- Theo dõi một số thông tin vận hành như độ trễ, thời gian hoạt động và số tin nhắn nhận được kể từ lần khởi động hiện tại.

| Thông tin | Giá trị |
|---|---|
| Tên dự án | Yuki Bot |
| Nền tảng | Discord |
| Ngôn ngữ | JavaScript |
| Runtime | Node.js 22.12.0 trở lên |
| Thư viện Discord | discord.js v14 (phụ thuộc khai báo: ^14.25.1) |
| Thư viện môi trường | dotenv (^16.4.7) |
| Kho mã nguồn | [trkhoaa/yuki-bot](https://github.com/trkhoaa/yuki-bot) |
| Nhánh chính | main |
| Dữ liệu runtime | JSON, lưu theo từng máy chủ |

### Avatar và biểu ngữ

- **Ảnh avatar trong README:** GIF động tại [`assets/916F35EE-AC4C-44E6-8C5D-6902C69246E2.gif`](assets/916F35EE-AC4C-44E6-8C5D-6902C69246E2.gif) được căn giữa phía trên tiêu đề. Đây là ảnh hiển thị trong tài liệu và không tự đồng bộ khi avatar Discord thay đổi.
- **Avatar trong `/botinfo`:** bot lấy avatar hiện tại trực tiếp từ tài khoản bot Discord và dùng làm ảnh thu nhỏ trong Embed.
- **Biểu ngữ của bot:** **`/botinfo`** hiện không tải hoặc hiển thị banner của bot. Repo cũng không chứa tệp banner bot riêng.
- **Biểu ngữ máy chủ:** **`/serverinfo`** có thể hiển thị banner của máy chủ chính nếu máy chủ đã thiết lập banner; đây là banner máy chủ, không phải banner bot.

Tên hiển thị và avatar thực tế của tài khoản bot được Discord cung cấp khi bot đăng nhập. Nếu thay avatar trong Discord Developer Portal, lệnh **`/botinfo`** sẽ lấy ảnh mới mà không cần thêm ảnh vào repo.

## Tính năng

### Đã có trong mã nguồn

- **Embed Template:** tạo, xem danh sách, xem trước, chỉnh sửa, gửi thử và xóa mẫu Embed.
- **Embed Editor:** chỉnh sửa nội dung bằng nút bấm và modal; có các nhóm Thông tin cơ bản, Tác giả, Chân trang và Hình ảnh.
- **Embed Fields:** thêm, xóa theo số thứ tự hoặc xóa toàn bộ trường nội dung.
- **Greet:** cấu hình nội dung, kênh gửi và tùy chọn gửi thêm DM cho thành viên mới.
- **Leave:** cấu hình nội dung và kênh gửi khi thành viên rời máy chủ.
- **Placeholder:** hỗ trợ thông tin người dùng, máy chủ, ngày giờ và Embed Template.
- **Command Policy:** quản lý quyền sử dụng và phản hồi của từng lệnh/subcommand từ config/command-settings.txt; hỗ trợ kế thừa từ lệnh cha và ghi đè ở nhánh con.
- **Yuki Theme:** màu Embed hệ thống được quản lý tập trung tại src/utils/theme.js.
- **Kiểm tra tự động:** GitHub Actions kiểm tra cú pháp JavaScript, cấu trúc lệnh, Embed/Greet và Command Policy.
- **Lưu dữ liệu riêng:** cấu hình Embed và Greet/Leave được lưu trong thư mục dữ liệu runtime, không ghi vào mã nguồn.

### Chưa được triển khai

Các mục sau **không phải tính năng đang hoạt động** trong phiên bản hiện tại: Moderation (warn/kick/timeout), Ticket, AutoRole, AutoMod, XP/Level, Music, Supabase, Web Dashboard và hệ thống cơ sở dữ liệu người dùng. Chúng chỉ nên được bổ sung vào README khi đã có mã nguồn và được kiểm thử.

## Cài đặt và chạy

### 1. Yêu cầu

- Node.js **22.12.0 trở lên**.
- npm đi kèm Node.js.
- Một Discord Application có Bot User.
- Một máy chủ Discord để cài bot.
- Thư mục dữ liệu có quyền đọc/ghi. Khi triển khai trên hosting, nên dùng ổ đĩa lưu trữ bền vững (persistent volume).

Kiểm tra phiên bản:

<pre><code>node -v
npm -v</code></pre>

### 2. Tải mã nguồn

<pre><code>git clone https://github.com/trkhoaa/yuki-bot.git
cd yuki-bot
npm install</code></pre>

### 3. Tạo Discord Application và Bot

1. Mở [Discord Developer Portal](https://discord.com/developers/applications).
2. Tạo Application mới hoặc chọn Application của Yuki.
3. Trong phần **Bot**, tạo Bot User nếu ứng dụng chưa có.
4. Sao chép Bot Token. Token này tương ứng với biến DISCORD_TOKEN; không đưa token lên GitHub hoặc gửi công khai.
5. Trong phần **Bot / Privileged Gateway Intents**, bật **Server Members Intent**. Yuki cần intent này để nhận sự kiện thành viên tham gia/rời máy chủ và lấy thông tin thành viên.
6. Trong phần cài đặt ứng dụng, chuẩn bị scopes và quyền bot theo hướng dẫn bên dưới.

Yuki khai báo các Gateway Intent sau trong mã nguồn:

- <code>Guilds</code>: thông tin máy chủ và tương tác trong máy chủ.
- <code>GuildMembers</code>: sự kiện thành viên tham gia/rời máy chủ.
- <code>GuildMessages</code>: nhận sự kiện tin nhắn trong máy chủ để đếm số lượng.

Yuki **không bật Message Content Intent** và không đọc nội dung tin nhắn thành viên trong bộ đếm. Sự kiện messageCreate chỉ tăng bộ đếm theo kênh, đồng thời bỏ qua tin nhắn hệ thống và tin nhắn do bot gửi.

### 4. Cài bot vào máy chủ Discord

Trong Discord Developer Portal, mở **Installation** hoặc **OAuth2 URL Generator** và cấu hình:

- Scope: <code>bot</code>.
- Scope: <code>applications.commands</code>.
- Quyền bot tối thiểu cho các chức năng hiện tại:
  - View Channels.
  - Send Messages.
  - Embed Links.

Yêu cầu thêm quyền gửi tin nhắn trong thread nếu muốn dùng chức năng gửi thử ở thread. Người cài bot cần quyền quản lý máy chủ Discord tương ứng để thêm bot vào máy chủ.

Mẫu link cài bot (thay YOUR_CLIENT_ID bằng Application ID thật):

<pre><code>https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&amp;permissions=19456&amp;scope=bot%20applications.commands</code></pre>

Giá trị quyền 19456 tương ứng với View Channels, Send Messages và Embed Links. Có thể tạo link an toàn hơn bằng URL Generator của Discord và chọn đúng quyền mà máy chủ cần. Discord giải thích scopes và quyền cài đặt tại [OAuth2 and Permissions](https://discord.com/developers/docs/topics/oauth2-and-permissions).

### 5. Cấu hình biến môi trường

Sao chép tệp mẫu:

<pre><code>cp .env.example .env</code></pre>

Trên Windows Command Prompt, có thể dùng:

<pre><code>copy .env.example .env</code></pre>

Mở .env và điền các giá trị:

<pre><code>DISCORD_TOKEN=YOUR_BOT_TOKEN
CLIENT_ID=YOUR_APPLICATION_ID
GUILD_ID=YOUR_PRIMARY_SERVER_ID
OWNER_ID=YOUR_DISCORD_USER_ID
YUKI_DATA_DIR=/data/yuki
YUKI_ENABLE_USER_INSTALL=false</code></pre>

| Biến | Bắt buộc | Ý nghĩa |
|---|---:|---|
| DISCORD_TOKEN | Có | Token dùng để bot đăng nhập Discord. Phải giữ bí mật. |
| CLIENT_ID | Có | Application ID của Discord Application. |
| GUILD_ID | Có | ID máy chủ chính; nơi đăng ký các lệnh riêng tư. |
| OWNER_ID | Có | ID tài khoản Discord của chủ bot. Dùng để kiểm tra quyền chủ sở hữu. |
| YUKI_DATA_DIR | Không | Thư mục lưu JSON. Mặc định là /data/yuki. |
| YUKI_ENABLE_USER_INSTALL | Không | Mặc định false. Chỉ đặt true sau khi bật User Install trong Developer Portal. |

**Lưu ý về cấu hình:**

- CLIENT_ID, GUILD_ID và DISCORD_TOKEN là cần thiết để đăng ký lệnh.
- OWNER_ID và GUILD_ID cũng cần được cấu hình để bộ kiểm soát quyền cho phép lệnh hoạt động đúng.
- Không commit tệp .env. Repo đã có .gitignore để bỏ qua .env và các tệp môi trường tương tự; riêng .env.example vẫn được giữ trong repo.
- YUKI_ENABLE_USER_INSTALL đang tắt theo mặc định. Trong mã nguồn hiện tại, chỉ lệnh **`/ping`** khai báo hỗ trợ User Install và ngữ cảnh riêng tư; phải bật đúng cài đặt ở Developer Portal trước khi chuyển biến này thành true.

### 6. Kiểm tra, đăng ký lệnh và khởi động

<pre><code># Kiểm tra cú pháp và các bài kiểm tra dự án
npm run check

# Đăng ký / cập nhật Slash Commands lên Discord
npm run deploy-commands

# Khởi động bot
npm start</code></pre>

Các script trong package.json:

| Lệnh | Chức năng |
|---|---|
| npm start | Chạy index.js và kết nối bot với Discord Gateway. |
| npm run deploy-commands | Đăng ký lệnh Slash công khai và riêng tư qua Discord REST API. |
| npm run check | Chạy kiểm tra cú pháp, cấu trúc lệnh, Embed/Greet và Command Policy. |

Chạy lại npm run deploy-commands sau khi thay đổi tên lệnh, mô tả, nhóm lệnh hoặc các tùy chọn Slash Command. Chỉ khởi động npm start sẽ không tự đăng ký lại cấu trúc lệnh.

### 7. Triển khai trên hosting

Yuki là ứng dụng Node.js chạy nền và kết nối Discord Gateway; repo hiện không có web server hoặc yêu cầu biến PORT.

Khi triển khai trên hosting:

1. Chọn Node.js 22.12.0 trở lên.
2. Cài dependencies bằng npm install.
3. Thêm các biến môi trường như bảng cấu hình.
4. Gắn persistent volume và đặt YUKI_DATA_DIR trỏ đến thư mục có thể ghi.
5. Chạy npm run deploy-commands khi cần đăng ký hoặc cập nhật lệnh.
6. Dùng npm start làm lệnh khởi động tiến trình bot.
7. Khi cập nhật mã nguồn, triển khai lại dịch vụ và kiểm tra log khởi động.

Nếu dùng FadeHost hoặc hosting tương tự, hãy kiểm tra rằng thư mục dữ liệu được gắn vào ổ đĩa bền vững. Nếu dữ liệu chỉ nằm trong filesystem tạm của container, tệp JSON có thể mất khi dịch vụ được tạo lại.

## Các lệnh Slash

Yuki tự lấy danh sách Slash Command từ các mô-đun trong src/commands/. **Không cần khai báo lại danh sách lệnh trong file cấu hình quyền.** File config/command-settings.txt chỉ chứa những đường dẫn cần thay đổi so với mặc định.

Dùng **/list** để xem các đường dẫn lệnh đang công khai; chủ bot có thể xem thêm đường dẫn riêng tư.

### Danh sách lệnh hiện có

| Đường dẫn | Chức năng |
|---|---|
| **/list type:command** | Xem danh sách lệnh công khai; chủ bot xem thêm danh sách riêng tư. |
| **/list type:Placeholder** | Xem danh sách placeholder được hỗ trợ. |
| **/ping** | Kiểm tra WebSocket Ping và thời gian phản hồi API. |
| **/userinfo** | Xem thông tin tài khoản và thành viên trong server. |
| **/serverinfo** | Xem thông tin server, kênh và bộ đếm tin nhắn kể từ lần Yuki khởi động gần nhất. |
| **/botinfo** | Xem thông tin tài khoản bot, avatar, uptime và role trong server. |
| **/uptime** | Xem thời gian tiến trình Yuki đã hoạt động. |
| **/embed create, list, show, test, edit, delete** | Tạo, liệt kê, xem trước, thử, sửa và xóa Embed Template. |
| **/embed field add, remove, clear** | Quản lý fields của Embed Template. |
| **/set greet msg, channel** | Cấu hình nội dung và kênh Greet. |
| **/set leave msg, channel** | Cấu hình nội dung và kênh Leave. |
| **/test greet, leave** | Gửi bản thử Greet hoặc Leave vào kênh đã cấu hình. |

Ví dụ cú pháp:

```text
/list type:command
/list type:Placeholder
/embed create name:wlc
/embed field add name:Thông_tin value:ID_user_id embed:wlc inline:true
/set greet channel channel:#welcome
/set greet msg message:Chào {user}! {embed:wlc} dm:true
/test greet
```

Command Policy không thay thế các quyền Discord mà từng chức năng yêu cầu. Ví dụ, các thao tác quản lý Embed và cấu hình Greet/Leave vẫn yêu cầu **Manage Server / Manage Guild** hoặc chủ bot.

## Quản lý quyền và phản hồi lệnh

Mọi Slash Command hiện có đều đi qua bộ quản lý chính sách tập trung. File cấu hình **không phải danh sách lệnh**: command loader vẫn nạp lệnh từ src/commands/, còn file cấu hình chỉ ghi những đường dẫn cần thay đổi so với mặc định.

### File cấu hình

Mở [config/command-settings.txt](config/command-settings.txt). Mặc định cho mọi lệnh/nhánh không khai báo là **công khai + Public Message**.

File hiện tại giữ bốn lệnh thông tin ở chế độ riêng tư và phản hồi Ephemeral:

```text
pr~em /userinfo
pr~em /serverinfo
pr~em /botinfo
pr~em /uptime
```

### Ký hiệu

| Ký hiệu | Ý nghĩa | Kết quả |
|---|---|---|
| pr | Private | Chỉ chủ bot có ID trùng OWNER_ID được thực thi lệnh. |
| em | Ephemeral Message | Phản hồi chỉ người gọi lệnh nhìn thấy. |
| pm | Public Message | Phản hồi hiển thị công khai trong kênh. |

Các thiết lập được nối bằng dấu ~:

```text
pr~em /userinfo
pr~pm /botinfo
em /ping
pm /ping
pr /serverinfo
```

- pr~em /userinfo: chỉ chủ bot dùng; phản hồi Ephemeral.
- pr~pm /botinfo: chỉ chủ bot dùng; phản hồi công khai.
- em /ping: mọi người đủ điều kiện dùng; phản hồi Ephemeral.
- pm /ping: mọi người đủ điều kiện dùng; phản hồi công khai.
- pr /serverinfo: chỉ chủ bot dùng; phản hồi công khai vì không khai báo em.

Chỉ một trong hai em hoặc pm được xuất hiện trong cùng dòng. em~pm là cấu hình xung đột và dòng đó bị bỏ qua.

### Lệnh cha và subcommand

Có thể cấu hình tại lệnh cha, subcommand group hoặc subcommand. Đường dẫn phải giống đường dẫn trong Discord:

```text
pr~em /embed
pm /embed list
em /embed field add
pr /set greet
```

Quy tắc: đường dẫn con được ưu tiên hơn cha; nếu con không có cấu hình thì kế thừa từ cha gần nhất. Thiết lập ở cấp con thay thế toàn bộ chính sách được kế thừa.

Ví dụ:

```text
pr~em /embed
pm /embed list
```

Kết quả: các nhánh /embed mặc định chỉ chủ bot dùng và phản hồi Ephemeral; riêng /embed list mở công khai và phản hồi Public.

Một dòng chỉ có đường dẫn, không có ký hiệu, là cách đặt lại đường dẫn đó về công khai + Public Message:

```text
pr~em /embed
/embed list
```

Trong ví dụ này, /embed list được đặt lại về công khai + Public Message; các nhánh khác tiếp tục kế thừa pr~em.

### Giới hạn hiển thị của Discord

Discord quản lý quyền mặc định ở cấp Application Command cha, không hỗ trợ ẩn riêng từng subcommand khỏi danh sách chọn lệnh. Vì vậy:
- Nếu mọi nhánh của một lệnh đều riêng tư, Yuki có thể đăng ký lệnh đó trong GUILD_ID với quyền mặc định hạn chế.
- Nếu cùng một lệnh cha có cả nhánh công khai và riêng tư, lệnh cha phải được đăng ký ở phạm vi công khai; Yuki tự kiểm tra và từ chối nhánh riêng tư khi thực thi.
- Người dùng có thể vẫn nhìn thấy tên subcommand riêng tư, nhưng không thể thực thi thành công nếu không phải chủ bot.
- Người có Administrator có thể vẫn nhìn thấy lệnh bị hạn chế theo cơ chế Discord; Yuki vẫn kiểm tra OWNER_ID nên Administrator không phải chủ bot cũng không được dùng lệnh pr.

### Phạm vi EM/PM

EM/PM điều khiển phản hồi Interaction của Slash Command, gồm reply, deferReply và followUp. Phản hồi được deferReply giữ nguyên chế độ khi cập nhật bằng editReply.

Button và Modal của Embed Editor được mở từ /embed create hoặc /embed edit sẽ kế thừa chính sách của lệnh nguồn.

EM/PM **không** thay đổi:
- Placeholder như {user}, {server_name}, {embed:name}, {dm} và các biến {} khác.
- Tin nhắn Greet/Leave tự động, DM tự động và tin nhắn log.
- Tin nhắn bot gửi trực tiếp bằng channel.send(). Ví dụ, Embed thử của /embed test vẫn được gửi vào kênh; chỉ tin nhắn xác nhận của Interaction chịu EM/PM.

Thông báo từ chối quyền và lỗi thực thi luôn Ephemeral.

### Xử lý cấu hình sai

Yuki kiểm tra cấu hình khi khởi động và ghi cảnh báo vào log:

| Trường hợp | Cách xử lý |
|---|---|
| Không khai báo lệnh | Dùng mặc định công khai + Public Message hoặc kế thừa từ cha. |
| Sai tên lệnh/đường dẫn | Bỏ qua dòng; nếu có cấu hình cha hợp lệ thì tiếp tục kế thừa. |
| Sai ký hiệu | Bỏ qua dòng; ghi cảnh báo. |
| Có cả em và pm | Bỏ qua dòng do xung đột. |
| Trùng đường dẫn, cùng thiết lập | Giữ dòng đầu tiên và cảnh báo dòng trùng. |
| Trùng đường dẫn, thiết lập mâu thuẫn | Bỏ tất cả khai báo trực tiếp của đường dẫn đó; dùng cấu hình cha gần nhất hoặc mặc định. |
| File cấu hình không tồn tại/không đọc được | Ghi cảnh báo và dùng mặc định công khai + Public Message. |

Dòng comment bắt đầu bằng # được bỏ qua; dòng trống có thể dùng để chia phần.

### Áp dụng thay đổi

Sau khi sửa config/command-settings.txt:
1. Khởi động lại tiến trình Yuki để nạp chính sách mới.
2. Chạy npm run deploy-commands để đồng bộ việc đăng ký lệnh với Discord.
3. Kiểm tra log [CommandPolicy] và [Deploy].

Trên hosting có thể dùng chuỗi chạy hiện tại:

```text
npm run deploy-commands && npm start
```

Nếu chỉ đổi EM/PM, Discord không cần đổi cấu trúc Slash Command, nhưng Yuki vẫn phải khởi động lại để nạp cấu hình. Nên chạy lại deploy theo quy trình thống nhất để đồng bộ cả quyền đăng ký.

## Embed Template

### Màu Embed của Yuki

Màu thương hiệu của Embed hệ thống được quản lý tại [src/utils/theme.js](src/utils/theme.js).

```js
const YUKI_EMBED_COLOR = 0x3498DB;
```

Muốn đổi màu, sửa giá trị 0x3498DB trong file này. Màu hiện tại là **#3498DB (Yuki Blue)**.

- Embed hệ thống như /list, /ping, /userinfo, /serverinfo, /botinfo, /uptime và danh sách mẫu Embed dùng màu theme.
- Embed Template mới lấy màu theme làm màu khởi tạo.
- Màu của Embed Template đã lưu do người dùng tự chỉnh sửa vẫn được giữ nguyên; đổi theme không ghi đè các mẫu cũ.



Embed Template là mẫu Embed lưu theo từng máy chủ và có thể dùng lại trong Greet/Leave.

### Tạo và chỉnh sửa

1. Chạy **`/embed create`** name:wlc để tạo mẫu tên wlc.
2. Yuki gửi phần giới thiệu, bản xem trước và bốn nút chỉnh sửa.
3. Chọn nút phù hợp:
   - **Sửa thông tin cơ bản:** tiêu đề, mô tả, mã màu HEX và đường dẫn tiêu đề.
   - **Tác giả:** tên tác giả, liên kết tác giả và URL biểu tượng tác giả.
   - **Chân trang:** nội dung chân trang, URL biểu tượng và timestamp (true hoặc false).
   - **Hình ảnh:** thumbnail và ảnh lớn của Embed.
4. Gửi modal để lưu. Bản xem trước được cập nhật; phần hướng dẫn tạo Embed ban đầu vẫn được giữ lại và một dòng trạng thái lưu mới được cập nhật ở cuối.

Các trường URL chỉ chấp nhận địa chỉ http:// hoặc https://. Có thể dùng placeholder như **`{user_avatar}`** hoặc **`{server_icon}`** trong các trường URL có hỗ trợ thay thế.

### Quản lý Fields

Một Embed có thể có tối đa **25 fields**:

- **`/embed field add`**: thêm field với tên, nội dung và tùy chọn hiển thị inline.
- **`/embed field remove`**: xóa field theo thứ tự từ 1.
- **`/embed field clear`**: xóa toàn bộ fields của mẫu.

### Giới hạn và quy tắc

- Tối đa **100 Embed Template trên mỗi máy chủ**.
- Tên mẫu dài từ 1 đến 20 ký tự, chỉ gồm chữ cái Latin không dấu, số, dấu gạch ngang hoặc gạch dưới.
- Tối đa **25 fields trên một Embed**.
- Một nội dung Greet/Leave được liên kết tối đa **10 lần xuất hiện Embed Template**.
- Trước khi lưu cấu hình Greet/Leave, Yuki xác thực mọi tham chiếu Embed. Nếu tên mẫu không tồn tại hoặc vượt giới hạn, cấu hình mới bị từ chối và cấu hình cũ được giữ nguyên.
- Không thể xóa Embed đang được Greet hoặc Leave sử dụng. Hãy thay nội dung liên kết trước.
- Nội dung cuối cùng được kiểm tra bằng discord.js trước khi gửi.

### Sử dụng mẫu trong Greet/Leave

Dùng định dạng:

<pre><code>{embed:tên_mẫu}</code></pre>

Ví dụ:

<pre><code>Chào {user}! Chào mừng bạn đến với {server_name}. {embed:wlc}</code></pre>

Yuki thay thế nội dung placeholder rồi chèn Embed Template tương ứng vào tin nhắn.

## Greet và Leave

### Greet — thành viên tham gia

Cần cấu hình cả nội dung và kênh:

<pre><code>/set greet channel channel:#welcome
/set greet msg message:Chào {user}! Chào mừng đến với {server_name}. {embed:wlc} dm:true</code></pre>

- Khi thành viên mới tham gia, Yuki gửi nội dung vào kênh Greet đã chọn.
- Nếu bật dm:true, Yuki sẽ cố gửi thêm tin nhắn riêng cho thành viên mới.
- Discord có thể chặn DM theo cài đặt quyền riêng tư của người nhận; bot sẽ ghi log khi không gửi được DM.
- Có thể dùng placeholder **`{dm}`** trong nội dung làm dấu hiệu bật DM khi không chọn tùy chọn dm. Dấu này được xóa khỏi nội dung hiển thị.
- Nếu chọn rõ dm:false, giá trị false được ưu tiên.

### Leave — thành viên rời máy chủ

<pre><code>/set leave channel channel:#goodbye
/set leave msg message:{user} đã rời khỏi {server_name}. {embed:bye}</code></pre>

Leave không hỗ trợ gửi DM vì thành viên đã rời máy chủ. Nếu nội dung Leave có **`{dm}`**, Yuki sẽ từ chối lưu cấu hình.

### Kiểm thử

- **`/test greet`**: dựng và gửi bản thử Greet vào kênh đã cấu hình.
- **`/test leave`**: dựng và gửi bản thử Leave vào kênh đã cấu hình.
- Bản thử sử dụng người chạy lệnh làm thành viên mẫu.
- Lệnh kiểm thử **không gửi DM**, kể cả khi cấu hình Greet đã bật DM.

Yuki kiểm tra quyền gửi tin nhắn và Embed Links tại kênh được chọn khi cấu hình channel.

## Placeholder

Placeholder là biến có dạng **`{tên_placeholder}`**. Yuki thay thế chúng khi dựng nội dung tin nhắn hoặc Embed. Placeholder có thể dùng trong văn bản Embed, fields, thông tin tác giả/chân trang và các URL được hỗ trợ.

### Thông tin người dùng

| Placeholder | Chức năng |
|---|---|
| **`{user}`** | Đề cập thành viên. Trong Leave, biến này hiển thị username in đậm thay vì mention người đã rời. |
| **`{user_name}`** | Username Discord. |
| **`{user_tag}`** | Bí danh tương thích của username. |
| **`{username}`** | Bí danh cũ của username. |
| **`{user_id}`** | ID tài khoản Discord. |
| **`{user_avatar}`** | URL avatar thành viên. |
| **`{avatar_user}`** | Bí danh của **`{user_avatar}`**. |
| **`{user_nick}`** | Nickname hoặc tên hiển thị trong máy chủ. |
| **`{user_joindate}`** | Ngày giờ thành viên tham gia máy chủ. |
| **`{user_createdate}`** | Ngày giờ tài khoản Discord được tạo. |
| **`{user_displaycolor}`** | Mã màu HEX hiển thị của thành viên. |
| **`{user_boostsince}`** | Thời điểm thành viên bắt đầu Boost hoặc Không Boost. |

### Thông tin máy chủ

| Placeholder | Chức năng |
|---|---|
| **`{server_name}`** | Tên máy chủ Discord. |
| **`{server}`** | Bí danh của **`{server_name}`**. |
| **`{server_id}`** | ID máy chủ. |
| **`{server_icon}`** | URL biểu tượng máy chủ. |
| **`{avatar_server}`** | Bí danh của **`{server_icon}`**. |
| **`{server_membercount}`** | Tổng số thành viên hiện tại. |
| **`{server_membercount_ordinal}`** | Số thứ tự thành viên hiện tại, ví dụ thứ 120. |
| **`{server_rolecount}`** | Số lượng role có trong cache của bot. |
| **`{server_channelcount}`** | Số lượng channel có trong cache của bot. |
| **`{server_owner}`** | Đề cập chủ máy chủ. |
| **`{server_owner_id}`** | ID chủ máy chủ. |
| **`{server_createdate}`** | Ngày giờ máy chủ được tạo. |
| **`{server_boostlevel}`** | Cấp độ Boost của máy chủ. |
| **`{server_boostcount}`** | Số lượt Boost của máy chủ. |

### Ngày và giờ

| Placeholder | Chức năng |
|---|---|
| **`{date}`** | Ngày hiện tại theo múi giờ Việt Nam. |
| **`{time}`** | Giờ hiện tại theo múi giờ Việt Nam. |
| **`{datetime}`** | Ngày và giờ hiện tại theo múi giờ Việt Nam. |
| **`{newline}`** | Tạo dòng mới trong nội dung. |

### Placeholder đặc biệt và bí danh

| Cú pháp | Chức năng |
|---|---|
| **`{embed:tên_mẫu}`** | Chèn Embed Template đã lưu, ví dụ **`{embed:wlc}`**. |
| **`{dm}`** | Dấu hiệu bật gửi DM bổ sung trong Greet khi không chỉ định tùy chọn dm; không hiển thị trong tin nhắn. |
| **`{memberCount}`** | Bí danh tương thích của số lượng thành viên, tương đương **`{server_membercount}`**. |

Ngày giờ được định dạng theo locale tiếng Việt và múi giờ <code>Asia/Ho_Chi_Minh</code> (UTC+7). Các placeholder không được nhận diện sẽ được giữ nguyên dưới dạng văn bản.

## Lưu trữ dữ liệu

Yuki lưu dữ liệu runtime theo từng máy chủ trong thư mục YUKI_DATA_DIR:

| Tệp | Nội dung |
|---|---|
| embeds.json | Các Embed Template, thông tin người tạo và thời điểm tạo/cập nhật. |
| greetings.json | Nội dung, kênh và tùy chọn DM của Greet/Leave. |

Mặc định, hai tệp nằm ở:

<pre><code>/data/yuki/embeds.json
/data/yuki/greetings.json</code></pre>

Thư mục được tạo tự động khi ghi dữ liệu. Khi cập nhật, Yuki ghi ra tệp tạm rồi đổi tên để giảm nguy cơ làm hỏng tệp đang lưu. Dữ liệu được giữ qua lần khởi động lại nếu YUKI_DATA_DIR trỏ đến persistent volume. Repo không chứa dữ liệu máy chủ thật.

**Lưu ý:** bộ đếm tin nhắn trong **`/serverinfo`** chỉ nằm trong bộ nhớ tiến trình. Số đếm bắt đầu lại từ 0 sau khi bot khởi động lại; đây không phải thống kê lịch sử của Discord.

## Cấu trúc mã nguồn

<pre><code>yuki-bot/
├── .github/
│   └── workflows/
│       └── ci.yml
├── config/
│   └── command-settings.txt
├── scripts/
│   ├── check.js
│   ├── check-commands.js
│   ├── check-command-policy.js
│   └── check-embed-system.js
├── src/
│   ├── commands/
│   │   ├── embed/
│   │   │   ├── embed.js
│   │   │   └── set.js
│   │   ├── general/
│   │   │   ├── botinfo.js
│   │   │   ├── list.js
│   │   │   ├── ping.js
│   │   │   ├── serverinfo.js
│   │   │   ├── uptime.js
│   │   │   └── userinfo.js
│   │   └── greeting/
│   │       └── test.js
│   ├── components/
│   │   └── embedEditor.js
│   ├── events/
│   │   ├── guildMemberAdd.js
│   │   ├── guildMemberRemove.js
│   │   ├── interactionCreate.js
│   │   ├── messageCreate.js
│   │   └── ready.js
│   ├── handlers/
│   │   ├── loadCommands.js
│   │   ├── loadComponents.js
│   │   └── registerEvents.js
│   └── utils/
│       ├── accessControl.js
│       ├── commandPolicy.js
│       ├── theme.js
│       ├── embedEditorUi.js
│       ├── embedRenderer.js
│       ├── embedStore.js
│       ├── formatDuration.js
│       └── greetingStore.js
├── .env.example
├── .gitignore
├── deploy-commands.js
├── index.js
├── package.json
└── README.md</code></pre>

### Chức năng từng tệp

#### Tệp ở thư mục gốc

| Tệp | Chức năng |
|---|---|
| index.js | Điểm khởi chạy: nạp biến môi trường, tạo Discord Client, khai báo Gateway Intents, tải lệnh/thành phần/sự kiện và đăng nhập bot. |
| deploy-commands.js | Đọc Command Policy và đăng ký lệnh toàn cục hoặc trong GUILD_ID tùy theo phạm vi riêng tư của các nhánh lệnh; cấu hình ngữ cảnh cài đặt. |
| package.json | Khai báo dependencies, phiên bản Node.js yêu cầu và các script npm. |
| .env.example | Mẫu các biến môi trường cần thiết; không chứa token thật. |
| .gitignore | Bỏ qua node_modules, .env, log npm và tệp hệ điều hành. |
| README.md | Tài liệu giới thiệu, cài đặt, cấu hình, sử dụng và cấu trúc dự án. |

#### Lệnh Discord — src/commands/

| Tệp | Chức năng |
|---|---|
| embed/embed.js | Định nghĩa các lệnh /embed: tạo, liệt kê, xem trước, thử, sửa, xóa và quản lý fields. |
| embed/set.js | Định nghĩa /set greet và /set leave; xác thực nội dung, Embed tham chiếu, kênh và quyền gửi. |
| general/botinfo.js | Lệnh riêng tư xem thông tin Bot, avatar và uptime. |
| general/list.js | Lệnh **`/list`**, liệt kê Slash Commands hoặc Placeholder. |
| general/ping.js | Đo WebSocket Ping và API Response. |
| general/serverinfo.js | Thông tin máy chủ, kênh, bộ đếm tin nhắn từ lần khởi động hiện tại và ảnh máy chủ nếu có. |
| general/uptime.js | Hiển thị thời gian hoạt động của tiến trình. |
| general/userinfo.js | Xem thông tin tài khoản và thành viên trong máy chủ. |
| greeting/test.js | Định nghĩa **`/test greet`** và **`/test leave`**; gửi bản thử vào kênh đã cấu hình. |

#### Thành phần tương tác — src/components/

| Tệp | Chức năng |
|---|---|
| embedEditor.js | Xử lý nút của Embed Editor, mở modal, kiểm tra dữ liệu nhập, cập nhật mẫu và làm mới bản xem trước. |

#### Sự kiện Discord — src/events/

| Tệp | Chức năng |
|---|---|
| guildMemberAdd.js | Xử lý thành viên mới: dựng nội dung Greet, gửi vào kênh và gửi DM nếu được bật. |
| guildMemberRemove.js | Xử lý thành viên rời: dựng nội dung Leave và gửi vào kênh đã cấu hình. |
| interactionCreate.js | Điều phối Slash Command, button, select menu và modal; áp dụng Command Policy cho quyền sử dụng và chế độ phản hồi. |
| messageCreate.js | Đếm tin nhắn thành viên theo từng kênh kể từ lần bot khởi động; bỏ qua bot và tin nhắn hệ thống. |
| ready.js | Ghi log khi bot đăng nhập thành công và số máy chủ đang kết nối. |

#### Bộ nạp — src/handlers/

| Tệp | Chức năng |
|---|---|
| loadCommands.js | Tìm đệ quy các tệp lệnh JavaScript, kiểm tra cấu trúc và nạp lệnh vào Collection. |
| loadComponents.js | Tìm và đăng ký các bộ xử lý component theo custom ID hoặc tiền tố custom ID. |
| registerEvents.js | Tìm tệp sự kiện và đăng ký listener hoặc listener chạy một lần. |

#### Tiện ích và lưu trữ — src/utils/

| Tệp | Chức năng |
|---|---|
| accessControl.js | Kiểm tra chủ bot, máy chủ chính, quyền riêng tư và điều kiện dùng lệnh. |
| commandPolicy.js | Đọc command-settings.txt, kiểm tra đường dẫn lệnh và giải quyết quyền/kiểu phản hồi theo quy tắc kế thừa. |
| theme.js | Chứa màu Embed thương hiệu dùng chung của Yuki. |
| embedEditorUi.js | Tạo bốn nút chỉnh sửa Embed và giữ nội dung hướng dẫn ban đầu khi cập nhật trạng thái lưu. |
| embedRenderer.js | Thay placeholder, kiểm tra URL, dựng Embed, xác thực tham chiếu và tạo payload Greet/Leave. |
| embedStore.js | Đọc/ghi, tạo, cập nhật, liệt kê, xóa Embed Template và quản lý fields trong JSON. |
| formatDuration.js | Chuyển milliseconds thành chuỗi ngày/giờ/phút/giây. |
| greetingStore.js | Đọc/ghi cấu hình Greet/Leave theo máy chủ trong JSON. |

#### Kiểm tra và CI

| Tệp | Chức năng |
|---|---|
| scripts/check.js | Chạy Node.js syntax check trên các tệp JavaScript trong dự án. |
| scripts/check-commands.js | Kiểm tra lệnh trùng tên, kiểu cấu hình, thứ tự option bắt buộc và cấu trúc Choice của **`/list`**. |
| scripts/check-command-policy.js | Kiểm tra mặc định, kế thừa, ghi đè subcommand, cấu hình sai và trường hợp thiếu file Command Policy. |
| scripts/check-embed-system.js | Kiểm tra lưu trữ Embed, fields, placeholder, timestamp, URL, Embed Editor và luồng Greet. |
| .github/workflows/ci.yml | Tự chạy npm install và npm run check khi push lên main hoặc tạo Pull Request vào main. |

## Kiểm thử và CI

Chạy toàn bộ kiểm tra trước khi gửi thay đổi:

<pre><code>npm run check</code></pre>

CI trên GitHub Actions hiện thực hiện:

1. Checkout mã nguồn.
2. Cài Node.js 22.
3. Cài dependencies bằng npm.
4. Chạy npm run check.

CI kiểm tra cú pháp và một số hành vi chính, nhưng **không thay thế việc chạy thử bot thật trên Discord**. Sau khi đăng ký Slash Commands, vẫn cần kiểm tra bot đã online, quyền trong kênh, Embed, Greet/Leave và log trên hosting.

## Khắc phục sự cố thường gặp

| Vấn đề | Nguyên nhân thường gặp / cách kiểm tra |
|---|---|
| Bot không khởi động | Kiểm tra DISCORD_TOKEN, Node.js version và log lỗi khi đăng nhập Discord. |
| Thiếu cấu hình chủ bot | Điền đúng OWNER_ID và GUILD_ID; cả hai được dùng trong kiểm soát quyền. |
| Lệnh Slash chưa xuất hiện hoặc còn cấu trúc cũ | Chạy lại npm run deploy-commands; kiểm tra CLIENT_ID, GUILD_ID và scopes cài ứng dụng. |
| Discord báo Missing Access | Kiểm tra bot đã được cài vào đúng máy chủ, scopes bot / applications.commands và quyền tại kênh. |
| Greet/Leave không chạy | Kiểm tra Server Members Intent, channel đã cấu hình, nội dung đã lưu và quyền View Channels / Send Messages / Embed Links. |
| Greet không gửi DM | Người nhận có thể chặn DM từ thành viên server; xem log của bot. |
| Không lưu được {embed:name} | Kiểm tra mẫu bằng **`/embed list`**, tên phải chính xác và mẫu phải tồn tại trong cùng máy chủ. |
| Embed không hiện ảnh | Kiểm tra URL là HTTP(S), ảnh truy cập được và placeholder URL được viết đúng. |
| Số tin nhắn trong **`/serverinfo`** thấp hoặc về 0 | Bộ đếm chỉ bắt đầu từ lúc tiến trình hiện tại chạy, không lấy được lịch sử trước đó. |
| Dữ liệu mất sau redeploy | Kiểm tra YUKI_DATA_DIR có trỏ vào persistent volume hay không. |

## Bảo mật

- Không đăng tải Bot Token, tệp .env, mật khẩu hoặc thông tin bí mật lên GitHub.
- Không cấp quyền Administrator cho bot nếu không cần. Bắt đầu với quyền tối thiểu mà tính năng cần.
- Chỉ chủ bot (OWNER_ID) được sử dụng các lệnh riêng tư.
- Các thao tác thay đổi Embed/Greet/Leave yêu cầu quyền Manage Server hoặc chủ bot.
- Dữ liệu cấu hình được lưu theo ID máy chủ; không chia sẻ các tệp JSON runtime nếu chúng chứa thông tin cấu hình riêng của server.
- Nếu token từng bị lộ, hãy reset token trong Discord Developer Portal và cập nhật biến môi trường trên hosting.

## Đóng góp và báo lỗi

Có thể gửi báo lỗi hoặc đề xuất qua [GitHub Issues](https://github.com/trkhoaa/yuki-bot/issues). Khi gửi lỗi, hãy cung cấp:

- Tên lệnh hoặc thao tác gặp lỗi.
- Các bước tái hiện.
- Log liên quan đã xóa token, ID nhạy cảm và thông tin riêng tư.
- Phiên bản Node.js và môi trường hosting.

Trước khi tạo Pull Request, hãy chạy:

<pre><code>npm install
npm run check</code></pre>

Nên chia thay đổi thành các commit nhỏ và mô tả rõ tệp/chức năng đã thay đổi.

## Star dự án

Nếu Yuki hữu ích hoặc bạn muốn theo dõi quá trình phát triển, hãy nhấn **Star** ở trang GitHub:

<p align="center">
  <a href="https://github.com/trkhoaa/yuki-bot/stargazers"><strong>⭐ Star Yuki Bot trên GitHub</strong></a>
</p>

Star là thao tác trực tiếp trên GitHub, không phải một lệnh Discord.

## Giấy phép

Repo hiện **chưa có tệp LICENSE**. Vì vậy, chưa có giấy phép mã nguồn mở được công bố trong repository. Trước khi cho phép người khác phân phối lại hoặc sử dụng mã nguồn theo một giấy phép cụ thể, chủ dự án cần bổ sung và chọn LICENSE phù hợp.

## Tài liệu tham khảo

- [GitHub Docs — README là gì và nên chứa gì](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)
- [Discord Developer Documentation — OAuth2 và quyền](https://discord.com/developers/docs/topics/oauth2-and-permissions)
- [Discord Developer Documentation — Getting Started](https://discord.com/developers/docs/quick-start/getting-started)
- [discord.js Guide — Thêm bot vào máy chủ](https://discordjs.guide/preparations/adding-your-bot-to-servers)
- [discord.js Documentation](https://discord.js.org/)

---

<p align="center">
  Được xây dựng với Node.js và discord.js · <a href="https://github.com/trkhoaa/yuki-bot">Yuki Bot trên GitHub</a>
</p>
