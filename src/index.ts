import { TOKEN, SERVER_ID, MY_ID, AMY_ID, GLOO_ID, LYKOPHOS_ID, NAMIRE_ID, TEEMOTHEE_ID, QATARI_ID, MODROLE_ID, LOLAPAZ_ID, HATERS_ID, CASPIAN_ID, MURKY_ID, ENEMY_ID, QUEZEL_ID, GENERAL_CHANNEL_ID, DUNGEON_CHANNEL_ID, BOTCHI_ID, ART_ID, MODLOG_CHANNEL_ID, MEMBER_ROLE_ID, SURVEY_CHANNEL_ID, REGION_ROLES_MESSAGE_ID, NORDIC_ROLE_ID, WESTERN_EUROPE_ROLE_ID, CENTRAL_EUROPE_ROLE_ID, SOUTHERN_EUROPE_ROLE_ID, EASTERN_EUROPE_ROLE_ID, NORTH_AMERICA_ROLE_ID, CENTRAL_AMERICA_ROLE_ID, CARIBBEAN_ROLE_ID, SOUTH_AMERICA_ROLE_ID, SUBSAHARAN_ROLE_ID, OCEANIA_ROLE_ID, NORTH_AFRICA_ROLE_ID, MIDDLE_EAST_ROLE_ID, CAUCASUS_ROLE_ID, SOUTH_ASIA_ROLE_ID, EAST_ASIA_ROLE_ID, SOUTHEAST_ASIA_ROLE_ID, HE_HIM_ROLE_ID, THEY_THEM_ROLE_ID, SHE_HER_ROLE_ID, RURAL_ROLE_ID, SUBURBAN_ROLE_ID, URBAN_ROLE_ID, POLL_PINGER_ROLE_ID, STREAM_NOTIF_ROLE_ID, ANONYMOUS_ROLE_ID, CHAT_ROLE_ID, AMERICAN_ROLE_ID, CANADIAN_ROLE_ID, FRENCH_ROLE_ID, SPANISH_ROLE_ID, WASP_ROLE_ID, PRONOUN_ROLES_MESSAGE_ID, HABITAT_ROLES_MESSAGE_ID, PING_ROLE_MESSAGE_ID, NOTIF_ROLE_MESSAGE_ID, ANON_ROLE_MESSAGE_ID, CHAT_ROLE_MESSAGE_ID, AMERICAN_ROLE_MESSAGE_ID, CANADIAN_ROLE_MESSAGE_ID, FRENCH_ROLE_MESSAGE_ID, SPANISH_ROLE_MESSAGE_ID, WASP_ROLE_MESSAGE_ID, ROLES_CHANNEL_ID, AGE_VERIFICATION_CHANNEL_ID, MURDERBOT_ID, AGE_VERIFIED_ROLE_ID } from "./config"; 
import { Client, DMChannel, EmbedBuilder, GatewayIntentBits, GuildMember, Message, MessageFlags, MessageType, OmitPartialGroupDMChannel, Partials, TextChannel } from "discord.js";
import {
    findMods,
} from "./utils/findMemberFunctions";
import reminder from "./utils/reminder";
import { banUser, demoteModerator, kickUser } from "./utils/weapons";
import { generalWiper } from "./utils/generalWiper";
import moment from "moment-timezone";
import { sleep } from "./utils/sleep";
import { formatTime } from "./utils/formatTime";
import gifs from "../assets/list.json";
import { checkMessageContent } from "./utils/checkMessageContent";
import { createAgeVerificationButton, createVerificationModButtons } from "./components";
import { isChud } from "./utils/chuds";
import { randomString } from "./utils/randomString";

//cache
const messages: OmitPartialGroupDMChannel<Message<boolean>>[] = [];
const joins: number[] = [];
const reminded: string[] = [];
let assignMemberRole = false;
const wantToBeVerified = new Set<string>();
const wrongFormats = new Map<string, string>();

const client = new Client({
    intents: [
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction
    ]
});

