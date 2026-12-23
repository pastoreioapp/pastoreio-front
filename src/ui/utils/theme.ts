import { createTheme } from "@mui/material/styles";
import { ptBR } from '@mui/x-date-pickers/locales';
import { plus } from "@/ui/utils/fonts";

/*
 * Fonte única das cores do sistema.
 * Componentes nunca devem declarar cores fixas: use `theme.palette.*`
 * e, para transparências, `alpha(theme.palette.primary.main, 0.1)`.
 */
const brand = {
    main: "#5B73A8",
    light: "#7B95CC",
    dark: "#4A6499",
};

const textColors = {
    primary: "#1B212D",
    secondary: "#5A6A85",
    strong: "#1B212D",
    heading: "#111827",
    title: "#2F323A",
    titleSoft: "#3F4350",
    titleNeutral: "#3F3F3F",
    dark: "#1F2937",
    emphasis: "#191C1E",
    body: "#4B5563",
    menu: "#484759",
    nav: "#475069",
    navMuted: "#5B6478",
    soft: "#5C5F68",
    muted: "#6B7280",
    label: "#667085",
    caption: "#757575",
    captionLight: "#777777",
    subtle: "#98A2B3",
    hint: "#9CA3AF",
    placeholder: "#929EAE",
};

const surface = {
    input: "#F8F8F8",
    subtle: "#FAFBFC",
    muted: "#F5F5F5",
    soft: "#F8F9FB",
    hover: "#F4F6F8",
    page: "#F4F7FF",
    chip: "#F3F4F6",
    tag: "#F2F4F7",
    track: "#ECEEF2",
    panel: "#F1F4F9",
    iconBox: "#EEF1F4",
    avatar: "#EEF1F5",
    progressTrack: "#EEF2F7",
    lavender: "#F3F3FA",
    brandSoft: "#EEF2FF",
    brandSoftStart: "#EEF2FB",
    brandSoftEnd: "#F8FAFE",
    brandSoftBlue: "#DCE9F9",
    sage: "#DCE8E6",
    handle: "#D5DBE7",
    scrollbar: "#C9C9C9",
};

const border = {
    main: "#ECECEC",
    input: "#F5F5F5",
    hover: "#E0E0E0",
    dashed: "#DEE3EA",
    header: "#E9EDF5",
    light: "#EEF0F4",
    neutral: "#E5E7EB",
    timeline: "#DDE3EA",
    brandSoft: "#E3E9F6",
    strong: "#C5C5C5",
    connector: "#D3D3D3",
    flow: "#E6ECF5",
    avatar: "#DBDBDB",
    slate: "#AEB7C4",
    disabled: "#D1D5DB",
    inactive: "#EAEEF2",
    faint: "#C4C6D121",
    card: "#B0B1BC",
    field: "#E9E9E9",
};

const status = {
    danger: "#D32F2F",
    dangerDark: "#C62828",
    dangerDarker: "#B71C1C",
    dangerText: "#B91C1C",
    dangerSoft: "#E57373",
    dangerMuted: "#A83836",
    red: "#FF0000",
    successDark: "#2E7D32",
    successMuted: "#4A845D",
    successDeep: "#3D7A4D",
    successAlt: "#6BAF7B",
    successHover: "#6AA66A",
    successSoft: "#86C18B",
    successBg: "#F1F8F1",
    warningMuted: "#D4831F",
    amber: "#D97706",
    present: "#16A34A",
    justified: "#F59E0B",
    absent: "#EF4444",
    completed: "#22C55E",
    completedBg: "#DCFCE7",
    completedText: "#166534",
    pendingBg: "#FEF3C7",
    pendingText: "#92400E",
    online: "#44B700",
};

const visitor = {
    main: "#FFB74D",
    chip: "#FFE0B2",
    bg: "#FFF4E5",
    text: "#7A4B00",
};

const accent = {
    course: "#E89B38",
    blue: "#475D8C",
    blueDeep: "#425B93",
    navy: "#24365F",
};

const saude = {
    boaTexto: "#F4F4F4",
    mediaInicio: "#F9A825",
    mediaFim: "#C17900",
    mediaTexto: "#FFF5E0",
    ruimTexto: "#FBE7E6",
};

