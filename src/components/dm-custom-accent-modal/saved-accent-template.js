const savedAccentTemplate = (name, { primaryColor, primaryColorDark }, enabled) => {
    return {
        name: name,
        colors: {
            primary: primaryColor,
            primaryDark: primaryColorDark
        },
        enabled: enabled
    }
}

const emptyAccentTemplate = () => {
    return {
        name: "",
        colors: {
            primary: "",
            primaryDark: ""
        },
        enabled: false
    }
}

const CUSTOM_ACCENTS_KEY = "tw:accent:customAccents";
const SELECTED_CUSTOM_ACCENT_KEY = "tw:accent:custom";

export {
    CUSTOM_ACCENTS_KEY,
    SELECTED_CUSTOM_ACCENT_KEY,
    savedAccentTemplate as default,
    emptyAccentTemplate
};