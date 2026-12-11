// Shared building blocks, styled after the reference screenshots.
import { Picker } from '@react-native-picker/picker';
import { Image } from 'expo-image';
import {
  ActivityIndicator, Pressable, ScrollView, Switch, Text, TextInput, useWindowDimensions, View,
  type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { MAX_WIDTH, PHONE_WIDTH, type Colors } from './theme';
import { makeStyles, useTheme, type Scheme } from './theme-context';

// ─── Layout ──────────────────────────────────────────────────────────────

/** True below PHONE_WIDTH, where screens switch to their phone layout. */
export const useIsPhone = () => useWindowDimensions().width < PHONE_WIDTH;

/** Scrollable page with a centred, max-width column. */
export function Screen({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={s.screen}>
      <View style={s.column}>{children}</View>
    </ScrollView>
  );
}

export function Row({ children, style, gap = 8 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap }, style]}>{children}</View>;
}

export function Card({ title, children, style }: { title?: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const phone = useIsPhone();
  const s = useStyles();
  return (
    <View style={[s.card, phone && { padding: 14 }, style]}>
      {title && <H2 style={{ marginBottom: 14 }}>{title}</H2>}
      {children}
    </View>
  );
}

export function Loading() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 40, alignItems: 'center' }}>
      <ActivityIndicator color={colors.blue} />
    </View>
  );
}

// ─── Text ────────────────────────────────────────────────────────────────

type TextProps = { children: React.ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number };
const textStyle = (key: 'h1' | 'h2' | 'body' | 'muted' | 'label') =>
  function StyledText({ children, style, numberOfLines }: TextProps) {
    const s = useStyles();
    return <Text style={[s[key], style]} numberOfLines={numberOfLines}>{children}</Text>;
  };
export const H1 = textStyle('h1');
export const H2 = textStyle('h2');
export const Body = textStyle('body');
export const Muted = textStyle('muted');
export const Label = textStyle('label');

// ─── Controls ────────────────────────────────────────────────────────────

const buttonColors = (c: Colors) => ({
  blue: [c.blue, c.onAccent],
  green: [c.green, c.onAccent],
  red: [c.red, c.onAccent],
  purple: [c.purple, c.onAccent],
  orange: [c.orange, c.onAccent],
  grey: [c.subtle, c.text],
  outline: [c.surface, c.blue],
});
type ButtonColor = keyof ReturnType<typeof buttonColors>;

export function Button({
  title, onPress, color = 'blue', disabled, small, style,
}: {
  title: string;
  onPress: () => void;
  color?: ButtonColor;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const [bg, fg] = buttonColors(colors)[color];
  const phone = useIsPhone();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.button,
        small && s.buttonSmall,
        small && phone && { paddingVertical: 8 }, // bigger tap target on phones
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        color === 'outline' && { borderWidth: 1, borderColor: colors.blue },
        style,
      ]}
    >
      <Text style={[s.buttonText, small && { fontSize: 13 }, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

/** Text-only pressable, e.g. "← Back", "+ Add", ✏️, 🗑. */
export function Link({ title, onPress, color, style, label }: { title: string; onPress: () => void; color?: string; style?: StyleProp<TextStyle>; label?: string }) {
  const { colors } = useTheme();
  color ??= colors.muted;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={10}>
      <Text style={[{ color, fontSize: 14 }, style]}>{title}</Text>
    </Pressable>
  );
}

export function TextField({
  label, value, onChangeText, placeholder, required, secure, onSubmit, style,
}: {
  label?: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  secure?: boolean;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={[{ gap: 6 }, style]}>
      {label && (
        <Text style={s.fieldLabel}>
          {label}
          {required && <Text style={{ color: colors.red }}> *</Text>}
        </Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.faint}
        secureTextEntry={secure}
        onSubmitEditing={onSubmit}
        accessibilityLabel={label}
        style={s.input}
      />
    </View>
  );
}

export type Option = { label: string; value: string };

/** Dropdown (a native <select> on web). Empty value shows the placeholder. */
export function Select({
  value, onChange, options, placeholder, disabled, style,
}: {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  return (
    <View style={[s.select, disabled && { opacity: 0.5 }, style]}>
      <Picker
        selectedValue={value}
        onValueChange={(v) => onChange(String(v))}
        enabled={!disabled}
        style={s.picker}
      >
        {placeholder !== undefined && <Picker.Item label={placeholder} value="" />}
        {options.map((o) => (
          <Picker.Item key={o.value} label={o.label} value={o.value} />
        ))}
      </Picker>
    </View>
  );
}

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: disabled ? 0.4 : 1 }}
    >
      <View style={[s.checkbox, checked && { backgroundColor: colors.blue, borderColor: colors.blue }]}>
        {checked && <Text style={{ color: colors.onAccent, fontSize: 11, fontWeight: '700' }}>✓</Text>}
      </View>
      {label && <Body>{label}</Body>}
    </Pressable>
  );
}

