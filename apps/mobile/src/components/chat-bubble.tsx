import { Text, View } from 'react-native';

import { fonts, type, useTheme } from '@/theme';

/** `**bold**` → semibold spans; everything else stays plain text. */
function Inline({ text, color }: { text: string; color: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <Text style={[type.rowTitle, { color }]}>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? (
          <Text key={i} style={{ fontFamily: fonts.semibold }}>
            {p.slice(2, -2)}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

/**
 * The AI answers in light markdown ("- Market: 5.137 ₺", "1. …", "**…**", "### …"). Render it as real lists and
 * bold text instead of showing the raw symbols; consecutive blank lines collapse into one paragraph gap.
 */
function Formatted({ text, color }: { text: string; color: string }) {
  const blocks: React.ReactNode[] = [];
  let gap = false;
  text.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd();
    if (!line.trim()) {
      gap = blocks.length > 0;
      return;
    }
    const top = gap ? 8 : blocks.length ? 2 : 0;
    gap = false;
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
    const heading = /^\s*#{1,6}\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      blocks.push(
        <View key={i} style={{ flexDirection: 'row', gap: 6, marginTop: top, paddingLeft: 2 }}>
          <Text style={[type.rowTitle, { color, minWidth: numbered ? 18 : 10 }]}>{numbered ? `${numbered[1]}.` : '•'}</Text>
          <View style={{ flex: 1 }}>
            <Inline text={(bullet ? bullet[1] : numbered![2]).trim()} color={color} />
          </View>
        </View>,
      );
    } else {
      blocks.push(
        <View key={i} style={{ marginTop: top }}>
          <Inline text={heading ? `**${heading[1].replace(/\*\*/g, '')}**` : line} color={color} />
        </View>,
      );
    }
  });
  return <>{blocks}</>;
}

/** Figma: Sohbet Balonu (24:3991). */
export function ChatBubble({ from, text }: { from: 'user' | 'finage'; text: string }) {
  const { colors } = useTheme();
  const user = from === 'user';
  return (
    <View style={{ flexDirection: 'row', justifyContent: user ? 'flex-end' : 'flex-start' }}>
      <View
        style={{
          maxWidth: user ? 280 : 300,
          paddingVertical: 10,
          paddingHorizontal: 14,
          borderRadius: 16,
          borderBottomRightRadius: user ? 4 : 16,
          borderBottomLeftRadius: user ? 16 : 4,
          backgroundColor: user ? colors.textPrimary : colors.surface,
          borderWidth: user ? 0 : 1,
          borderColor: colors.borderSubtle,
        }}>
        {user ? (
          <Text style={[type.rowTitle, { color: colors.textInverse }]}>{text}</Text>
        ) : (
          <Formatted text={text} color={colors.textPrimary} />
        )}
      </View>
    </View>
  );
}