client.once("clientReady", async () => {
    console.log(`Logged in as ${client.user!.tag}`);

    const server = client.guilds.cache.get(SERVER_ID!);
    if (!server) {
        console.log("Couldn't find the server");
        return;
    };


    /* reminder.remindHer(server);

    await server.members.fetch();

    let her: GuildMember | undefined;

    her = server.members.cache.get(AMY_ID!);

    if (!her) {
        her = server.members.cache.get(LOLAPAZ_ID!);
    };

    if (her) {
        reminder.remindHer(her);
    }; */

    const dungeon = server.channels.cache.get(DUNGEON_CHANNEL_ID!) as TextChannel;
    if (!dungeon) {
        console.log("Couldn't find the dungeon");
    } else {
        await dungeon.messages.fetch();
        const botchiMsgs = dungeon.messages.cache.filter(message => message.author.id == BOTCHI_ID);
        if (botchiMsgs.size > 0) {
            botchiMsgs.delete(botchiMsgs.firstKey()!);
            await dungeon.bulkDelete(botchiMsgs);
            console.log("Shut up Botchi");
        };
    };

    const father = server.members.cache.get(MY_ID!) ?? await server.members.fetch(MY_ID!);
    await father?.send("I'm online");

    setTimeout(async () => {
        await reminder.remindHer(server);
    }, 30000);

    setTimeout(async () => generalWiper(server), 1000 * 10);

    /*
    Message cache cleaner
    if the server becomes much more active the clearout condition should be changed
    eg keep the most recent spam detection in some variable and clear the cache if it's more than 5 minutes old
    or something like that
    */
    setInterval(() => {
        if (messages.length && Date.now() - messages[messages.length - 1].createdTimestamp > 1000 * 60 * 5) {
            messages.length = 0;
            console.log("Cleaned out messages cache...");
        }
    }, 1000 * 60 * 15);

    setInterval(async () => {
        await father?.send("Don't forget to renew my hosting!");
    }, 1000 * 60 * 60 * 24 * 2);

    setInterval(() => {
        console.log("It is currently " + moment(Date.now()).tz("Europe/Stockholm").format("YYYY-MM-DD HH:mm"));
    }, 1000 * 60 * 60);

    /* await checkMemberRoles(server); */ //lola gör den själv

    const verificationChannel = (server.channels.cache.get(AGE_VERIFICATION_CHANNEL_ID!) ?? await server.channels.fetch(AGE_VERIFICATION_CHANNEL_ID!)) as TextChannel;
    const verificationChannelMsgs = await verificationChannel.messages.fetch({ limit: 10 });
    const verificationBotMsgs = verificationChannelMsgs.filter(message => message.author.id == MURDERBOT_ID!);
    if (verificationBotMsgs.size == 0) {
        const { file } = gifs[Math.floor(Math.random() * gifs.length)];
        const components = createAgeVerificationButton();
        await verificationChannel.send({
            content: "To get your age verified you will need an image containing the following:\n" +
            "1. Your face clearly visible\n" +
            `2. A handwritten note with today's date and the phrase "Hello Lola"\n` +
            "3. Your id card with your picture and birth year visible (anything else may be blurred out)\n" +
            "Your image will be manually verified by the moderators but they will not be able to see which Discord account it's tied to\n" +
            "Once you click the verification button you will have a 10-minute window to send your image, so I recommend getting it ready beforehand",
            files: [`assets/${file}`],
            components
        })
    }

});

client.login(TOKEN);

//raid warning system
client.on("guildMemberAdd", async (member) => {

    console.log(`${member.displayName} just joined`);

    const guild = member.guild;

    const now = Date.now();
    joins.push(now);

    while (joins.length && now - joins[0] > 30000) {
        console.log(joins);
        joins.shift();
    };

    if (joins.length > 0) {
        console.log("Just confirming the raid detector works... ", `Joins in last 30 seconds: ${joins.length}...`);
    };

    if (joins.length >= 10) {
        const mods = await findMods(guild);

        for (const mod of mods) {
            try {
                await mod.send("Possible raid detected; 10 or more people joined within last 30 seconds");
            } catch {
                console.log(`Failed to DM ${mod}`);
            };
        };
    };

    if (joins.length >= 25) {
        //konsultera lola
    };

    if (joins.length >= 50) {
        //konsultera lola
    };

});

