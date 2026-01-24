export const colors = {
    primary: '#059669', // Emerald 600
    primaryDark: '#047857', // Emerald 700
    primaryLight: '#D1FAE5', // Emerald 100
    secondary: '#0F766E', // Teal 700
    background: '#FAFAFA', // Neutral 50
    surface: '#FFFFFF',
    text: '#1F2937', // Gray 800
    textSecondary: '#6B7280', // Gray 500
    border: '#E5E7EB', // Gray 200
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',

    // Gradients or accents
    accent: '#8B5CF6', // Violet
};

export const spacing = {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
};

export const typography = {
    h1: {
        fontSize: 32,
        fontWeight: '700',
        color: colors.text,
    },
    h2: {
        fontSize: 24,
        fontWeight: '600',
        color: colors.text,
    },
    h3: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
    },
    body: {
        fontSize: 16,
        color: colors.text,
    },
    caption: {
        fontSize: 14,
        color: colors.textSecondary,
    },
};

export const shadows = {
    small: {
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    medium: {
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
};
