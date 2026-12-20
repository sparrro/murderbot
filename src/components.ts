import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js"


export const createAgeVerificationButton = () => {
    const button = new ButtonBuilder()
    .setCustomId("start_age_verification_button")
    .setLabel("Get verified")
    .setStyle(ButtonStyle.Primary);

    const buttonRow = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(button);

    return [buttonRow];
}

export const createVerificationModButtons = (id: string) => {

    const approveButton = new ButtonBuilder()
    .setCustomId(`age_approve_${id}`)
    .setLabel("Approve")
    .setStyle(ButtonStyle.Success);

    const wrongFormatButton = new ButtonBuilder()
    .setCustomId(`age_wrong_format_${id}`)
    .setLabel("Wrong format")
    .setStyle(ButtonStyle.Secondary);

    const underageButton = new ButtonBuilder()
    .setCustomId(`age_underage_${id}`)
    .setLabel("They're underage")
    .setStyle(ButtonStyle.Danger);

    const buttonRow = new ActionRowBuilder<ButtonBuilder>()
    .addComponents(approveButton, wrongFormatButton, underageButton);

    return [buttonRow];

}