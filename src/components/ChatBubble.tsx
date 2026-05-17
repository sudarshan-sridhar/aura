import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, type } from '../theme/tokens';

interface Props {
  role: 'user' | 'assistant';
  text: string;
  modelTag?: string;
}

export const ChatBubble: React.FC<Props> = ({ role, text, modelTag }) => {
  const isUser = role === 'user';
  return (
    <View style={[styles.row, isUser ? styles.rowRight : styles.rowLeft]}>
      <View style={[
        styles.bubble,
        isUser ? styles.bubbleUser : styles.bubbleBot,
      ]}>
        <Text style={[
          type.body,
          { color: isUser ? colors.bg : colors.text },
        ]}>
          {text}
        </Text>
        {modelTag && !isUser ? (
          <Text style={styles.modelTag}>{modelTag.toUpperCase()}</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: spacing.xs },
  rowLeft: { justifyContent: 'flex-start' },
  rowRight: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
  },
  bubbleUser: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: 4,
  },
  bubbleBot: {
    backgroundColor: colors.panel,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modelTag: {
    ...type.caption,
    marginTop: 4,
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 0.6,
  },
});
