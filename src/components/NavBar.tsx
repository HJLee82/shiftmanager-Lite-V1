import { router, usePathname, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '@/lib/session';
import { hasUnsavedChanges } from '@/lib/unsaved';
import { ThemeToggle, useIsPhone } from '@/ui';
import { useDialog } from '@/ui/dialog';
import { MAX_WIDTH } from '@/ui/theme';
import { makeStyles, useTheme } from '@/ui/theme-context';

const LINKS: { href: Href; label: string; match: string; adminOnly?: boolean }[] = [
  { href: '/dashboard', label: 'Dashboard', match: '/dashboard' },
  { href: '/employees', label: 'Employees', match: '/employees', adminOnly: true },
  { href: '/schedule/weekly', label: 'Schedule', match: '/schedule' },
  { href: '/settings', label: 'Settings', match: '/settings', adminOnly: true },
];

/** Top bar on all screens (brand only on phones); on phones `position="bottom"` also renders the tab bar. */
export function NavBar({ position }: { position: 'top' | 'bottom' }) {
  const { session, signOut } = useSession();
  const { confirm } = useDialog();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const phone = useIsPhone();
  const { colors } = useTheme();
  const s = useStyles();
  if (session.status !== 'admin' && session.status !== 'viewer') return null;
  if (position === 'bottom' && !phone) return null;

  const isAdmin = session.status === 'admin';
  const links = LINKS.filter((l) => isAdmin || !l.adminOnly);
  const go = async (href: Href) => {
    if (hasUnsavedChanges() && !(await confirm('Leave without saving?', 'Your schedule changes will be lost.', 'Leave', 'red'))) return;
    router.navigate(href);
  };

  const brand = (
    <View style={s.brand}>
      <Pressable onPress={() => go('/dashboard')}>
        <Text style={s.logo}>ShiftManager Lite</Text>
      </Pressable>
      <Text style={s.store} numberOfLines={1}>{session.store.name}</Text>
    </View>
  );

  if (phone && position === 'top') {
    return (
      <View style={[s.top, { paddingTop: insets.top }]}>
        <View style={[s.topInner, { paddingVertical: 12, gap: 12 }]}>
          {brand}
          <ThemeToggle />
        </View>
      </View>
    );
  }

  if (phone) {
    return (
      <View style={[s.tabs, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {links.map((l) => {
          const active = path.startsWith(l.match);
          return (
            <Pressable key={l.label} onPress={() => go(l.href)} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: active }}>
              <Text style={[s.tabText, active && { color: colors.blue, fontWeight: '600' }]}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <View style={[s.top, { paddingTop: insets.top }]}>
      <View style={s.topInner}>
        {brand}
        <View style={s.links}>
          {links.map((l) => (
            <Pressable key={l.label} onPress={() => go(l.href)}>
              <Text style={[s.link, path.startsWith(l.match) && { color: colors.text, fontWeight: '600' }]}>{l.label}</Text>
            </Pressable>
          ))}
          <ThemeToggle />
          {isAdmin && (
            <Pressable onPress={signOut}>
              <Text style={s.link}>Log out</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  top: { borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  topInner: { width: '100%', maxWidth: MAX_WIDTH + 32, alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexShrink: 1 },
  logo: { fontSize: 19, fontWeight: '700', color: colors.text },
  links: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  link: { fontSize: 15, color: colors.secondary },
  store: { fontSize: 13, color: colors.faint, flexShrink: 1 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6 },
  tabText: { fontSize: 13, color: colors.muted },
}));
