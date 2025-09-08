const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");
require("dotenv").config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

client.once("ready", () => {
  console.log(`✅ Logado como ${client.user.tag}`);
});

// Lista de IDs autorizados a adicionar bots
const AUTHORIZED_IDS = [
  "<@1071977818453442621>",
  "<@1393355595410837555>",
  "<@1372456300314890283>"
];

// Canal de logs
const LOG_CHANNEL_ID = "<#1414405496336810185>";

client.on("guildMemberAdd", async (member) => {
  try {
    if (member.user.bot) {
      // Verifica quem adicionou o bot
      const auditLogs = await member.guild.fetchAuditLogs({ type: 28, limit: 1 }); // 28 = BOT_ADD
      const logEntry = auditLogs.entries.first();

      if (logEntry) {
        const { executor } = logEntry; // quem adicionou o bot

        // Se NÃO está na lista de autorizados → ban
        if (!AUTHORIZED_IDS.includes(executor.id)) {
          await member.ban({ reason: "🚫 Bot não autorizado adicionado ao servidor" });

          // Log
          const logChannel = member.guild.channels.cache.get(LOG_CHANNEL_ID);
          if (logChannel) {
            const embed = new EmbedBuilder()
              .setTitle("🚨 Bot não autorizado bloqueado")
              .setDescription("Um bot foi **banido automaticamente** por não estar na lista de autorizados.")
              .addFields(
                { name: "🤖 Bot", value: `${member.user.tag} (${member.id})`, inline: true },
                { name: "👤 Adicionado por", value: `${executor.tag} (${executor.id})`, inline: true }
              )
              .setColor("Red")
              .setTimestamp();

            logChannel.send({ embeds: [embed] });
          }
        }
      }
    }
  } catch (err) {
    console.error("Erro no anti-bot:", err);
  }
});

client.login(process.env.TOKEN);
