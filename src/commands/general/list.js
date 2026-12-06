const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { YUKI_EMBED_COLOR } = require("../../utils/theme");
const { getPlaceholderValues } = require("../../utils/embedRenderer");

const PLACEHOLDER_GROUPS = [
  {
    title: "Thông tin người dùng",
    items: [
      ["user", "Đề cập thành viên trong tin nhắn."],
      ["user_name", "Tên tài khoản Discord."],
      ["user_tag", "Tên tài khoản Discord (bí danh tương thích)."],
      ["username", "Bí danh cũ của user_name."],
      ["user_id", "ID tài khoản Discord."],
      ["user_avatar", "Đường dẫn ảnh đại diện của thành viên."],
      ["avatar_user", "Bí danh của user_avatar."],
      ["user_nick", "Biệt danh hoặc tên hiển thị trong server."],
      ["user_joindate", "Ngày và giờ thành viên tham gia server."],
      ["user_createdate", "Ngày và giờ tài khoản Discord được tạo."],
      ["user_displaycolor", "Mã màu vai trò hiển thị của thành viên."],
      ["user_boostsince", "Thời điểm thành viên bắt đầu Boost, hoặc Không Boost."]
    ]
  },
  {
    title: "Thông tin máy chủ",
    items: [
      ["server_name", "Tên server Discord."],
      ["server", "Bí danh cũ của server_name."],
      ["server_id", "ID server Discord."],
      ["server_icon", "Đường dẫn ảnh biểu tượng server."],
      ["avatar_server", "Bí danh của server_icon."],
      ["server_membercount", "Tổng số thành viên hiện tại."],
      ["server_membercount_ordinal", "Số thứ tự thành viên hiện tại."],
      ["server_rolecount", "Số lượng role trong cache của bot."],
      ["server_channelcount", "Số lượng kênh trong cache của bot."],
      ["server_owner", "Đề cập chủ server."],
      ["server_owner_id", "ID chủ server."],
      ["server_createdate", "Ngày và giờ server được tạo."],
      ["server_boostlevel", "Cấp độ Boost của server."],
      ["server_boostcount", "Số lượt Boost của server."]
    ]
  },
  {
    title: "Ngày và giờ",
    items: [
      ["date", "Ngày hiện tại theo múi giờ Việt Nam."],
      ["time", "Giờ hiện tại theo múi giờ Việt Nam."],
      ["datetime", "Ngày và giờ hiện tại theo múi giờ Việt Nam."],
      ["newline", "Tạo một dòng mới."]
    ]
  },
  {
    title: "Biến đặc biệt",
    items: [
      ["embed:wlc", "Chèn Embed Template đã tạo; thay wlc bằng tên mẫu của m."],
      ["dm", "Gửi thêm một bản tin nhắn riêng cho thành viên mới; chỉ dùng trong Greet."],
      ["memberCount", "Bí danh cũ của server_membercount."]
    ]
  }
];

function formatPlaceholder(name, description) {
  return "**`{" + name + "}`** — " + description;
}

function formatCommand(name, description) {
  return "**`" + name + "`** — " + description;
}

function flattenCommandOptions(command) {
  const payload = command.data.toJSON();
  const result = [];
  const options = Array.isArray(payload.options) ? payload.options : [];

  function walk(items, prefix) {
    for (const option of items) {
      if (option.type === 1) {
        result.push({
          name: prefix + " " + option.name,
          description: option.description || payload.description || "Chưa có mô tả."
        });
      } else if (option.type === 2) {
        walk(option.options || [], prefix + " " + option.name);
      }
    }
  }

  walk(options, "/" + payload.name);
  if (!result.length) {
    result.push({
      name: "/" + payload.name,
      description: payload.description || "Chưa có mô tả."
    });
  }
  return result;
}

module.exports = {
  dmEnabled: false,
  data: new SlashCommandBuilder()
    .setName("list")
    .setDescription("Xem danh sách lệnh hoặc toàn bộ placeholder của Yuki.")
    .addStringOption((option) =>
      option
        .setName("type")
        .setDescription("Chọn danh sách cần xem.")
        .addChoices(
          { name: "command", value: "command" },
          { name: "Placeholder", value: "placeholder" }
        )
        .setRequired(true)
    ),
  async execute(interaction, client) {
    const mode = interaction.options.getString("type", true);

    if (mode === "command") {
      const isOwner = interaction.user.id === process.env.OWNER_ID;
      const commandEntries = [...client.commands.values()].flatMap(flattenCommandOptions);
      const publicCommands = commandEntries
        .filter((command) => client.commandPolicy.resolve(command.name).access === "public")
        .sort((a, b) => a.name.localeCompare(b.name));

      const privateCommands = isOwner
        ? commandEntries
          .filter((command) => client.commandPolicy.resolve(command.name).access === "private")
          .sort((a, b) => a.name.localeCompare(b.name))
        : [];

      const publicText = publicCommands
        .map((command) => formatCommand(command.name, command.description))
        .join("\n") || "Chưa có lệnh công khai.";

      const privateText = isOwner
        ? (privateCommands.map((command) => formatCommand(command.name, command.description)).join("\n")
          || "Chưa có lệnh riêng tư.")
        : "Danh sách lệnh riêng tư chỉ hiển thị đầy đủ với chủ bot.";

      const embed = new EmbedBuilder()
        .setColor(YUKI_EMBED_COLOR)
        .setTitle("Yuki | Danh sách lệnh")
        .setDescription(
          "**1. LỆNH CÔNG KHAI**\n"
          + publicText
          + "\n\n**2. LỆNH RIÊNG TƯ**\n"
          + privateText
        )
        .setFooter({
          text: isOwner
            ? publicCommands.length + " lệnh công khai • " + privateCommands.length + " lệnh riêng tư"
            : publicCommands.length + " lệnh công khai • Lệnh riêng tư dành cho chủ bot"
        });

      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (mode === "placeholder") {
      const sampleGuild = {
        id: "placeholder-check",
        name: "Yuki",
        memberCount: 1,
        ownerId: "owner",
        createdAt: new Date(),
        premiumTier: 0,
        premiumSubscriptionCount: 0,
        roles: { cache: { size: 0 } },
        channels: { cache: { size: 0 } },
        iconURL: () => null
      };
      const sampleMember = {
        id: "member",
        nickname: null,
        displayName: "member",
        displayHexColor: "#000000",
        joinedAt: new Date(),
        premiumSince: null,
        user: {
          id: "member",
          username: "member",
          createdAt: new Date(),
          displayAvatarURL: () => ""
        }
      };
      const supported = new Set(
        Object.keys(getPlaceholderValues(sampleGuild, sampleMember)).map((name) => name.toLowerCase())
      );

      const sections = PLACEHOLDER_GROUPS.map((group) => {
        const lines = group.items
          .filter(([name]) => name === "embed:wlc" || name === "dm" || supported.has(name.toLowerCase()))
          .map(([name, description]) => formatPlaceholder(name, description));

        return "**" + group.title.toUpperCase() + "**\n" + (lines.join("\n") || "Không có placeholder.");
      });

      const embed = new EmbedBuilder()
        .setColor(YUKI_EMBED_COLOR)
        .setTitle("Yuki | Danh sách Placeholder")
        .setDescription(
          "Các biến được thay thế khi Yuki dựng nội dung tin nhắn hoặc Embed.\n\n"
          + sections.join("\n\n")
        )
        .setFooter({ text: "Ngày giờ sử dụng múi giờ Việt Nam (UTC+7)." });

      await interaction.reply({ embeds: [embed] });
    }
  }
};