//spam detector
client.on("messageCreate", async (message) => {
    if (message.author.bot) return;

    messages.push(message);

    const userId = message.author.id;
    const usersMsgs = messages.filter(msg => msg.author.id === userId);

    if (usersMsgs.length === 1) return;

    const latest = usersMsgs[usersMsgs.length - 1];
    const penultimate = usersMsgs[usersMsgs.length - 2];
    const latestContent = await checkMessageContent(latest);
    const penultimateContent = await checkMessageContent(penultimate);

    if (latest.createdTimestamp - penultimate.createdTimestamp < 500) {
        console.log(`Suspiciously fast message sent by ${message.author.displayName}; delay: ${latest.createdTimestamp - penultimate.createdTimestamp} milliseconds`);

        const inviteRegex = /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9-]+/i;
        if (latestContent === penultimateContent && (latestContent.length > 50 || inviteRegex.test(message.content))) {
            const member = message.guild?.members.cache.get(message.author.id) ?? await message.guild?.members.fetch(message.author.id);
            if (!member) {
                console.log("Failed to find " + message.author.displayName + " in order to kick them for spamming");
                return;
            };
            const modLog = (message.guild?.channels.cache.get(MODLOG_CHANNEL_ID!) ?? message.guild?.channels.fetch(MODLOG_CHANNEL_ID!)) as TextChannel;
            await modLog.send(`Kicked <@${member.id}> (${member.displayName}, id ${member.id}) for spam`);
            await latest.delete();
            await penultimate.delete();
            try {
                await member.send(
                    "You've been kicked from Lola Paz's server for spamming\n" +
                    "You're free to rejoin, but if you lost control of your account, get 2-factor authentication before doing so"
                )
            } catch {
                await modLog.send("Failed to dm them to get 2FA before rejoining");
            }
            await member.kick("Spam");
        };
    };

});

//mod demoter
client.on("messageCreate", async (message) => {
    if (message.guild) return;
    if (message.author.id != MY_ID) return;
    await client.guilds.fetch();
    const server = client.guilds.cache.get(SERVER_ID!);
    if (!server) {
        console.log("Couldn't find server");
        return;
    };
    if (message.content.toLowerCase().includes("demote")) {
        let id: string | undefined;
        if (message.content.toLowerCase().includes("gloo")) {
            id = GLOO_ID!;
        } else if (message.content.toLowerCase().includes("lyko")) {
            id = LYKOPHOS_ID!;
        } else if (message.content.toLowerCase().includes("namire")) {
            id = NAMIRE_ID!;
        } else if (message.content.toLowerCase().includes("teem")) {
            id = TEEMOTHEE_ID!;
        } else if (message.content.toLocaleLowerCase().includes("hate")) {
            id = HATERS_ID;
        } else if (message.content.toLocaleLowerCase().includes("casp")) {
            id = CASPIAN_ID;
        } else if (message.content.toLowerCase().includes("murk")) {
            id = MURKY_ID;
        } else if (message.content.toLowerCase().includes("quezel")) {
            id = QUEZEL_ID;
        };
        if (!id) return;
        const mod = server.members.cache.get(id);
        console.log(mod?.displayName + " demoted")
        await demoteModerator(mod!, server);
    };
});

//autokicking the enemy if she posts something - no longer needed
client.on("messageCreate", async (message) => {
    if (message.author.id == ENEMY_ID) {
        console.log("The enemy just posted");
        console.log(message.content);
        if (message.type == MessageType.UserJoin) {
            console.log("She just rejoined, false alarm");
            return;
        };
        if (message.content.length == 0) return;
        const server = client.guilds.cache.get(SERVER_ID!);
        const enemy = server!.members.cache.get(ENEMY_ID);
        if (enemy) {
            await kickUser(enemy, "I told you not to chat in here");
            console.log("Got her ass");
        } else {
            console.log("She's not here anymore, Bocchi must have beat me to it");
        };
    };
});

//logging the enemy's reacts - no longer needed
/* client.on("messageReactionAdd", async (reaction) => {
    if (reaction.users.cache.get(ENEMY_ID!)) {
        const server = client.guilds.cache.get(SERVER_ID!);
        const father = server?.members.cache.get(MY_ID!);
        await father?.send(`The enemy just reacted to "${reaction.message}" by ${reaction.message.author?.displayName} with ${reaction.emoji}`)
    };
}); */