export function Toggle({ value, onChange, label, disabled }: { value: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: disabled ? 0.4 : 1 }}>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: colors.green, false: colors.inputBorder }}
        thumbColor="#fff"
        accessibilityLabel={label}
      />
      <Body>{label}</Body>
    </View>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "HH:MM" picker as [hour] [:mm] [AM/PM]. */
export function TimeSelect({ value, onChange, minutes = [0, 15, 30, 45], disabled }: { value: string; onChange: (v: string) => void; minutes?: number[]; disabled?: boolean }) {
  const [h24, m] = (value || '09:00').split(':').map(Number);
  const pm = h24 >= 12;
  const h12 = h24 % 12 || 12;
  const set = (hour12: number, minute: number, isPm: boolean) => onChange(`${pad((hour12 % 12) + (isPm ? 12 : 0))}:${pad(minute)}`);
  const minuteOptions = minutes.includes(m) ? minutes : [...minutes, m].sort((a, b) => a - b);
  return (
    <Row gap={4} style={{ flexWrap: 'nowrap' }}>
      <Select style={{ width: 64 }} disabled={disabled} value={String(h12)} onChange={(v) => set(Number(v), m, pm)}
        options={Array.from({ length: 12 }, (_, i) => ({ label: String(i + 1), value: String(i + 1) }))} />
      {minutes.length > 1 && (
        <Select style={{ width: 68 }} disabled={disabled} value={String(m)} onChange={(v) => set(h12, Number(v), pm)}
          options={minuteOptions.map((x) => ({ label: `:${pad(x)}`, value: String(x) }))} />
      )}
      <Select style={{ width: 72 }} disabled={disabled} value={pm ? 'PM' : 'AM'} onChange={(v) => set(h12, m, v === 'PM')}
        options={[{ label: 'AM', value: 'AM' }, { label: 'PM', value: 'PM' }]} />
    </Row>
  );
}

const THEME_OPTIONS: { value: Scheme; label: string; icon: string }[] = [
  { value: 'light', label: 'Light theme', icon: '☀︎' },
  { value: 'dark', label: 'Dark theme', icon: '☾' },
];

/** Segmented Light / Dark switch. */
export function ThemeToggle() {
  const { colors, scheme, setScheme } = useTheme();
  const s = useStyles();
  return (
    <View style={s.segment} accessibilityRole="radiogroup" accessibilityLabel="Theme">
      {THEME_OPTIONS.map((o) => {
        const active = scheme === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => setScheme(o.value)}
            accessibilityRole="radio"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: active }}
            hitSlop={4}
            style={[s.segmentItem, active && { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ fontSize: 12, color: active ? colors.text : colors.muted, fontWeight: active ? '600' : '400' }}>{o.icon}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Badges ──────────────────────────────────────────────────────────────

/** Photo, or a light-blue circle with the name's first letter. */
export function Avatar({ name, url, size = 44 }: { name: string; url?: string | null; size?: number }) {
  const { colors } = useTheme();
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (url) return <Image source={{ uri: url }} style={box} contentFit="cover" accessibilityLabel={name} />;
  return (
    <View style={[box, { backgroundColor: colors.avatarBg, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: colors.blue, fontWeight: '700', fontSize: size * 0.36 }}>{name[0]?.toUpperCase()}</Text>
    </View>
  );
}

/** First letter of the role in a circle. */
export function RoleBadge({ name, color }: { name?: string; color?: string }) {
  const { colors } = useTheme();
  const s = useStyles();
  if (!name) return null;
  color ??= colors.blue;
  return (
    <View accessibilityLabel={name} style={[s.roleBadge, { borderColor: color }]}>
      <Text style={{ color, fontSize: 10, fontWeight: '700' }}>{name[0].toUpperCase()}</Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 48, alignItems: 'center' },
  column: { width: '100%', maxWidth: MAX_WIDTH, gap: 20 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 20 },
  h1: { fontSize: 24, fontWeight: '700', color: colors.text },
  h2: { fontSize: 17, fontWeight: '700', color: colors.text },
  body: { fontSize: 14, color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  label: { fontSize: 12, color: colors.faint },
  fieldLabel: { fontSize: 13, color: colors.text, fontWeight: '500' },
  button: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  buttonSmall: { paddingHorizontal: 10, paddingVertical: 5 },
  buttonText: { fontSize: 14, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14, color: colors.text, backgroundColor: colors.surface },
  select: { borderWidth: 1, borderColor: colors.inputBorder, borderRadius: 7, backgroundColor: colors.surface, justifyContent: 'center', minHeight: 36 },
  picker: { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 8, height: 36, fontSize: 14, color: colors.text },
  checkbox: { width: 16, height: 16, borderRadius: 3, borderWidth: 1.5, borderColor: colors.faint, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', backgroundColor: colors.subtle, borderRadius: 8, padding: 2, gap: 2 },
  segmentItem: { minWidth: 32, height: 26, paddingHorizontal: 8, borderRadius: 6, borderWidth: 1, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  roleBadge: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
}));
