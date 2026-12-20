"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("./config");
const discord_js_1 = require("discord.js");
const findMemberFunctions_1 = require("./utils/findMemberFunctions");
const reminder_1 = __importDefault(require("./utils/reminder"));
const weapons_1 = require("./utils/weapons");
const generalWiper_1 = require("./utils/generalWiper");
const moment_timezone_1 = __importDefault(require("moment-timezone"));
const formatTime_1 = require("./utils/formatTime");
const list_json_1 = __importDefault(require("../assets/list.json"));
const checkMessageContent_1 = require("./utils/checkMessageContent");
const components_1 = require("./components");
const chuds_1 = require("./utils/chuds");
const randomString_1 = require("./utils/randomString");
//cache
const messages = [];
const joins = [];
const reminded = [];
let assignMemberRole = false;
const wantToBeVerified = new Set();
const wrongFormats = new Map();
const client = new discord_js_1.Client({
    intents: [
        discord_js_1.GatewayIntentBits.GuildMembers,
        discord_js_1.GatewayIntentBits.Guilds,
        discord_js_1.GatewayIntentBits.GuildMessages,
        discord_js_1.GatewayIntentBits.MessageContent,
        discord_js_1.GatewayIntentBits.DirectMessages,
        discord_js_1.GatewayIntentBits.GuildMessageReactions
    ],
    partials: [
        discord_js_1.Partials.Message,
        discord_js_1.Partials.Channel,
        discord_js_1.Partials.Reaction
    ]
});
client.once("clientReady", () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    console.log(`Logged in as ${client.user.tag}`);
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    if (!server) {
        console.log("Couldn't find the server");
        return;
    }
    ;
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
    const dungeon = server.channels.cache.get(config_1.DUNGEON_CHANNEL_ID);
    if (!dungeon) {
        console.log("Couldn't find the dungeon");
    }
    else {
        yield dungeon.messages.fetch();
        const botchiMsgs = dungeon.messages.cache.filter(message => message.author.id == config_1.BOTCHI_ID);
        if (botchiMsgs.size > 0) {
            botchiMsgs.delete(botchiMsgs.firstKey());
            yield dungeon.bulkDelete(botchiMsgs);
            console.log("Shut up Botchi");
        }
        ;
    }
    ;
    const father = (_a = server.members.cache.get(config_1.MY_ID)) !== null && _a !== void 0 ? _a : yield server.members.fetch(config_1.MY_ID);
    yield (father === null || father === void 0 ? void 0 : father.send("I'm online"));
    setTimeout(() => __awaiter(void 0, void 0, void 0, function* () {
        yield reminder_1.default.remindHer(server);
    }), 30000);
    setTimeout(() => __awaiter(void 0, void 0, void 0, function* () { return (0, generalWiper_1.generalWiper)(server); }), 1000 * 10);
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
    setInterval(() => __awaiter(void 0, void 0, void 0, function* () {
        yield (father === null || father === void 0 ? void 0 : father.send("Don't forget to renew my hosting!"));
    }), 1000 * 60 * 60 * 24 * 2);
    setInterval(() => {
        console.log("It is currently " + (0, moment_timezone_1.default)(Date.now()).tz("Europe/Stockholm").format("YYYY-MM-DD HH:mm"));
    }, 1000 * 60 * 60);
    /* await checkMemberRoles(server); */ //lola gör den själv
    const verificationChannel = ((_b = server.channels.cache.get(config_1.AGE_VERIFICATION_CHANNEL_ID)) !== null && _b !== void 0 ? _b : yield server.channels.fetch(config_1.AGE_VERIFICATION_CHANNEL_ID));
    const verificationChannelMsgs = yield verificationChannel.messages.fetch({ limit: 10 });
    const verificationBotMsgs = verificationChannelMsgs.filter(message => message.author.id == config_1.MURDERBOT_ID);
    if (verificationBotMsgs.size == 0) {
        const { file } = list_json_1.default[Math.floor(Math.random() * list_json_1.default.length)];
        const components = (0, components_1.createAgeVerificationButton)();
        yield verificationChannel.send({
            content: "Here will go the instructions for what to include in the image\n" +
                "The image will be an example so people understand correctly",
            files: [`assets/${file}`],
            components
        });
    }
}));
client.login(config_1.TOKEN);
//raid warning system
client.on("guildMemberAdd", (member) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(`${member.displayName} just joined`);
    const guild = member.guild;
    const now = Date.now();
    joins.push(now);
    while (joins.length && now - joins[0] > 30000) {
        console.log(joins);
        joins.shift();
    }
    ;
    if (joins.length > 0) {
        console.log("Just confirming the raid detector works... ", `Joins in last 30 seconds: ${joins.length}...`);
    }
    ;
    if (joins.length >= 10) {
        const mods = yield (0, findMemberFunctions_1.findMods)(guild);
        for (const mod of mods) {
            try {
                yield mod.send("Possible raid detected; 10 or more people joined within last 30 seconds");
            }
            catch (_a) {
                console.log(`Failed to DM ${mod}`);
            }
            ;
        }
        ;
    }
    ;
    if (joins.length >= 25) {
        //konsultera lola
    }
    ;
    if (joins.length >= 50) {
        //konsultera lola
    }
    ;
}));
//spam detector
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    if (message.author.bot)
        return;
    messages.push(message);
    const userId = message.author.id;
    const usersMsgs = messages.filter(msg => msg.author.id === userId);
    if (usersMsgs.length === 1)
        return;
    const latest = usersMsgs[usersMsgs.length - 1];
    const penultimate = usersMsgs[usersMsgs.length - 2];
    const latestContent = yield (0, checkMessageContent_1.checkMessageContent)(latest);
    const penultimateContent = yield (0, checkMessageContent_1.checkMessageContent)(penultimate);
    if (latest.createdTimestamp - penultimate.createdTimestamp < 500) {
        console.log(`Suspiciously fast message sent by ${message.author.displayName}; delay: ${latest.createdTimestamp - penultimate.createdTimestamp} milliseconds`);
        const inviteRegex = /(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9-]+/i;
        if (latestContent === penultimateContent && (latestContent.length > 50 || inviteRegex.test(message.content))) {
            const member = (_b = (_a = message.guild) === null || _a === void 0 ? void 0 : _a.members.cache.get(message.author.id)) !== null && _b !== void 0 ? _b : yield ((_c = message.guild) === null || _c === void 0 ? void 0 : _c.members.fetch(message.author.id));
            if (!member) {
                console.log("Failed to find " + message.author.displayName + " in order to kick them for spamming");
                return;
            }
            ;
            const modLog = ((_e = (_d = message.guild) === null || _d === void 0 ? void 0 : _d.channels.cache.get(config_1.MODLOG_CHANNEL_ID)) !== null && _e !== void 0 ? _e : (_f = message.guild) === null || _f === void 0 ? void 0 : _f.channels.fetch(config_1.MODLOG_CHANNEL_ID));
            yield modLog.send(`Kicked <@${member.id}> (${member.displayName}, id ${member.id}) for spam`);
            yield latest.delete();
            yield penultimate.delete();
            try {
                yield member.send("You've been kicked from Lola Paz's server for spamming\n" +
                    "You're free to rejoin, but if you lost control of your account, get 2-factor authentication before doing so");
            }
            catch (_g) {
                yield modLog.send("Failed to dm them to get 2FA before rejoining");
            }
            yield member.kick("Spam");
        }
        ;
    }
    ;
}));
//mod demoter
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.guild)
        return;
    if (message.author.id != config_1.MY_ID)
        return;
    yield client.guilds.fetch();
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    if (!server) {
        console.log("Couldn't find server");
        return;
    }
    ;
    if (message.content.toLowerCase().includes("demote")) {
        let id;
        if (message.content.toLowerCase().includes("gloo")) {
            id = config_1.GLOO_ID;
        }
        else if (message.content.toLowerCase().includes("lyko")) {
            id = config_1.LYKOPHOS_ID;
        }
        else if (message.content.toLowerCase().includes("namire")) {
            id = config_1.NAMIRE_ID;
        }
        else if (message.content.toLowerCase().includes("teem")) {
            id = config_1.TEEMOTHEE_ID;
        }
        else if (message.content.toLocaleLowerCase().includes("hate")) {
            id = config_1.HATERS_ID;
        }
        else if (message.content.toLocaleLowerCase().includes("casp")) {
            id = config_1.CASPIAN_ID;
        }
        else if (message.content.toLowerCase().includes("murk")) {
            id = config_1.MURKY_ID;
        }
        else if (message.content.toLowerCase().includes("quezel")) {
            id = config_1.QUEZEL_ID;
        }
        ;
        if (!id)
            return;
        const mod = server.members.cache.get(id);
        console.log((mod === null || mod === void 0 ? void 0 : mod.displayName) + " demoted");
        yield (0, weapons_1.demoteModerator)(mod, server);
    }
    ;
}));
//autokicking the enemy if she posts something - no longer needed
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.author.id == config_1.ENEMY_ID) {
        console.log("The enemy just posted");
        console.log(message.content);
        if (message.type == discord_js_1.MessageType.UserJoin) {
            console.log("She just rejoined, false alarm");
            return;
        }
        ;
        if (message.content.length == 0)
            return;
        const server = client.guilds.cache.get(config_1.SERVER_ID);
        const enemy = server.members.cache.get(config_1.ENEMY_ID);
        if (enemy) {
            yield (0, weapons_1.kickUser)(enemy, "I told you not to chat in here");
            console.log("Got her ass");
        }
        else {
            console.log("She's not here anymore, Bocchi must have beat me to it");
        }
        ;
    }
    ;
}));
//logging the enemy's reacts - no longer needed
/* client.on("messageReactionAdd", async (reaction) => {
    if (reaction.users.cache.get(ENEMY_ID!)) {
        const server = client.guilds.cache.get(SERVER_ID!);
        const father = server?.members.cache.get(MY_ID!);
        await father?.send(`The enemy just reacted to "${reaction.message}" by ${reaction.message.author?.displayName} with ${reaction.emoji}`)
    };
}); */
//spying on her
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.author.id != config_1.LOLAPAZ_ID)
        return;
    if (!keepAnEyeOnHer)
        return;
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    const father = server.members.cache.get(config_1.MY_ID);
    yield (father === null || father === void 0 ? void 0 : father.send({
        content: message.content
    }));
}));
//member leaving logger
client.on("guildMemberRemove", (leaver) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    const modLog = (_a = (yield (server === null || server === void 0 ? void 0 : server.channels.fetch()))) === null || _a === void 0 ? void 0 : _a.get(config_1.MODLOG_CHANNEL_ID);
    if (!modLog) {
        console.log("Couldn't find the moderation log");
        return;
    }
    ;
    const date = (0, moment_timezone_1.default)(leaver.joinedAt).tz("America/Vancouver").format("YYYY-MM-DD HH:mm");
    const difference = Date.now() - leaver.joinedTimestamp;
    const timeSpent = (0, formatTime_1.formatTime)(difference);
    yield modLog.send(`<@${leaver.user.id}> (${leaver.user.displayName}, id ${leaver.user.id}) left\nThey joined at ${date} (here for ${timeSpent})`);
}));
//deleting bochi's dungeon spam
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.author.id != config_1.BOTCHI_ID)
        return;
    if (message.channel.id != config_1.DUNGEON_CHANNEL_ID)
        return;
    yield message.delete();
    console.log("Shut up Bocchi I'm gonna fuck you in the ass with my sheet metal cock");
    return;
}));
//reminding her not to user her private account
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.author.id != config_1.AMY_ID)
        return;
    if (message.channel.id == config_1.MODLOG_CHANNEL_ID)
        return;
    yield message.delete();
    yield message.author.send("You're on your private account dummy!");
}));
//qatari ban - redundant
/* client.on("guildMemberAdd", async (member) => {
    if (member.id === QATARI_ID) {
        await banUser(member, "You're not welcome back unless you apologise to Lola first");
    };
}); */
//new member welcome
client.on("guildMemberAdd", (member) => __awaiter(void 0, void 0, void 0, function* () {
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    yield server.channels.fetch();
    const generalChannel = server === null || server === void 0 ? void 0 : server.channels.cache.get(config_1.GENERAL_CHANNEL_ID);
    const modLog = server === null || server === void 0 ? void 0 : server.channels.cache.get(config_1.MODLOG_CHANNEL_ID);
    if (assignMemberRole) {
        yield member.roles.add(config_1.MEMBER_ROLE_ID);
        const { file, source } = list_json_1.default[Math.floor(Math.random() * list_json_1.default.length)];
        yield generalChannel.send({
            content: `Welcome <@${member.user.id}>\n` +
                `Source: ${source}`,
            files: [`assets/${file}`]
        });
        try {
            yield member.send("Welcome to Lola Paz's server!\n" +
                "There's more to the server than you can see upon joiningn" +
                `You get access to the rest of it by going to <#${config_1.SURVEY_CHANNEL_ID}> and answering some surveys\n` +
                "You should also read through the rules and get some roles in the roles channel once you have access to it\n" +
                "The bot responsible for the surveys is down at the moment so I assigned you the member role myself");
        }
        catch (_a) {
            yield modLog.send(`Couldn't send a welcome dm to <@${member.user.id}> (${member.displayName}, id ${member.user.id})`);
        }
        ;
    }
    else {
        try {
            yield member.send("Welcome to Lola Paz's server!\n" +
                "There's more to the server than you can see upon joiningn" +
                `You get access to the rest of it by going to <#${config_1.SURVEY_CHANNEL_ID}> and answering some surveys\n` +
                "You should also read through the rules and get some roles in the roles channel once you have access to it");
        }
        catch (_b) {
            yield modLog.send(`Couldn't send a welcome dm to <@${member.user.id}> (${member.displayName}, id ${member.user.id})`);
        }
        ;
    }
    ;
    return;
}));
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
client.on("messageReactionAdd", (reaction, user) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (reaction.message.channelId != config_1.ROLES_CHANNEL_ID)
        return;
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    const member = (_a = server === null || server === void 0 ? void 0 : server.members.cache.get(user.id)) !== null && _a !== void 0 ? _a : yield (server === null || server === void 0 ? void 0 : server.members.fetch(user.id));
    switch (reaction.message.id) {
        case config_1.REGION_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🫎": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.NORDIC_ROLE_ID));
                    break;
                }
                case "🏰": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.WESTERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🍺": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CENTRAL_EUROPE_ROLE_ID));
                    break;
                }
                case "🏛️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SOUTHERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🪆": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.EASTERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🍁": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.NORTH_AMERICA_ROLE_ID));
                    break;
                }
                case "🌴": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CENTRAL_AMERICA_ROLE_ID));
                    break;
                }
                case "🏖️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CARIBBEAN_ROLE_ID));
                    break;
                }
                case "🦙": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SOUTH_AMERICA_ROLE_ID));
                    break;
                }
                case "🦁": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SUBSAHARAN_ROLE_ID));
                    break;
                }
                case "🦘": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.OCEANIA_ROLE_ID));
                    break;
                }
                case "🏜️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.NORTH_AFRICA_ROLE_ID));
                    break;
                }
                case "🐫": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.MIDDLE_EAST_ROLE_ID));
                    break;
                }
                case "🏔️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CAUCASUS_ROLE_ID));
                    break;
                }
                case "🐅": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SOUTH_ASIA_ROLE_ID));
                    break;
                }
                case "🐉": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.EAST_ASIA_ROLE_ID));
                    break;
                }
                case "🐘": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SOUTHEAST_ASIA_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.PRONOUN_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "♂️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.HE_HIM_ROLE_ID));
                    break;
                }
                case "⚧": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.THEY_THEM_ROLE_ID));
                    break;
                }
                case "♀️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SHE_HER_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.HABITAT_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🏞️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.RURAL_ROLE_ID));
                    break;
                }
                case "🏘️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SUBURBAN_ROLE_ID));
                    break;
                }
                case "🌆": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.URBAN_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.PING_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🔔") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.POLL_PINGER_ROLE_ID));
            }
            break;
        }
        case config_1.NOTIF_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍑") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.STREAM_NOTIF_ROLE_ID));
            }
            break;
        }
        case config_1.ANON_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "💀") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.ANONYMOUS_ROLE_ID));
            }
            break;
        }
        case config_1.CHAT_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "📣") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CHAT_ROLE_ID));
            }
            break;
        }
        case config_1.AMERICAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🦅") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.AMERICAN_ROLE_ID));
            }
            break;
        }
        case config_1.CANADIAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🇨🇦") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.CANADIAN_ROLE_ID));
            }
            break;
        }
        case config_1.FRENCH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍾") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.FRENCH_ROLE_ID));
            }
            break;
        }
        case config_1.SPANISH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍷") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.SPANISH_ROLE_ID));
            }
            break;
        }
        case config_1.WASP_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🐝") {
                yield (member === null || member === void 0 ? void 0 : member.roles.add(config_1.WASP_ROLE_ID));
            }
            break;
        }
    }
    return;
}));
//role removal
client.on("messageReactionRemove", (reaction, user) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (reaction.message.channelId != config_1.ROLES_CHANNEL_ID)
        return;
    const server = client.guilds.cache.get(config_1.SERVER_ID);
    const member = (_a = server === null || server === void 0 ? void 0 : server.members.cache.get(user.id)) !== null && _a !== void 0 ? _a : yield (server === null || server === void 0 ? void 0 : server.members.fetch(user.id));
    switch (reaction.message.id) {
        case config_1.REGION_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🫎": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.NORDIC_ROLE_ID));
                    break;
                }
                case "🏰": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.WESTERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🍺": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CENTRAL_EUROPE_ROLE_ID));
                    break;
                }
                case "🏛️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SOUTHERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🪆": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.EASTERN_EUROPE_ROLE_ID));
                    break;
                }
                case "🍁": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.NORTH_AMERICA_ROLE_ID));
                    break;
                }
                case "🌴": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CENTRAL_AMERICA_ROLE_ID));
                    break;
                }
                case "🏖️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CARIBBEAN_ROLE_ID));
                    break;
                }
                case "🦙": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SOUTH_AMERICA_ROLE_ID));
                    break;
                }
                case "🦁": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SUBSAHARAN_ROLE_ID));
                    break;
                }
                case "🦘": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.OCEANIA_ROLE_ID));
                    break;
                }
                case "🏜️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.NORTH_AFRICA_ROLE_ID));
                    break;
                }
                case "🐫": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.MIDDLE_EAST_ROLE_ID));
                    break;
                }
                case "🏔️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CAUCASUS_ROLE_ID));
                    break;
                }
                case "🐅": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SOUTH_ASIA_ROLE_ID));
                    break;
                }
                case "🐉": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.EAST_ASIA_ROLE_ID));
                    break;
                }
                case "🐘": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SOUTHEAST_ASIA_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.PRONOUN_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "♂️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.HE_HIM_ROLE_ID));
                    break;
                }
                case "⚧": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.THEY_THEM_ROLE_ID));
                    break;
                }
                case "♀️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SHE_HER_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.HABITAT_ROLES_MESSAGE_ID: {
            switch (reaction.emoji.name) {
                case "🏞️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.RURAL_ROLE_ID));
                    break;
                }
                case "🏘️": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SUBURBAN_ROLE_ID));
                    break;
                }
                case "🌆": {
                    yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.URBAN_ROLE_ID));
                    break;
                }
            }
        }
        case config_1.PING_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🔔") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.POLL_PINGER_ROLE_ID));
            }
            break;
        }
        case config_1.NOTIF_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍑") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.STREAM_NOTIF_ROLE_ID));
            }
            break;
        }
        case config_1.ANON_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "💀") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.ANONYMOUS_ROLE_ID));
            }
            break;
        }
        case config_1.CHAT_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "📣") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CHAT_ROLE_ID));
            }
            break;
        }
        case config_1.AMERICAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🦅") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.AMERICAN_ROLE_ID));
            }
            break;
        }
        case config_1.CANADIAN_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🇨🇦") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.CANADIAN_ROLE_ID));
            }
            break;
        }
        case config_1.FRENCH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍾") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.FRENCH_ROLE_ID));
            }
            break;
        }
        case config_1.SPANISH_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🍷") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.SPANISH_ROLE_ID));
            }
            break;
        }
        case config_1.WASP_ROLE_MESSAGE_ID: {
            if (reaction.emoji.name == "🐝") {
                yield (member === null || member === void 0 ? void 0 : member.roles.remove(config_1.WASP_ROLE_ID));
            }
            break;
        }
    }
    return;
}));
//age verification process start
client.on("interactionCreate", (interaction) => __awaiter(void 0, void 0, void 0, function* () {
    if (interaction.isButton()) {
        if (interaction.customId == "start_age_verification_button") {
            yield interaction.deferReply({ flags: discord_js_1.MessageFlags.Ephemeral });
            wantToBeVerified.add(interaction.user.id);
            setTimeout(() => {
                wantToBeVerified.delete(interaction.user.id);
            }, 1000 * 60 * 10);
            try {
                yield interaction.user.send({
                    content: `Reply to this dm with your image and the word "verification" within 10 minutes and I'll defer it (anonymously) to the moderators for verification`
                });
                yield interaction.editReply({
                    content: "I've sent you a dm"
                });
            }
            catch (_a) {
                yield interaction.editReply({
                    content: ("I couldn't dm you\n" +
                        "Enable DMs from server members in your privacy settings and try again")
                });
            }
        }
        return;
    }
    else
        return;
}));
//age verification submission
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (message.author.bot)
        return;
    if (message.guild)
        return;
    if (message.content.toLowerCase().includes("verification")) {
        if (wantToBeVerified.has(message.author.id)) {
            if (message.attachments.size == 1) {
                const server = (_a = client.guilds.cache.get(config_1.SERVER_ID)) !== null && _a !== void 0 ? _a : yield client.guilds.fetch(config_1.SERVER_ID);
                const modLog = ((_b = server.channels.cache.get(config_1.MODLOG_CHANNEL_ID)) !== null && _b !== void 0 ? _b : server.channels.fetch(config_1.MODLOG_CHANNEL_ID));
                if (!modLog) {
                    console.log("Aborted verification process due to failure to find moderation log");
                    wantToBeVerified.delete(message.author.id);
                    return;
                }
                const image = message.attachments.first();
                const components = (0, components_1.createVerificationModButtons)(message.author.id);
                yield modLog.send({
                    content: `Age verification request <@${config_1.MY_ID}> <@${config_1.LOLAPAZ_ID}>`,
                    files: [image.url],
                    components
                });
                yield message.reply({
                    content: "Your submission has been deferred to the moderators"
                });
            }
            else {
                try {
                    yield message.reply(`You need to reply with exactly one image and the word "verification", try again`);
                }
                catch (_c) {
                    console.log("Something went wrong during my age verification process");
                }
            }
        }
        else {
            try {
                yield message.reply("Your time limit seems to have expired");
            }
            catch (_d) {
                console.log("Something went wrong during my age verification process");
            }
        }
        return;
    }
    else
        return;
}));
//age verification approval or rejection
client.on("interactionCreate", (interaction) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    if (interaction.user.bot)
        return;
    if (!interaction.isButton())
        return;
    if (!interaction.customId.startsWith("age_"))
        return;
    yield interaction.deferUpdate();
    const server = (_a = client.guilds.cache.get(config_1.SERVER_ID)) !== null && _a !== void 0 ? _a : yield client.guilds.fetch(config_1.SERVER_ID);
    const modLog = ((_b = server.channels.cache.get(config_1.MODLOG_CHANNEL_ID)) !== null && _b !== void 0 ? _b : yield server.channels.fetch(config_1.MODLOG_CHANNEL_ID));
    if (!modLog) {
        console.log("Failed to find moderation log");
        return;
    }
    if (interaction.customId.startsWith("age_approve_")) {
        const userId = interaction.customId.slice(12);
        const member = (_c = server.members.cache.get(userId)) !== null && _c !== void 0 ? _c : yield server.members.fetch(userId);
        if (member) {
            yield member.roles.add(config_1.AGE_VERIFIED_ROLE_ID);
            yield interaction.message.edit({
                content: `Approved by ${interaction.user.displayName}`,
                files: [],
                components: []
            });
            try {
                yield member.send("Your age verification request has been approved");
            }
            catch (_f) {
                console.log("Failed to dm someone about age verification approval");
            }
        }
        else {
            yield modLog.send("I couldn't find them in the server anymore to assign the role");
        }
    }
    if (interaction.customId.startsWith("age_wrong_format_")) {
        const userId = interaction.customId.slice(17);
        const member = (_d = server.members.cache.get(userId)) !== null && _d !== void 0 ? _d : yield server.members.fetch(userId);
        if (!member) {
            yield interaction.message.edit({
                content: "They seem to have left the server",
                files: [],
                components: []
            });
            return;
        }
        const keyString = (0, randomString_1.randomString)(5);
        wrongFormats.set(keyString, userId);
        yield interaction.message.reply({
            content: `Reply to this message with the code ${keyString} followed by what's wrong with the submitted image and I'll dm it to them\n` +
                `Example reply: "${keyString} You need to include your id card with your birthdate and picture visible"`
        });
    }
    if (interaction.customId.startsWith("age_underage_")) {
        const userId = interaction.customId.slice(13);
        const member = (_e = server.members.cache.get(userId)) !== null && _e !== void 0 ? _e : yield server.members.fetch(userId);
        if (member) {
            try {
                yield member.send("You've been banned for being underage");
            }
            catch (_g) {
                yield interaction.message.reply("Failed to dm them");
            }
        }
        else {
            yield interaction.message.reply("I couldn't find them in the server to dm them");
        }
        yield member.ban({
            reason: "Underage"
        });
        yield interaction.message.edit({
            content: `Rejected by ${interaction.user.displayName}; banned for being underage`,
            files: [],
            components: []
        });
    }
    return;
}));
//age verification instructions
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (message.author.bot)
        return;
    if (message.channel.id != config_1.MODLOG_CHANNEL_ID)
        return;
    const code = message.content.slice(0, 5);
    const restOfMessage = message.content.slice(5);
    const user = wrongFormats.get(code);
    if (!user)
        return;
    const server = (_a = client.guilds.cache.get(config_1.SERVER_ID)) !== null && _a !== void 0 ? _a : yield client.guilds.fetch(config_1.SERVER_ID);
    const member = (_b = server.members.cache.get(user)) !== null && _b !== void 0 ? _b : yield server.members.fetch(user);
    if (!member)
        return;
    try {
        yield member.send("Your age verification image was of the wrong format:\n" +
            restOfMessage +
            `\nIf you want to send a new one you must start the process over in <#${config_1.AGE_VERIFICATION_CHANNEL_ID}>`);
    }
    catch (_c) {
        yield message.reply("Couldn't dm them");
    }
}));
//chud detector activation toggle - move all toggles into the same one to save memory
let chudGenocide = false;
let keepAnEyeOnHer = false;
client.on("messageCreate", (message) => __awaiter(void 0, void 0, void 0, function* () {
    if (message.guild)
        return;
    if (message.author.id != config_1.MY_ID && message.author.id != config_1.LOLAPAZ_ID && message.author.id != config_1.AMY_ID)
        return;
    if (message.content.toLowerCase().includes("chud")) {
        chudGenocide = !chudGenocide;
        try {
            if (chudGenocide) {
                yield message.author.send("Understood, I'll ban any chuds who show up");
            }
            else {
                yield message.author.send("Understood, I'll leave any chuds that show up be for now");
            }
        }
        catch (_a) {
            console.log("Couldn't dm you or her about the chud genocide toggle");
        }
    }
    if (message.content.toLowerCase().includes("member role")) {
        assignMemberRole = !assignMemberRole;
        try {
            if (assignMemberRole) {
                yield message.author.send("Understood, I'll assign the member role to new members");
            }
            else {
                yield message.author.send("Understood, I'll stop assigning the member role to new members");
            }
        }
        catch (_b) {
            console.log(`Couldn't dm ${message.author.displayName} about member role assignment`);
        }
    }
    if (message.content.toLowerCase().includes("toggle surveillance") && message.author.id == config_1.MY_ID) {
        keepAnEyeOnHer = !keepAnEyeOnHer;
        yield message.author.send(keepAnEyeOnHer ? "I'll keep an eye on her" : "I'll leave her be for now");
    }
    ;
    if (message.content.toLowerCase() === "stop") {
        message.reply(`Oki I'll stop. If you ever want me to start again, just dm me "start"`);
        reminder_1.default.stopBothering();
    }
    ;
    if (message.content.toLowerCase() === "start") {
        message.reply("Oki I'll start again");
        reminder_1.default.startAgain(client);
    }
    ;
    return;
}));
//chud detector
client.on("guildMemberAdd", (member) => __awaiter(void 0, void 0, void 0, function* () {
    if (!chudGenocide)
        return;
    if ((0, chuds_1.isChud)(member.id)) {
        yield member.ban({
            reason: "Preemptive ban of chud server member"
        });
    }
}));