//spying on her
client.on("messageCreate", async (message) => {
    if (message.author.id != LOLAPAZ_ID) return;
    if (!keepAnEyeOnHer) return;
    const server = client.guilds.cache.get(SERVER_ID!);
    const father = server!.members.cache.get(MY_ID!);
    await father?.send({
        content: message.content
    });
});

//member leaving logger
client.on("guildMemberRemove", async (leaver) => {
    const server = client.guilds.cache.get(SERVER_ID!);
    const modLog = (await server?.channels.fetch())?.get(MODLOG_CHANNEL_ID!) as TextChannel | null | undefined;
    if (!modLog) {
        console.log("Couldn't find the moderation log");
        return;
    };
    const date = moment(leaver.joinedAt).tz("America/Vancouver").format("YYYY-MM-DD HH:mm");
    const difference = Date.now() - leaver.joinedTimestamp!
    const timeSpent = formatTime(difference);
    await modLog.send(`<@${leaver.user.id}> (${leaver.user.displayName}, id ${leaver.user.id}) left\nThey joined at ${date} (here for ${timeSpent})`);
});

//deleting bochi's dungeon spam
client.on("messageCreate", async (message) => {
    if (message.author.id != BOTCHI_ID) return;
    if (message.channel.id != DUNGEON_CHANNEL_ID) return;
    await message.delete();
    console.log("Shut up Bocchi I'm gonna fuck you in the ass with my sheet metal cock");
    return;
});

//reminding her not to user her private account
client.on("messageCreate", async (message) => {
    if (message.author.id != AMY_ID) return;
    if (message.channel.id == MODLOG_CHANNEL_ID) return;
    await message.delete();
    await message.author.send("You're on your private account dummy!");
});

//qatari ban - redundant
/* client.on("guildMemberAdd", async (member) => {
    if (member.id === QATARI_ID) {
        await banUser(member, "You're not welcome back unless you apologise to Lola first");
    };
}); */

//new member welcome
client.on("guildMemberAdd", async (member ) => {
    const server = client.guilds.cache.get(SERVER_ID!);
    await server!.channels.fetch();
    const generalChannel = server?.channels.cache.get(GENERAL_CHANNEL_ID!) as TextChannel;
    const modLog = server?.channels.cache.get(MODLOG_CHANNEL_ID!) as TextChannel;
    if (assignMemberRole) {
        await member.roles.add(MEMBER_ROLE_ID!);
        const { file, source } = gifs[Math.floor(Math.random() * gifs.length)];
        await generalChannel!.send({
            content: `Welcome <@${member.user.id}>\n` +
            `Source: ${source}`,
            files: [`assets/${file}`]
        });
        try {
            await member.send(
                "Welcome to Lola Paz's server!\n" +
                "There's more to the server than you can see upon joiningn" +
                `You get access to the rest of it by going to <#${SURVEY_CHANNEL_ID!}> and answering some surveys\n` +
                "You should also read through the rules and get some roles in the roles channel once you have access to it\n" +
                "The bot responsible for the surveys is down at the moment so I assigned you the member role myself"
            );
        } catch {
            await modLog.send(`Couldn't send a welcome dm to <@${member.user.id}> (${member.displayName}, id ${member.user.id})`)
        };
    } else {
        try {
            await member.send(
                "Welcome to Lola Paz's server!\n" +
                "There's more to the server than you can see upon joiningn" +
                `You get access to the rest of it by going to <#${SURVEY_CHANNEL_ID!}> and answering some surveys\n` +
                "You should also read through the rules and get some roles in the roles channel once you have access to it"
            );
        } catch {
            await modLog.send(`Couldn't send a welcome dm to <@${member.user.id}> (${member.displayName}, id ${member.user.id})`)
        };
    };
    return;
});

