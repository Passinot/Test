import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { HealthRecord } from '@/data/generators/healthRecords';
import { Card } from '@/shared/components/Card';
import { Badge, BadgeVariant } from '@/shared/components/Badge';
import { useTheme } from '@/core/theme/ThemeContext';
import { formatDate } from '@/shared/utils/helpers';

type Props = {
  record: HealthRecord;
  onAttachmentPress?: (record: HealthRecord) => void;
  onTagPress?: (tag: string) => void;
};

const TYPE_CONFIG: Record<
  HealthRecord['type'],
  { label: string; icon: string; variant: BadgeVariant }
> = {
  lab_report: { label: 'Lab Report', icon: '🧪', variant: 'primary' },
  prescription: { label: 'Prescription', icon: '💊', variant: 'secondary' },
  consultation: { label: 'Consultation', icon: '🩺', variant: 'success' },
  vaccination: { label: 'Vaccination', icon: '💉', variant: 'warning' },
  allergy: { label: 'Allergy', icon: '⚠️', variant: 'error' },
};

export const RecordListItem = memo(function RecordListItem({
  record,
  onAttachmentPress,
  onTagPress,
}: Props) {
  const { theme } = useTheme();
  const config = TYPE_CONFIG[record.type] ?? {
    label: record.type,
    icon: '📋',
    variant: 'neutral',
  };

  const handleAttachment = useCallback(() => {
    onAttachmentPress?.(record);
  }, [onAttachmentPress, record]);

  return (
    <Card>
      <View style={styles.headerRow}>
        <Badge
          label={`${config.icon} ${config.label}`}
          variant={config.variant}
          size="sm"
        />
        <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
          {formatDate(record.date)}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.colors.text }]}>{record.title}</Text>

      {record.provider ? (
        <Text style={[styles.provider, { color: theme.colors.textSecondary }]}>
          🏥 {record.provider}
        </Text>
      ) : null}

      <Text style={[styles.description, { color: theme.colors.textSecondary }]} numberOfLines={2}>
        {record.description}
      </Text>

      {/* Tags Row */}
      <View style={styles.tags}>
        {record.tags.map(tag => (
          <Pressable
            key={tag}
            onPress={() => onTagPress?.(tag)}
            accessibilityRole="button"
            accessibilityLabel={`Filter by tag ${tag}`}
            style={[styles.tagChip, { backgroundColor: theme.colors.chip }]}>
            <Text style={[styles.tagText, { color: theme.colors.textSecondary }]}>
              #{tag}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Attachment Card */}
      {record.attachmentType ? (
        <Pressable
          onPress={handleAttachment}
          accessibilityRole="button"
          accessibilityLabel={`View attachment for ${record.title}`}
          style={[
            styles.preview,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.chip,
            },
          ]}>
          <Text style={styles.previewIcon}>
            {record.attachmentType === 'pdf' ? '📄' : '🖼️'}
          </Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.previewTitle, { color: theme.colors.text }]}>
              {record.attachmentType === 'pdf' ? 'Medical Report Document' : 'Diagnostic Image Scan'}
            </Text>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 11 }}>
              Tap to inspect & preview
            </Text>
          </View>
          <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 12 }}>
            View →
          </Text>
        </Pressable>
      ) : null}
    </Card>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  provider: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 8,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  tagChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 10,
  },
  previewIcon: {
    fontSize: 22,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
});
