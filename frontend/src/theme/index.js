// ─── HospioOne Brand Theme ───────────────────────────────────────────────────
// Brand: Deep navy-blue (#1A2B8C / #0D1B6E) + Teal-cyan (#00C4B4 / #00A896)
// Matches the HospioOne logo gradient

export const Colors = {
  // Primary brand
  primary:      '#1A3DBF',      // rich blue (logo)
  primaryDark:  '#0D1B6E',      // deep navy
  primaryLight: '#2E56D8',

  // Secondary brand
  cyan:         '#00C4B4',      // teal-cyan (logo)
  cyanDark:     '#00A896',
  cyanLight:    '#33D4C6',

  // Semantic
  success:      '#2ECC71',
  warning:      '#F39C12',
  danger:       '#E74C3C',
  purple:       '#7B2FBE',
  teal:         '#00897B',

  // Backgrounds
  background:   '#F2F5FF',
  cardBg:       '#FFFFFF',
  white:        '#FFFFFF',

  // Text
  textPrimary:  '#0D1B6E',
  textSecondary:'#546E7A',

  // UI
  border:       '#DDE3F5',
  sidebarBg:    '#0D1B6E',
  sidebarText:  '#9BABD8',
  sidebarActive:'#FFFFFF',

  // Bottom Tab
  tabBg:        '#FFFFFF',
  tabActive:    '#1A3DBF',
  tabInactive:  '#A0AACC',
  tabBadge:     '#E74C3C',
};

export const Typography = {
  heading:    { fontSize: 22, fontWeight: '700', color: Colors.textPrimary },
  subheading: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
  body:       { fontSize: 14, color: Colors.textSecondary },
  small:      { fontSize: 12, color: Colors.textSecondary },
  label:      { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
};

export const Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const Shadows = {
  card: {
    shadowColor: '#1A3DBF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  tab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 12,
  },
};

const Theme = {
  Colors,
  Typography,
  Spacing,
  Shadows,
};

export default Theme;