//automatic member approval toggler - merged into single toggle event listener
/* client.on("messageCreate", async (message) => {
    if (message.guild) return;
    if (message.author.id != MY_ID && message.author.id != LOLAPAZ_ID && message.author.id != AMY_ID) return;
    if (message.content.toLowerCase().includes("member role")) {
        assignMemberRole = !assignMemberRole;
        try {
            if (assignMemberRole) {
                await message.author.send("Understood, I'll assign the member role to new members");
            } else {
                await message.author.send("Understood, I'll stop assigning the member role to new members");
            }
        } catch {
            console.log(`Couldn't dm ${message.author.displayName} about member role assignment`);
        }
    }
}); */

//role assignment
client.on("messageReactionAdd", async (reaction, user) => {
    if (reaction.message.channelId != ROLES_CHANNEL_ID) return;
    const server = client.guilds.cache.get(SERVER_ID!);
    const member = server?.members.cache.get(user.id) ?? await server?.members.fetch(user.id);
    switch (reaction.message.id) {
        case REGION_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🫎": {
                    await member?.roles.add(NORDIC_ROLE_ID!);
                    break;
                }
                case "🏰": {
                    await member?.roles.add(WESTERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🍺": {
                    await member?.roles.add(CENTRAL_EUROPE_ROLE_ID!);
                    break;
                }
                case "🏛️": {
                    await member?.roles.add(SOUTHERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🪆": {
                    await member?.roles.add(EASTERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🍁": {
                    await member?.roles.add(NORTH_AMERICA_ROLE_ID!);
                    break;
                }
                case "🌴": {
                    await member?.roles.add(CENTRAL_AMERICA_ROLE_ID!);
                    break;
                }
                case "🏖️": {
                    await member?.roles.add(CARIBBEAN_ROLE_ID!);
                    break;
                }
                case "🦙": {
                    await member?.roles.add(SOUTH_AMERICA_ROLE_ID!);
                    break;
                }
                case "🦁": {
                    await member?.roles.add(SUBSAHARAN_ROLE_ID!);
                    break;
                }
                case "🦘": {
                    await member?.roles.add(OCEANIA_ROLE_ID!);
                    break;
                }
                case "🏜️": {
                    await member?.roles.add(NORTH_AFRICA_ROLE_ID!);
                    break;
                }
                case "🐫": {
                    await member?.roles.add(MIDDLE_EAST_ROLE_ID!);
                    break;
                }
                case "🏔️": {
                    await member?.roles.add(CAUCASUS_ROLE_ID!);
                    break;
                }
                case "🐅": {
                    await member?.roles.add(SOUTH_ASIA_ROLE_ID!);
                    break;
                }
                case "🐉": {
                    await member?.roles.add(EAST_ASIA_ROLE_ID!);
                    break;
                }
                case "🐘": {
                    await member?.roles.add(SOUTHEAST_ASIA_ROLE_ID!);
                    break;
                }
            }
        }
        case PRONOUN_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "♂️": {
                    await member?.roles.add(HE_HIM_ROLE_ID!);
                    break;
                }
                case "⚧": {
                    await member?.roles.add(THEY_THEM_ROLE_ID!);
                    break;
                }
                case "♀️": {
                    await member?.roles.add(SHE_HER_ROLE_ID!);
                    break;
                }
            }
        }
        case HABITAT_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🏞️": {
                    await member?.roles.add(RURAL_ROLE_ID!);
                    break;
                }
                case "🏘️": {
                    await member?.roles.add(SUBURBAN_ROLE_ID!);
                    break;
                }
                case "🌆": {
                    await member?.roles.add(URBAN_ROLE_ID!);
                    break;
                }
            }
        }
        case PING_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🔔") {
                await member?.roles.add(POLL_PINGER_ROLE_ID!);
            }
            break;
        }
        case NOTIF_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍑") {
                await member?.roles.add(STREAM_NOTIF_ROLE_ID!);
            }
            break;
        }
        case ANON_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "💀") {
                await member?.roles.add(ANONYMOUS_ROLE_ID!);
            }
            break;
        }
        case CHAT_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "📣") {
                await member?.roles.add(CHAT_ROLE_ID!);
            }
            break;
        }
        case AMERICAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🦅") {
                await member?.roles.add(AMERICAN_ROLE_ID!);
            }
            break;
        }
        case CANADIAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🇨🇦") {
                await member?.roles.add(CANADIAN_ROLE_ID!);
            }
            break;
        }
        case FRENCH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍾") {
                await member?.roles.add(FRENCH_ROLE_ID!);
            }
            break;
        }
        case SPANISH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍷") {
                await member?.roles.add(SPANISH_ROLE_ID!);
            }
            break;
        }
        case WASP_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🐝") {
                await member?.roles.add(WASP_ROLE_ID!);
            }
            break;
        }
    }
    return;
});

