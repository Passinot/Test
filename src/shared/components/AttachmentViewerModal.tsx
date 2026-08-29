import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/shared/components/Modal';
import { Button } from '@/shared/components/Button';
import { useTheme } from '@/core/theme/ThemeContext';
import { useToast } from '@/core/toast/ToastContext';
import { HealthRecord } from '@/data/generators/healthRecords';
import { formatDate } from '@/shared/utils/helpers';

type Props = {
  record: HealthRecord | null;
  visible: boolean;
  onClose: () => void;
};

export const AttachmentViewerModal = memo(function AttachmentViewerModal({
  record,
  visible,
  onClose,
}: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { showToast } = useToast();

  if (!record || !record.attachmentType) {
    return null;
  }

  const isPdf = record.attachmentType === 'pdf';

  return (
    <Modal visible={visible} onClose={onClose} title={t('records.attachmentPreview')}>
      <View style={styles.container}>
        <View
          style={[
            styles.previewCanvas,
            {
              backgroundColor: theme.colors.chip,
              borderColor: theme.colors.border,
            },
          ]}>
          <Text style={styles.icon}>{isPdf ? '📄' : '🖼️'}</Text>
          <Text style={[styles.fileName, { color: theme.colors.text }]}>
            {record.title}.{isPdf ? 'pdf' : 'jpg'}
          </Text>
          <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
            {isPdf ? 'Portable Document Format · 1.4 MB' : 'High Resolution Scan · 2.8 MB'}
          </Text>
          <Text style={[styles.metaText, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            Issued on {formatDate(record.date)} {record.provider ? `by ${record.provider}` : ''}
          </Text>
        </View>

        <View style={styles.detailsBox}>
          <Text style={[styles.summaryTitle, { color: theme.colors.text }]}>Record Summary</Text>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 13, lineHeight: 18 }}>
            {record.description}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <Button
            label={t('records.downloadAttachment')}
            variant="outline"
            style={styles.actionBtn}
            onPress={() => {
              showToast('Attachment downloaded to device cache', 'success');
            }}
          />
          <Button
            label={t('common.close')}
            variant="primary"
            style={styles.actionBtn}
            onPress={onClose}
          />
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  previewCanvas: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  icon: {
    fontSize: 48,
    marginBottom: 8,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  metaText: {
    fontSize: 12,
    textAlign: 'center',
  },
  detailsBox: {
    width: '100%',
    marginVertical: 14,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  actionBtn: {
    flex: 1,
  },
});
