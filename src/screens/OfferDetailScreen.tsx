import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, Card, Text } from 'react-native-paper';
import { OFFERS } from '../data/offers';
import { submitOfferClaim } from '../services/api';
import type { PayoutMethod } from '../services/api';
import { getUserLocation } from '../utils/permissions';
import type { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'OfferDetail'>;

type Coordinates = {
  latitude: number;
  longitude: number;
};

export default function OfferDetailScreen({ route, navigation }: Props) {
  const { id, photoUri, photoBase64 } = route.params;
  const offer = OFFERS.find((item) => item.id === id);

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const emailInputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('Paytm');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [isClaiming, setIsClaiming] = useState(false);
  const [isSubmittingDb, setIsSubmittingDb] = useState(false);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [proofPhotoUri, setProofPhotoUri] = useState<string | null>(
    photoUri ?? null
  );
  const [proofPhotoBase64, setProofPhotoBase64] = useState<string | null>(
    photoBase64 ?? null
  );
  const [savedClaimId, setSavedClaimId] = useState<number | null>(null);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollToForm = useCallback(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, []);

  const persistClaimToDb = useCallback(
    async (coords: Coordinates, base64Image: string) => {
      if (!offer) {
        return;
      }

      const cleanedMobile = mobileNumber.replace(/\D/g, '');
      const cleanedEmail = email.trim();

      setIsSubmittingDb(true);
      try {
        const result = await submitOfferClaim({
          offerId: offer.id,
          payoutMethod,
          mobileNumber: cleanedMobile,
          email: cleanedEmail,
          latitude: coords.latitude,
          longitude: coords.longitude,
          photoBase64: base64Image,
        });
        setSavedClaimId(result.claim.id);
        Alert.alert(
          '🎉 અભિનંદન!',
          `તમારો ${offer.reward} રિવોર્ડ ક્લેઇમ સફળતાપૂર્વક સબમિટ થયો છે (ક્લેઇમ #${result.claim.id}). ચકાસણી બાદ ${payoutMethod} દ્વારા ઇનામ મળશે.`
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'ક્લેઇમ સબમિટ કરતી વખતે સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.';
        Alert.alert('કનેક્શન ભૂલ', message);
      } finally {
        setIsSubmittingDb(false);
      }
    },
    [offer, payoutMethod, mobileNumber, email]
  );

  useEffect(() => {
    if (photoUri) {
      setProofPhotoUri(photoUri);
    }
    if (photoBase64) {
      setProofPhotoBase64(photoBase64);
      setSavedClaimId(null);
      if (coordinates) {
        void persistClaimToDb(coordinates, photoBase64);
      }
    }
  }, [photoUri, photoBase64, coordinates, persistClaimToDb]);

  if (!offer) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundText}>ઑફર મળી નથી.</Text>
      </View>
    );
  }

  const validatePayoutInputs = (): boolean => {
    const cleanedMobile = mobileNumber.replace(/\D/g, '');
    const cleanedEmail = email.trim();

    if (cleanedMobile.length !== 10) {
      Alert.alert(
        'અમાન્ય મોબાઇલ નંબર',
        `કૃપા કરીને ${payoutMethod} પેઆઉટ માટે ૧૦ અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો.`
      );
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      Alert.alert(
        'અમાન્ય ઈમેલ',
        'કૃપા કરીને રિવોર્ડ અપડેટ્સ માટે માન્ય ઈમેલ સરનામું દાખલ કરો.'
      );
      return false;
    }

    return true;
  };

  const handleClaim = async () => {
    if (!validatePayoutInputs()) {
      return;
    }

    setIsClaiming(true);
    try {
      const location = await getUserLocation();
      if (!location) {
        return;
      }

      const { latitude, longitude } = location.coords;
      console.log('Claim location:', { latitude, longitude });
      setCoordinates({ latitude, longitude });

      navigation.navigate('Camera', { offerId: offer.id });
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 80}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 38 + keyboardHeight },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroWrapper}>
          <Image source={{ uri: offer.image }} style={styles.heroImage} />
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{offer.category}</Text>
          </View>
          <View style={styles.heroRewardBadge}>
            <Text style={styles.heroRewardText}>🏆 {offer.reward}</Text>
          </View>
        </View>

        <View style={styles.detailsSection}>
          <Text style={styles.title}>{offer.title}</Text>
          <Text style={styles.subtitle}>{offer.subtitle}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>🪙 {offer.coins}</Text>
              <Text style={styles.statLabel}>કોઈન્સ</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>⏱ {offer.duration}</Text>
              <Text style={styles.statLabel}>સમય</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>⭐ {offer.rating}</Text>
              <Text style={styles.statLabel}>રેટિંગ</Text>
            </View>
          </View>

          <Text style={styles.description}>{offer.description}</Text>

          {/* Transparent Payout Form */}
          <Card mode="contained" style={styles.payoutCard}>
            <Card.Content style={styles.payoutContent}>
              <Text style={styles.sectionHeading}>
                💳 પેઆઉટ વિગતો (Paytm / GPay)
              </Text>
              <Text style={styles.disclosureText}>
                તમારું રિવોર્ડ મોકલવા અને ચકાસણી કરવા માટે નીચેનું માધ્યમ પસંદ કરી
                તમારો મોબાઇલ નંબર અને ઈમેલ દાખલ કરો.
              </Text>

              <View style={styles.methodRow}>
                {(['Paytm', 'GPay'] as const).map((method) => {
                  const selected = payoutMethod === method;
                  return (
                    <TouchableOpacity
                      key={method}
                      activeOpacity={0.85}
                      style={[
                        styles.methodChip,
                        selected && styles.methodChipSelected,
                      ]}
                      onPress={() => setPayoutMethod(method)}
                    >
                      <Text style={styles.methodEmoji}>
                        {method === 'Paytm' ? '💙' : '💚'}
                      </Text>
                      <Text
                        style={[
                          styles.methodChipText,
                          selected && styles.methodChipTextSelected,
                        ]}
                      >
                        {method}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>
                  {payoutMethod} મોબાઇલ નંબર
                </Text>
                <TextInput
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                  placeholder="૧૦ અંકનો મોબાઇલ નંબર લખો"
                  placeholderTextColor="#64748B"
                  keyboardType="phone-pad"
                  returnKeyType="next"
                  maxLength={10}
                  onFocus={scrollToForm}
                  onSubmitEditing={() => emailInputRef.current?.focus()}
                  style={styles.input}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>ઈમેલ સરનામું</Text>
                <TextInput
                  ref={emailInputRef}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="example@gmail.com"
                  placeholderTextColor="#64748B"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="done"
                  onFocus={scrollToForm}
                  style={styles.input}
                />
              </View>
            </Card.Content>
          </Card>

          {/* Claim Summary */}
          <Card mode="contained" style={styles.missionCard}>
            <Card.Content style={styles.missionContent}>
              <Text style={styles.missionTitle}>🎁 રિવોર્ડ ક્લેઇમ</Text>
              <View style={styles.missionRow}>
                <Text style={styles.missionStep}>
                  ૧. પેઆઉટ માટે મોબાઇલ નંબર અને ઈમેલ ચકાસાશે
                </Text>
                <Text style={styles.missionReward}>
                  {mobileNumber.replace(/\D/g, '').length === 10 &&
                  email.includes('@')
                    ? `✓ ${offer.reward}`
                    : offer.reward}
                </Text>
              </View>
            </Card.Content>
          </Card>

          {proofPhotoUri && (
            <Card mode="outlined" style={styles.verifiedCard}>
              <Card.Content style={styles.proofContent}>
                <Text style={styles.verifiedTitle}>
                  {savedClaimId
                    ? `✓ રિવોર્ડ ક્લેઇમ સબમિટ થયો (#${savedClaimId})`
                    : isSubmittingDb
                      ? '⏳ તમારી વિગતો ચકાસાઈ રહી છે...'
                      : '✓ સેલ્ફી ફોટો તૈયાર છે'}
                </Text>
                <Image
                  source={{ uri: proofPhotoUri }}
                  style={styles.proofImage}
                />
              </Card.Content>
            </Card>
          )}

          {coordinates &&
            proofPhotoBase64 &&
            !savedClaimId &&
            !isSubmittingDb && (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() =>
                  void persistClaimToDb(coordinates, proofPhotoBase64)
                }
                style={styles.retryButton}
              >
                <Text style={styles.retryButtonText}>
                  ક્લેઇમ ફરી સબમિટ કરો
                </Text>
              </TouchableOpacity>
            )}

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={isClaiming || isSubmittingDb}
            onPress={handleClaim}
            style={[
              styles.claimButton,
              (isClaiming || isSubmittingDb) && styles.claimButtonDisabled,
            ]}
          >
            {isClaiming || isSubmittingDb ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.claimButtonText}>
                {proofPhotoUri
                  ? 'ફરીથી સેલ્ફી ફોટો લો'
                  : `${offer.reward} ક્લેઇમ કરો`}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0A22',
  },
  content: {
    paddingBottom: 38,
  },
  centered: {
    flex: 1,
    backgroundColor: '#0D0A22',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  heroWrapper: {
    position: 'relative',
    borderBottomWidth: 2,
    borderBottomColor: '#7C3AED',
  },
  heroImage: {
    width: '100%',
    height: 250,
    backgroundColor: '#19133D',
  },
  categoryBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(13, 10, 34, 0.84)',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  categoryText: {
    color: '#F3E8FF',
    fontSize: 12,
    fontWeight: '800',
  },
  heroRewardBadge: {
    position: 'absolute',
    bottom: 14,
    right: 16,
    backgroundColor: '#9333EA',
    borderTopWidth: 1.5,
    borderTopColor: '#E9D5FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  heroRewardText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  detailsSection: {
    padding: 18,
    gap: 14,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
  },
  subtitle: {
    color: '#C084FC',
    fontSize: 14,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#171236',
    borderWidth: 1,
    borderColor: '#3B2D7A',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    color: '#FDE047',
    fontSize: 14,
    fontWeight: '800',
  },
  statLabel: {
    color: '#A5B4FC',
    fontSize: 11,
    fontWeight: '600',
  },
  description: {
    lineHeight: 22,
    color: '#CBD5E1',
    fontSize: 14,
  },
  payoutCard: {
    backgroundColor: '#171236',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#5B21B6',
  },
  payoutContent: {
    gap: 12,
  },
  sectionHeading: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  disclosureText: {
    color: '#A5B4FC',
    fontSize: 12,
    lineHeight: 18,
  },
  methodRow: {
    flexDirection: 'row',
    gap: 10,
  },
  methodChip: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#221B4D',
    borderWidth: 1,
    borderColor: '#3B2D7A',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  methodChipSelected: {
    backgroundColor: '#7E22CE',
    borderColor: '#E9D5FF',
  },
  methodEmoji: {
    fontSize: 15,
  },
  methodChipText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '700',
  },
  methodChipTextSelected: {
    color: '#FFFFFF',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#0D0A22',
    borderWidth: 1,
    borderColor: '#3B2D7A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#FFFFFF',
    fontSize: 14,
  },
  missionCard: {
    backgroundColor: '#171236',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4C1D95',
  },
  missionContent: {
    gap: 10,
  },
  missionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  missionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  missionStep: {
    flex: 1,
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
  },
  missionReward: {
    color: '#FACC15',
    fontSize: 12,
    fontWeight: '800',
  },
  verifiedCard: {
    borderRadius: 16,
    borderColor: '#10B981',
    backgroundColor: '#064E3B',
  },
  verifiedTitle: {
    color: '#A7F3D0',
    fontSize: 14,
    fontWeight: '800',
  },
  proofContent: {
    gap: 10,
  },
  proofImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#065F46',
  },
  retryButton: {
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  claimButton: {
    marginTop: 6,
    backgroundColor: '#9333EA',
    borderTopWidth: 2,
    borderTopColor: '#F3E8FF',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimButtonDisabled: {
    opacity: 0.7,
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
});
