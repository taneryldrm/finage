'use no memo';
// The widget library calls these components as plain functions outside React's renderer, so the React Compiler's
// memo cache (useMemoCache) is unavailable here — opt this file out of the compiler.

import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

/** Widget colors mirror theme/colors.ts (widgets cannot use the React theme context). */
type Palette = Record<'bg' | 'card' | 'border' | 'text' | 'sub' | 'brand' | 'income' | 'pill', `#${string}`>;

const THEMES: Record<'light' | 'dark', Palette> = {
  light: { bg: '#FFFFFF', card: '#F9F9FF', border: '#E2E8F8', text: '#111217', sub: '#5E5E64', brand: '#EF233C', income: '#059669', pill: '#F1F3FA' },
  dark: { bg: '#18191E', card: '#0E0F12', border: '#25272E', text: '#F2F3F5', sub: '#9A9CA6', brand: '#EF233C', income: '#34D399', pill: '#25272E' },
};

const FONT = { regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold', bold: 'Inter_700Bold' } as const;

export const WIDGET_NAME = 'QuickAdd';

export type WidgetTx = { title: string; meta: string; amount: string; income: boolean };
export type WidgetSummary = { spent: string | null; hidden: boolean; recent: WidgetTx[] };

// ---- icons (same artwork as the app: Phosphor Regular + the Finage mark) ----------------------------------
const mark = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 30 433 490"><path fill="${c}" d="M25 330 C55 300 82 285 82 255 V118 C82 65 115 30 168 30 H458 C430 75 410 118 372 122 H200 V170 Z"/><path fill="${c}" d="M82 302 L187 212 L276 290 L455 118 L450 178 L276 352 L187 272 L82 385 Z"/><path fill="${c}" d="M82 437 L190 333 V455 C190 495 150 515 82 520 Z"/></svg>`;
const mic = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="${c}" d="M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V232a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z"/></svg>`;
const minus = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="${c}" d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"/></svg>`;
const plus = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="${c}" d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"/></svg>`;

const refresh = (c: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="${c}" d="M240,56v48a8,8,0,0,1-8,8H184a8,8,0,0,1,0-16H211.4L184.81,71.64l-.25-.24a80,80,0,1,0-1.67,114.78,8,8,0,0,1,11,11.63A95.44,95.44,0,0,1,128,224h-1.32A96,96,0,1,1,195.75,60L224,85.8V56a8,8,0,1,1,16,0Z"/></svg>`;

/** Custom click action handled in task-handler.tsx: re-reads the data and redraws the widget. */
export const REFRESH_ACTION = 'REFRESH';

const URI = { voice: 'finage://ask?voice=1', expense: 'finage://add?kind=expense', income: 'finage://add?kind=income' };

function Pill({ label, icon, uri, t }: { label: string; icon: string; uri: string; t: Palette }) {
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri }}
      style={{ flex: 1, height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexGap: 6, backgroundColor: t.pill }}>
      <SvgWidget svg={icon} style={{ width: 16, height: 16 }} />
      <TextWidget text={label} style={{ fontSize: 14, fontFamily: FONT.semibold, color: t.text }} />
    </FlexWidget>
  );
}

function Row({ tx, t, last }: { tx: WidgetTx; t: Palette; last: boolean }) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 7,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: t.border,
      }}>
      <FlexWidget style={{ flex: 1, flexDirection: 'column' }}>
        <TextWidget text={tx.title} maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: FONT.medium, color: t.text }} />
        <TextWidget text={tx.meta} maxLines={1} truncate="END" style={{ fontSize: 11, fontFamily: FONT.regular, color: t.sub }} />
      </FlexWidget>
      <TextWidget text={tx.amount} style={{ fontSize: 13, fontFamily: FONT.semibold, color: tx.income ? t.income : t.text }} />
    </FlexWidget>
  );
}

/**
 * Ana ekran widget'ı — Finage hızlı ekle. Android widgets cannot host a text field, so the buttons deep-link into
 * the app: Gider (left) / Gelir (right) open the quick-entry sheet, the microphone (center) opens Finage'a Sor
 * listening at once. The card lists the latest entries; `rows` follows the widget's height.
 */
export function QuickAddWidget({ summary, scheme, rows, at }: { summary: WidgetSummary; scheme: 'light' | 'dark'; rows: number; at: string }) {
  const t = THEMES[scheme];
  const recent = summary.hidden ? [] : summary.recent.slice(0, rows);
  return (
    <FlexWidget
      style={{ height: 'match_parent', width: 'match_parent', flexDirection: 'column', padding: 16, flexGap: 12, borderRadius: 28, backgroundColor: t.bg }}>
      {/* header */}
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', flexGap: 10 }}>
        <FlexWidget clickAction="OPEN_APP" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <FlexWidget style={{ flexDirection: 'column' }}>
            <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', flexGap: 8 }}>
              <SvgWidget svg={mark(t.brand)} style={{ width: 16, height: 18 }} />
              <TextWidget text="Finage" style={{ fontSize: 15, fontFamily: FONT.semibold, color: t.text }} />
            </FlexWidget>
            <TextWidget text={`Güncellendi ${at}`} style={{ fontSize: 10, fontFamily: FONT.regular, color: t.sub, marginTop: 2 }} />
          </FlexWidget>
          <FlexWidget style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
            <TextWidget text="Bugün harcanan" style={{ fontSize: 11, fontFamily: FONT.regular, color: t.sub }} />
            <TextWidget text={summary.hidden ? '••••' : (summary.spent ?? '0 ₺')} style={{ fontSize: 17, fontFamily: FONT.bold, color: t.text }} />
          </FlexWidget>
        </FlexWidget>
        {/* Yenile: redraws from the local database (e.g. after an entry made while the widget was idle). */}
        <FlexWidget
          clickAction={REFRESH_ACTION}
          style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: t.pill }}>
          <SvgWidget svg={refresh(t.text)} style={{ width: 18, height: 18 }} />
        </FlexWidget>
      </FlexWidget>

      {/* latest entries */}
      {rows > 0 ? (
        <FlexWidget
          clickAction="OPEN_APP"
          style={{ width: 'match_parent', flex: 1, flexDirection: 'column', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18, backgroundColor: t.card }}>
          <TextWidget text="SON İŞLEMLER" style={{ fontSize: 10, fontFamily: FONT.semibold, color: t.sub, letterSpacing: 0.6, marginTop: 4, marginBottom: 2 }} />
          {recent.length ? (
            recent.map((tx, i) => <Row key={i} tx={tx} t={t} last={i === recent.length - 1} />)
          ) : (
            <TextWidget
              text={summary.hidden ? 'Uygulama kilidi açık — işlemler gizli' : 'Henüz kayıt yok. Mikrofona bas ve söyle.'}
              style={{ fontSize: 12, fontFamily: FONT.regular, color: t.sub, marginTop: 6 }}
            />
          )}
        </FlexWidget>
      ) : null}

      {/* actions: Gider · mic · Gelir */}
      <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', flexGap: 10 }}>
        <Pill t={t} label="Gider" icon={minus(t.text)} uri={URI.expense} />
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: URI.voice }}
          style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: t.brand }}>
          <SvgWidget svg={mic('#FFFFFF')} style={{ width: 24, height: 24 }} />
        </FlexWidget>
        <Pill t={t} label="Gelir" icon={plus(t.income)} uri={URI.income} />
      </FlexWidget>
    </FlexWidget>
  );
}

/** Rows of latest entries that fit the widget height (dp). */
export const rowsFor = (height: number) => (height >= 300 ? 4 : height >= 250 ? 3 : height >= 205 ? 2 : height >= 170 ? 1 : 0);

export const renderQuickAdd = (summary: WidgetSummary, height: number) => {
  const rows = rowsFor(height);
  const at = new Date().toTimeString().slice(0, 5);
  return {
    light: <QuickAddWidget summary={summary} scheme="light" rows={rows} at={at} />,
    dark: <QuickAddWidget summary={summary} scheme="dark" rows={rows} at={at} />,
  };
};