const shadow = "#101828";

type CustomColors = {
    surface: typeof surface;
    border: typeof border;
    status: typeof status;
    visitor: typeof visitor;
    accent: typeof accent;
    saude: typeof saude;
    shadow: string;
};

type CustomTextColors = Omit<typeof textColors, "primary" | "secondary">;

declare module "@mui/material/styles" {
    interface Palette extends CustomColors {}
    interface PaletteOptions extends CustomColors {}
    interface TypeText extends CustomTextColors {}
}

export const theme = createTheme(
    {
        direction: "ltr",
        palette: {
            primary: brand,
            secondary: {
                main: "#49BEFF",
                light: "#E8F7FF",
                dark: "#23afdb",
            },
            success: {
                main: "#7FB77E",
                light: "#E6FFFA",
                dark: "#02b3a9",
                contrastText: "#ffffff",
            },
            info: {
                main: "#539BFF",
                light: "#EBF3FE",
                dark: "#1682d4",
                contrastText: "#ffffff",
            },
            error: {
                main: status.danger,
                light: "#FDEDE8",
                dark: status.dangerDark,
                contrastText: "#ffffff",
            },
            warning: {
                main: "#FFAE1F",
                light: "#FEF5E5",
                dark: "#ae8e59",
                contrastText: "#ffffff",
            },
            grey: {
                50: "#E9E9E9",
                100: "#F2F6FA",
                200: "#EAEFF4",
                300: "#DFE5EF",
                400: "#7C8FAC",
                500: "#5A6A85",
                600: "#2A3547",
            },
            text: textColors,
            surface,
            border,
            status,
            visitor,
            accent,
            saude,
            shadow,
            action: {
                disabledBackground: "rgba(73,82,88,0.12)",
                hoverOpacity: 0.02,
                hover: "#f6f9fc",
            },
            divider: "#e5eaef",
        },
        typography: {
            fontFamily: plus.style.fontFamily,
            h1: {
                fontWeight: 600,
                fontSize: "2.25rem",
                lineHeight: "2.75rem",
                fontFamily: plus.style.fontFamily,
            },
            h2: {
                fontWeight: 600,
                fontSize: "1.875rem",
                lineHeight: "2.25rem",
                fontFamily: plus.style.fontFamily,
            },
            h3: {
                fontWeight: 600,
                fontSize: "1.5rem",
                lineHeight: "1.75rem",
                fontFamily: plus.style.fontFamily,
            },
            h4: {
                fontWeight: 600,
                fontSize: "1.3125rem",
                lineHeight: "1.6rem",
            },
            h5: {
                fontWeight: 600,
                fontSize: "1.125rem",
                lineHeight: "1.6rem",
            },
            h6: {
                fontWeight: 600,
                fontSize: "1rem",
                lineHeight: "1.2rem",
            },
            button: {
                textTransform: "capitalize",
                fontWeight: 400,
            },
            body1: {
                fontSize: "0.875rem",
                fontWeight: 400,
                lineHeight: "1.334rem",
            },
            body2: {
                fontSize: "0.75rem",
                letterSpacing: "0rem",
                fontWeight: 400,
                lineHeight: "1rem",
            },
            subtitle1: {
                fontSize: "0.875rem",
                fontWeight: 400,
            },
            subtitle2: {
                fontSize: "0.875rem",
                fontWeight: 400,
            },
        },
        components: {
            MuiCssBaseline: {
                styleOverrides: {
                    ".MuiPaper-elevation9, .MuiPopover-root .MuiPaper-elevation": {
                        boxShadow:
                            "rgb(145 158 171 / 30%) 0px 0px 2px 0px, rgb(145 158 171 / 12%) 0px 12px 24px -4px !important",
                    },
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: {
                        borderRadius: "7px",
                    },
                },
            },
            MuiOutlinedInput: {
                styleOverrides: {
                    root: {
                        borderRadius: "5px",
                        "& fieldset": {
                            borderColor: border.field,
                        },
                        "&:hover fieldset": {
                            borderColor: border.field,
                        },
                        "&.Mui-focused fieldset": {
                            borderWidth: "1px",
                        },
                    },
                },
            },
        },
    },
    ptBR
);
