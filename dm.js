const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { errorEmbed, successEmbed, warningEmbed } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm')
    .setDescription('Bir kullanıcıya DM gönderir')
    .addUserOption(opt => opt.setName('kullanici').setDescription('Mesaj gonderilecek kullanici').setRequired(true))
    .addStringOption(opt => opt.setName('mesaj').setDescription('Gonderilecek mesaj').setMaxLength(2000).setRequired(false))
    .addAttachmentOption(opt => opt.setName('dosya').setDescription('Ek dosya/resim').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const user = interaction.options.getUser('kullanici');
    const content = interaction.options.getString('mesaj');
    const attachment = interaction.options.getAttachment('dosya');

    if (user.bot) {
      return interaction.reply({ embeds: [warningEmbed('Gecersiz', 'Bir bota DM gonderemezsin.')], ephemeral: true });
    }

    if (!content && !attachment) {
      return interaction.reply({ embeds: [warningEmbed('Eksik Bilgi', 'En az bir mesaj veya dosya eklemelisin.')], ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    const files = attachment ? [attachment.url] : [];

    try {
      await user.send({ content: content || undefined, files });
    } catch {
      return interaction.editReply({ embeds: [warningEmbed('Gonderilemedi', `**${user.tag}** DM'lerini kapatmis veya botu engellemis.`)] });
    }

    await interaction.editReply({ embeds: [successEmbed('Mesaj Gonderildi', `Mesajin **${user.tag}** kullanicisina iletildi.`)] });
  },
};