//role removal
client.on("messageReactionRemove", async (reaction, user) => {
    if (reaction.message.channelId != ROLES_CHANNEL_ID) return;
    const server = client.guilds.cache.get(SERVER_ID!);
    const member = server?.members.cache.get(user.id) ?? await server?.members.fetch(user.id);
    switch (reaction.message.id) {
        case REGION_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🫎": {
                    await member?.roles.remove(NORDIC_ROLE_ID!);
                    break;
                }
                case "🏰": {
                    await member?.roles.remove(WESTERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🍺": {
                    await member?.roles.remove(CENTRAL_EUROPE_ROLE_ID!);
                    break;
                }
                case "🏛️": {
                    await member?.roles.remove(SOUTHERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🪆": {
                    await member?.roles.remove(EASTERN_EUROPE_ROLE_ID!);
                    break;
                }
                case "🍁": {
                    await member?.roles.remove(NORTH_AMERICA_ROLE_ID!);
                    break;
                }
                case "🌴": {
                    await member?.roles.remove(CENTRAL_AMERICA_ROLE_ID!);
                    break;
                }
                case "🏖️": {
                    await member?.roles.remove(CARIBBEAN_ROLE_ID!);
                    break;
                }
                case "🦙": {
                    await member?.roles.remove(SOUTH_AMERICA_ROLE_ID!);
                    break;
                }
                case "🦁": {
                    await member?.roles.remove(SUBSAHARAN_ROLE_ID!);
                    break;
                }
                case "🦘": {
                    await member?.roles.remove(OCEANIA_ROLE_ID!);
                    break;
                }
                case "🏜️": {
                    await member?.roles.remove(NORTH_AFRICA_ROLE_ID!);
                    break;
                }
                case "🐫": {
                    await member?.roles.remove(MIDDLE_EAST_ROLE_ID!);
                    break;
                }
                case "🏔️": {
                    await member?.roles.remove(CAUCASUS_ROLE_ID!);
                    break;
                }
                case "🐅": {
                    await member?.roles.remove(SOUTH_ASIA_ROLE_ID!);
                    break;
                }
                case "🐉": {
                    await member?.roles.remove(EAST_ASIA_ROLE_ID!);
                    break;
                }
                case "🐘": {
                    await member?.roles.remove(SOUTHEAST_ASIA_ROLE_ID!);
                    break;
                }
            }
        }
        case PRONOUN_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "♂️": {
                    await member?.roles.remove(HE_HIM_ROLE_ID!);
                    break;
                }
                case "⚧": {
                    await member?.roles.remove(THEY_THEM_ROLE_ID!);
                    break;
                }
                case "♀️": {
                    await member?.roles.remove(SHE_HER_ROLE_ID!);
                    break;
                }
            }
        }
        case HABITAT_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🏞️": {
                    await member?.roles.remove(RURAL_ROLE_ID!);
                    break;
                }
                case "🏘️": {
                    await member?.roles.remove(SUBURBAN_ROLE_ID!);
                    break;
                }
                case "🌆": {
                    await member?.roles.remove(URBAN_ROLE_ID!);
                    break;
                }
            }
        }
        case PING_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🔔") {
                await member?.roles.remove(POLL_PINGER_ROLE_ID!);
            }
            break;
        }
        case NOTIF_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍑") {
                await member?.roles.remove(STREAM_NOTIF_ROLE_ID!);
            }
            break;
        }
        case ANON_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "💀") {
                await member?.roles.remove(ANONYMOUS_ROLE_ID!);
            }
            break;
        }
        case CHAT_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "📣") {
                await member?.roles.remove(CHAT_ROLE_ID!);
            }
            break;
        }
        case AMERICAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🦅") {
                await member?.roles.remove(AMERICAN_ROLE_ID!);
            }
            break;
        }
        case CANADIAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🇨🇦") {
                await member?.roles.remove(CANADIAN_ROLE_ID!);
            }
            break;
        }
        case FRENCH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍾") {
                await member?.roles.remove(FRENCH_ROLE_ID!);
            }
            break;
        }
        case SPANISH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍷") {
                await member?.roles.remove(SPANISH_ROLE_ID!);
            }
            break;
        }
        case WASP_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🐝") {
                await member?.roles.remove(WASP_ROLE_ID!);
            }
            break;
        }
    }
    return;
});

