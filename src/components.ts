import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"


export const createAgeVerificationButton = () => {
    const button = new ButtonBuilder()
    .setCustomId("age_verification_button")
    .setLabel("Get verified")
    .setStyle(ButtonStyle.Primary);

    const buttonRow = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(button);

    return [buttonRow];
}