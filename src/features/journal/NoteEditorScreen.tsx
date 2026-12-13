import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ScrapbookCard } from '../../components/ScrapbookCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StampBadge } from '../../components/StampBadge';
import { ExploreStackParamList } from '../../navigation/types';
import { useAppTheme } from '../../theme/useAppTheme';
import { radius, spacing } from '../../theme/tokens';
import { deleteTravelNote, upsertTravelNote } from './journalSlice';

type Props = NativeStackScreenProps<ExploreStackParamList, 'NoteEditor'>;

export const NoteEditorScreen: React.FC<Props> = ({ route, navigation }) => {
  const { countryCode, countryName, noteId } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();

  const existingNote = useAppSelector((state) =>
    noteId ? state.journal.notes.find((n) => n.id === noteId) : undefined
  );

  const [title, setTitle] = useState(existingNote?.title ?? '');
  const [visitDate, setVisitDate] = useState(
    () => existingNote?.visitDate ?? new Date().toISOString().split('T')[0]
  );
  const [body, setBody] = useState(existingNote?.body ?? '');
  const [photoUris, setPhotoUris] = useState<string[]>(
    () => existingNote?.photoUris.filter((uri) => !uri.startsWith('blob:')) ?? []
  );
  const [isFavorite, setIsFavorite] = useState(existingNote?.isFavorite ?? false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [prevExistingNote, setPrevExistingNote] = useState(existingNote);

  if (existingNote !== prevExistingNote) {
    setPrevExistingNote(existingNote);
    if (existingNote) {
      setTitle(existingNote.title);
      setVisitDate(existingNote.visitDate);
      setBody(existingNote.body);
      setPhotoUris(existingNote.photoUris.filter((uri) => !uri.startsWith('blob:')));
      setIsFavorite(existingNote.isFavorite);
    }
  }

  const toPersistentUri = async (
    asset: ImagePicker.ImagePickerAsset
  ): Promise<string> => {
    if (
      Platform.OS === 'web' &&
      (!asset.base64 || asset.uri.startsWith('blob:'))
    ) {
      return new Promise((resolve, reject) => {
        const image = document.createElement('img');
        image.onload = () => {
          try {
            if (!image.naturalWidth || !image.naturalHeight) {
              reject(new Error('The selected photo has invalid dimensions.'));
              return;
            }

            const scale = Math.min(1, 800 / image.naturalWidth);
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

            const context = canvas.getContext('2d');
            if (!context) {
              reject(new Error('Could not prepare the selected photo.'));
              return;
            }

            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/jpeg', 0.7));
          } catch (error) {
            reject(error);
          }
        };
        image.onerror = () => reject(new Error('Could not load the selected photo.'));
        image.src = asset.uri;
      });
    }

    if (asset.base64) {
      return `data:image/jpeg;base64,${asset.base64}`;
    }
    return asset.uri;
  };

  const addPhoto = async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      const uri = await toPersistentUri(asset);
      setPhotoUris((prev) => [...prev, uri]);
    } catch (error) {
      console.error('Unable to prepare selected photo:', error);
      const message = 'The selected photo could not be saved. Please try another photo.';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Photo Unavailable', message);
      }
    }
  };

  const handlePickFromGallery = async () => {
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission Needed',
          'Please allow photo library access to attach travel snapshots.'
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled && result.assets?.[0]) {
      await addPhoto(result.assets[0]);
    }
  };

  const handleTakePhoto = async () => {
    if (Platform.OS === 'web') {
      await handlePickFromGallery();
      return;
    }

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Camera Permission Needed',
        'Please allow camera access to capture a live travel photo.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.4,
      base64: true,
    });

    if (!result.canceled && result.assets?.[0]) {
      await addPhoto(result.assets[0]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotoUris((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    const cleanDate = visitDate.trim() || new Date().toISOString().split('T')[0];

    if (!cleanTitle) {
      setValidationError('Please enter a short headline for this travel memory.');
      return;
    }
    if (!cleanBody) {
      setValidationError('Please write a few travel notes before saving.');
      return;
    }

    setValidationError(null);

    await dispatch(
      upsertTravelNote({
        id: existingNote?.id || `note_${Date.now()}`,
        countryCode,
        countryName,
        title: cleanTitle,
        body: cleanBody,
        visitDate: cleanDate,
        photoUris,
        isFavorite,
        updatedAt: new Date().toISOString(),
      })
    );

    navigation.goBack();
  };

  const handleDelete = () => {
    if (!existingNote) return;

    const performDelete = async () => {
      await dispatch(deleteTravelNote(existingNote.id));
      navigation.goBack();
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Delete this scrapbook entry permanently?')) {
        void performDelete();
      }
      return;
    }

    Alert.alert(
      'Delete Entry',
      'Remove this travel note and its attached photos?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void performDelete() },
      ]
    );
  };

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="close" size={20} color={colors.text} />
        </Pressable>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {existingNote ? 'Edit Memory' : 'New Field Note'}
        </Text>

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.saveText, { color: colors.primaryText }]}>
            Save
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.destinationRow}>
            <StampBadge label={countryName} variant="primary" />
            <StampBadge label={countryCode} />
          </View>

          {validationError && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.danger },
              ]}
            >
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {validationError}
              </Text>
            </View>
          )}

          <ScrapbookCard style={styles.formCard}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              ENTRY TITLE
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Sunset train ride through the highlands"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>
              VISIT / PLANNED DATE (YYYY-MM-DD)
            </Text>
            <TextInput
              value={visitDate}
              onChangeText={setVisitDate}
              placeholder="2026-12-13"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.textMuted }]}>
              FIELD NOTES & HIGHLIGHTS
            </Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Jot down favorite cafés, landmarks, transit tips, or memories..."
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              style={[
                styles.textArea,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: colors.text }]}>
                  Pin as Favorite Destination
                </Text>
                <Text style={[styles.switchSub, { color: colors.textMuted }]}>
                  Marks this country with a bookmark stamp across Wanderly
                </Text>
              </View>
              <Switch
                value={isFavorite}
                onValueChange={setIsFavorite}
                trackColor={{ false: colors.border, true: colors.secondary }}
                thumbColor={isFavorite ? colors.primary : '#F4F3F4'}
              />
            </View>
          </ScrapbookCard>

          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Polaroid Snapshots ({photoUris.length})
          </Text>

          <View style={styles.photoActions}>
            <Pressable
              onPress={handlePickFromGallery}
              style={[
                styles.photoBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="images-outline" size={18} color={colors.primary} />
              <Text style={[styles.photoBtnText, { color: colors.text }]}>
                Choose Photo
              </Text>
            </Pressable>

            <Pressable
              onPress={handleTakePhoto}
              style={[
                styles.photoBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Ionicons name="camera-outline" size={18} color={colors.primary} />
              <Text style={[styles.photoBtnText, { color: colors.text }]}>
                Take Snapshot
              </Text>
            </Pressable>
          </View>

          {photoUris.length > 0 && (
            <View style={styles.polaroidGrid}>
              {photoUris.map((uri, index) => (
                <View
                  key={`photo-${index}`}
                  style={[
                    styles.polaroidFrame,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Image source={{ uri }} style={styles.polaroidImage} />
                  <Pressable
                    onPress={() => handleRemovePhoto(index)}
                    style={[styles.removePhotoBtn, { backgroundColor: colors.danger }]}
                  >
                    <Ionicons name="trash-outline" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          {existingNote && (
            <Pressable
              onPress={handleDelete}
              style={[styles.deleteBtn, { borderColor: colors.danger }]}
            >
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={[styles.deleteText, { color: colors.danger }]}>
                Delete Scrapbook Entry
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  saveBtn: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.pill,
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: 120,
  },
  destinationRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  formCard: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: spacing.xs,
  },
  input: {
    height: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 4,
    fontSize: 15,
  },
  textArea: {
    minHeight: 120,
    borderRadius: radius.sm,
    borderWidth: 1,
    padding: spacing.sm + 4,
    fontSize: 15,
    lineHeight: 21,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  switchSub: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: spacing.lg,
    marginBottom: spacing.sm + 2,
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.sm + 4,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  photoBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  polaroidGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 4,
    marginTop: spacing.md,
  },
  polaroidFrame: {
    width: '47%',
    padding: 8,
    paddingBottom: 20,
    borderRadius: radius.sm,
    borderWidth: 1,
    position: 'relative',
  },
  polaroidImage: {
    width: '100%',
    height: 130,
    borderRadius: 4,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  deleteText: {
    fontSize: 14,
    fontWeight: '700',
  },
});