//age verification process start
client.on("interactionCreate", async (interaction) => {
    if (interaction.isButton()) {
        if (interaction.customId == "start_age_verification_button") {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });
            wantToBeVerified.add(interaction.user.id);
            setTimeout(() => {
                wantToBeVerified.delete(interaction.user.id);
            }, 1000 * 60 * 10);
            try {
                await interaction.user.send({
                    content: `Reply to this dm with your image and the word "verification" within 10 minutes and I'll defer it (anonymously) to the moderators for verification`
                });
                await interaction.editReply({
                    content: "I've sent you a dm"
                });
            } catch {
                await interaction.editReply({
                    content: (
                        "I couldn't dm you\n" +
                        "Enable DMs from server members in your privacy settings and try again"
                    )
                });
            }
        }
        return;
    } else return;
});

//age verification submission
client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (message.guild) return;
    if (message.content.toLowerCase().includes("verification")) {
        if (wantToBeVerified.has(message.author.id)) {
            if (message.attachments.size == 1) {
                const server = client.guilds.cache.get(SERVER_ID!) ?? await client.guilds.fetch(SERVER_ID!);
                const modLog = (server.channels.cache.get(MODLOG_CHANNEL_ID!) ?? server.channels.fetch(MODLOG_CHANNEL_ID!)) as TextChannel;
                if (!modLog) {
                    console.log("Aborted verification process due to failure to find moderation log");
                    wantToBeVerified.delete(message.author.id);
                    return;
                }
                const image = message.attachments.first();
                const components = createVerificationModButtons(message.author.id);
                await modLog.send({
                    content: `Age verification request <@${MY_ID}> <@${LOLAPAZ_ID}>`,
                    files: [image!.url],
                    components
                });
                await message.reply({
                    content: "Your submission has been deferred to the moderators"
                })
            } else {
                try {
                    await message.reply(
                        `You need to reply with exactly one image and the word "verification", try again`
                    )
                } catch {
                    console.log("Something went wrong during my age verification process")
                }
            }
        } else {
            try {
                await message.reply(
                    "Your time limit seems to have expired"
                )
            } catch {
                console.log("Something went wrong during my age verification process");
            }
        }
        return;
    } else return; 
});

//age verification approval or rejection
client.on("interactionCreate", async (interaction) => {

    if (interaction.user.bot) return;
    if (!interaction.isButton()) return;
    if (!interaction.customId.startsWith("age_")) return;
    await interaction.deferUpdate();

    const server = client.guilds.cache.get(SERVER_ID!) ?? await client.guilds.fetch(SERVER_ID!);
    const modLog = (server.channels.cache.get(MODLOG_CHANNEL_ID!) ?? await server.channels.fetch(MODLOG_CHANNEL_ID!)) as TextChannel;
    if (!modLog) {
        console.log("Failed to find moderation log");
        return;
    }

    if (interaction.customId.startsWith("age_approve_")) {
        const userId = interaction.customId.slice(12);
        const member = server.members.cache.get(userId) ?? await server.members.fetch(userId);
        if (member) {
            await member.roles.add(AGE_VERIFIED_ROLE_ID);
            await interaction.message.edit({
                content: `Approved by ${interaction.user.displayName}`,
                files: [],
                components: []
            })
            try {
                await member.send("Your age verification request has been approved");
            } catch {
                console.log("Failed to dm someone about age verification approval");
            }
        } else {
            await modLog.send("I couldn't find them in the server anymore to assign the role");
        }
    }

    if (interaction.customId.startsWith("age_wrong_format_")) {
        const userId = interaction.customId.slice(17);
        const member = server.members.cache.get(userId) ?? await server.members.fetch(userId);

        if (!member) {
            await interaction.message.edit({
                content: "They seem to have left the server",
                files: [],
                components: []
            });
            return;
        }
        const keyString = randomString(5);
        wrongFormats.set(keyString, userId);
        await interaction.message.reply({
            content: `Reply to this message with the code ${keyString} followed by what's wrong with the submitted image and I'll dm it to them\n` +
            `Example reply: "${keyString} You need to include your id card with your birthdate and picture visible"`
        });
        setTimeout(async () => {
            await interaction.message.edit({
                content: `Rejected by ${interaction.user.displayName} for wrong format`,
                files: [],
                components: []
            })
        }, 1000 * 60 * 15);
    }

    if (interaction.customId.startsWith("age_underage_")) {
        const userId = interaction.customId.slice(13);
        const member = server.members.cache.get(userId) ?? await server.members.fetch(userId);
        if (member) {
            try {
                await member.send("You've been banned for being underage");
            } catch {
                await interaction.message.reply("Failed to dm them");
            }
        } else {
            await interaction.message.reply("I couldn't find them in the server to dm them");
        }
        await member.ban({
            reason: "Underage"
        });
        await interaction.message.edit({
            content: `Rejected by ${interaction.user.displayName}; banned for being underage`,
            files: [],
            components: []
        });
    }

    return;

});

