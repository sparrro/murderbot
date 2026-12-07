import { createHash } from "crypto";
import { Message } from "discord.js";

const getUrlHash = async (url: string) => {
    const response = await fetch(url);
    const buffer = Buffer.from(await response.arrayBuffer());
    return createHash("sha256").update(buffer).digest("hex");
}

export const checkMessageContent = async (message: Message) => {
    const urls = [
        ...message.attachments.map(attach => attach.url),
        ...message.embeds.flatMap(embed => [
            embed.image?.url,
            embed.thumbnail?.url
        ]).filter((url): url is string => !!url)
    ]
    const hashes = await Promise.all(urls.map(getUrlHash));
    return [
        message.content,
        ...hashes
    ].join(" ");
}