//age verification instructions
client.on("messageCreate", async (message) => {
    if (message.author.bot) return;
    if (message.channel.id != MODLOG_CHANNEL_ID) return;
    const code = message.content.slice(0, 5);
    const restOfMessage = message.content.slice(5);
    const user = wrongFormats.get(code);
    if (!user) return;
    const server = client.guilds.cache.get(SERVER_ID!) ?? await client.guilds.fetch(SERVER_ID!);
    const member = server.members.cache.get(user) ?? await server.members.fetch(user);
    if (!member) return;
    wrongFormats.delete(code);
    try {
        await member.send(
            "Your age verification image was of the wrong format:\n" +
            restOfMessage +
            `\nIf you want to send a new one you must start the process over in <#${AGE_VERIFICATION_CHANNEL_ID}>`
        );
        await message.reply("Instructions sent");
    } catch {
        await message.reply("Couldn't dm them");
    }
});

//chud detector activation toggle - move all toggles into the same one to save memory
let chudGenocide = false;
let keepAnEyeOnHer = false;

client.on("messageCreate", async (message) => {
    if (message.guild) return;
    if (message.author.id != MY_ID && message.author.id != LOLAPAZ_ID && message.author.id != AMY_ID) return;
    if (message.content.toLowerCase().includes("chud")) {
        chudGenocide = !chudGenocide;
        try {
            if (chudGenocide) {
                await message.author.send("Understood, I'll ban any chuds who show up");
            } else {
                await message.author.send("Understood, I'll leave any chuds that show up be for now");
            }
        } catch {
            console.log("Couldn't dm you or her about the chud genocide toggle");
        }
    }
    if (message.content.toLowerCase().includes("member role")) {
        assignMemberRole = !assignMemberRole;
        try {
            if (assignMemberRole) {
                await message.author.send("Understood, I'll assign the member role to new members");
            } else {
                await message.author.send("Understood, I'll stop assigning the member role to new members");
            }
        } catch {
            console.log(`Couldn't dm ${message.author.displayName} about member role assignment`);
        }
    }
    if (message.content.toLowerCase().includes("toggle surveillance") && message.author.id == MY_ID) {
        keepAnEyeOnHer = !keepAnEyeOnHer;
        await message.author.send(keepAnEyeOnHer ? "I'll keep an eye on her" : "I'll leave her be for now");
    };
    if (message.content.toLowerCase() === "stop") {
        message.reply(`Oki I'll stop. If you ever want me to start again, just dm me "start"`);
        reminder.stopBothering();
    };
    if (message.content.toLowerCase() === "start") {
        message.reply("Oki I'll start again");
        reminder.startAgain(client);
    };
    return;
});

//chud detector
client.on("guildMemberAdd", async (member) => {
    if (!chudGenocide) return;
    if (isChud(member.id)) {
        await member.ban({
            reason: "Preemptive ban of chud server member"
        });
    }
});