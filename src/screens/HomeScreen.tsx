import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import type { ListRenderItem } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Text } from 'react-native-paper';
import { OFFERS } from '../data/offers';
import type { Offer } from '../data/offers';
import { fetchOffers, fetchWallet } from '../services/api';
import { requestStartupPermissions } from '../utils/permissions';
import type { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const STREAK_DAYS = [
  { day: 'દિવસ ૧', reward: '₹૧૦', active: true },
  { day: 'દિવસ ૨', reward: '₹૨૫', active: false },
  { day: 'દિવસ ૩', reward: '₹૫૦', active: false },
  { day: 'દિવસ ૪', reward: '₹૧૦૦', active: false },
];

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [offers, setOffers] = useState<Offer[]>(OFFERS);
  const [walletCoins, setWalletCoins] = useState(100);
  const [walletGems, setWalletGems] = useState(5);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(true);

  useEffect(() => {
    void requestStartupPermissions();
  }, []);

  const loadDataFromDb = useCallback(async () => {
    try {
      const [dbOffers, dbWallet] = await Promise.all([
        fetchOffers(),
        fetchWallet(),
      ]);
      if (dbOffers.length > 0) {
        setOffers(dbOffers);
      }
      setWalletCoins(dbWallet.coins);
      setWalletGems(dbWallet.gems);
      setIsDbConnected(true);
    } catch (error) {
      console.warn('Backend sync unavailable, using local fallback:', error);
      setIsDbConnected(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadDataFromDb();
    }, [loadDataFromDb])
  );

  const topOffers = offers.filter((item) => item.isTop);

  const handleSelectOffer = useCallback(
    (id: string) => {
      navigation.navigate('OfferDetail', { id });
    },
    [navigation]
  );

  const handleStreakClaimRedirect = () => {
    const targetId = offers[0]?.id ?? 'offer-1';
    navigation.navigate('OfferDetail', { id: targetId });
  };

  const handleClaimFirstBonusFromPopup = () => {
    setShowWelcomeModal(false);
    const targetId = offers[0]?.id ?? 'offer-1';
    navigation.navigate('OfferDetail', { id: targetId });
  };

  const renderItem: ListRenderItem<Offer> = useCallback(
    ({ item }) => (
      <Card
        style={styles.gameCard}
        mode="contained"
        onPress={() => handleSelectOffer(item.id)}
      >
        <Card.Content style={styles.gameRow}>
          <View style={styles.thumbFrame}>
            <Image source={{ uri: item.image }} style={styles.thumbImage} />
          </View>

          <View style={styles.gameMeta}>
            <View style={styles.metaTopRow}>
              <View style={styles.miniCoinBadge}>
                <Text style={styles.miniCoinText}>🪙 {item.coins}</Text>
              </View>
              <Text style={styles.durationText}>⏱ {item.duration}</Text>
            </View>

            <Text numberOfLines={1} style={styles.gameTitle}>
              {item.title}
            </Text>
            <Text numberOfLines={1} style={styles.gameSubtitle}>
              {item.subtitle}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.playButton}
            onPress={() => handleSelectOffer(item.id)}
          >
            <Text style={styles.playButtonText}>{item.reward} મેળવો</Text>
          </TouchableOpacity>
        </Card.Content>
      </Card>
    ),
    [handleSelectOffer]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Modal
        visible={showWelcomeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowWelcomeModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconOrb}>
              <Text style={styles.modalIcon}>🎁</Text>
            </View>

            <Text style={styles.modalTitle}>ફર્સ્ટ ટાઇમ ગેમ બોનસ!</Text>

            <Text style={styles.modalMessage}>
              જે મિત્રએ તમને આ એપ મોકલી છે તેમને પણ ફર્સ્ટ ટાઇમ ગેમ બોનસ મળ્યું
              છે — અને હવે તમને પણ તમારું ફર્સ્ટ ટાઇમ ગેમ બોનસ ક્લેઇમ કરવાની
              તક મળી છે!
            </Text>

            <View style={styles.modalRewardPill}>
              <Text style={styles.modalRewardText}>
                🏆 વેલકમ બોનસ ઑફર્સ અનલૉક થઈ ગઈ છે
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.modalPrimaryBtn}
              onPress={handleClaimFirstBonusFromPopup}
            >
              <Text style={styles.modalPrimaryText}>
                ફર્સ્ટ બોનસ ક્લેઇમ કરો
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.modalSecondaryBtn}
              onPress={() => setShowWelcomeModal(false)}
            >
              <Text style={styles.modalSecondaryText}>બધી ઑફર્સ જુઓ</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.topHeader}>
        <View style={styles.brandGroup}>
          <View style={styles.avatarOrb}>
            <Text style={styles.avatarIcon}>🎮</Text>
          </View>
          <View>
            <Text style={styles.appTitle}>ગેમ ઑફર્સ</Text>
            <Text style={styles.appSubtitle}>
              {isDbConnected ? '🟢 ઇનામ ક્લેઇમ કરો અને રમો' : 'ઇનામ ક્લેઇમ કરો અને રમો'}
            </Text>
          </View>
        </View>

        <View style={styles.walletRow}>
          <View style={styles.walletPill}>
            <Text style={styles.walletText}>🪙 {walletCoins}</Text>
            <View style={styles.plusTag}>
              <Text style={styles.plusText}>+</Text>
            </View>
          </View>

          <View style={styles.walletPill}>
            <Text style={styles.walletText}>💎 {walletGems}</Text>
            <View style={styles.plusTag}>
              <Text style={styles.plusText}>+</Text>
            </View>
          </View>
        </View>
      </View>

      <FlatList
        data={offers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerSections}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🔥 ટોપ ગેમ્સ</Text>
              <View style={styles.viewAllPill}>
                <Text style={styles.viewAllText}>બધું જુઓ</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.posterCarousel}
            >
              {topOffers.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.88}
                  style={styles.posterCard}
                  onPress={() => handleSelectOffer(item.id)}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.posterImage}
                  />
                  <View style={styles.posterTopTag}>
                    <Text style={styles.posterTopTagText}>{item.category}</Text>
                  </View>
                  <View style={styles.posterOverlay}>
                    <Text numberOfLines={1} style={styles.posterTitle}>
                      {item.title}
                    </Text>
                    <View style={styles.posterRewardPill}>
                      <Text style={styles.posterRewardText}>
                        🪙 {item.coins} • {item.reward}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.streakCard}>
              <Text style={styles.streakTitle}>⚡ દૈનિક સ્ટ્રીક બોનસ</Text>
              <View style={styles.streakGrid}>
                {STREAK_DAYS.map((entry) => (
                  <View
                    key={entry.day}
                    style={[
                      styles.streakTile,
                      entry.active && styles.streakTileActive,
                    ]}
                  >
                    <Text style={styles.streakDay}>{entry.day}</Text>
                    <Text style={styles.streakIcon}>🪙</Text>
                    <Text style={styles.streakCoins}>{entry.reward}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.streakButton}
                onPress={handleStreakClaimRedirect}
              >
                <Text style={styles.streakButtonText}>
                  દિવસ ૧ ક્લેઇમ કરો (₹૧૦)
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎮 બધી ગેમ ઑફર્સ</Text>
              <Text style={styles.countLabel}>{offers.length} ગેમ્સ</Text>
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0A22',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 4, 18, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#161138',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#9333EA',
    padding: 22,
    alignItems: 'center',
    gap: 14,
  },
  modalIconOrb: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#2A1D66',
    borderWidth: 2,
    borderColor: '#E9D5FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalIcon: {
    fontSize: 32,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalMessage: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  modalRewardPill: {
    backgroundColor: '#251A57',
    borderWidth: 1,
    borderColor: '#7C3AED',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  modalRewardText: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
  },
  modalPrimaryBtn: {
    width: '100%',
    backgroundColor: '#9333EA',
    borderTopWidth: 1.5,
    borderTopColor: '#F3E8FF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  modalPrimaryText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  modalSecondaryBtn: {
    paddingVertical: 6,
  },
  modalSecondaryText: {
    color: '#C084FC',
    fontSize: 13,
    fontWeight: '700',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1747',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#251C57',
    borderWidth: 1.5,
    borderColor: '#9333EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarIcon: {
    fontSize: 18,
  },
  appTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  appSubtitle: {
    color: '#A5B4FC',
    fontSize: 11,
    fontWeight: '600',
  },
  walletRow: {
    flexDirection: 'row',
    gap: 8,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#19133D',
    borderWidth: 1,
    borderColor: '#3B2D7A',
    borderRadius: 10,
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 4,
    gap: 6,
  },
  walletText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  plusTag: {
    backgroundColor: '#9333EA',
    width: 18,
    height: 18,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  headerSections: {
    gap: 16,
    marginBottom: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  viewAllPill: {
    backgroundColor: '#7E22CE',
    borderTopWidth: 1,
    borderTopColor: '#D8B4FE',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  viewAllText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  countLabel: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '700',
  },
  posterCarousel: {
    gap: 12,
  },
  posterCard: {
    width: 146,
    height: 204,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#1B1442',
    borderWidth: 1.5,
    borderColor: '#7C3AED',
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  posterTopTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(13, 10, 34, 0.82)',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  posterTopTagText: {
    color: '#E9D5FF',
    fontSize: 10,
    fontWeight: '800',
  },
  posterOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    backgroundColor: 'rgba(13, 10, 34, 0.86)',
    gap: 4,
  },
  posterTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  posterRewardPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#6D28D9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  posterRewardText: {
    color: '#FDE047',
    fontSize: 10,
    fontWeight: '800',
  },
  streakCard: {
    backgroundColor: '#161138',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#4C1D95',
    padding: 14,
    gap: 12,
  },
  streakTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  streakGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  streakTile: {
    flex: 1,
    backgroundColor: '#231A52',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: '#3B2D7A',
  },
  streakTileActive: {
    backgroundColor: '#7E22CE',
    borderColor: '#E9D5FF',
  },
  streakDay: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
  },
  streakIcon: {
    fontSize: 18,
  },
  streakCoins: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
  },
  streakButton: {
    backgroundColor: '#9333EA',
    borderTopWidth: 1.5,
    borderTopColor: '#E9D5FF',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  streakButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  gameCard: {
    backgroundColor: '#171236',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2F2563',
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  thumbFrame: {
    width: 64,
    height: 64,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#9333EA',
    backgroundColor: '#261D59',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  gameMeta: {
    flex: 1,
    gap: 3,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniCoinBadge: {
    backgroundColor: '#261D59',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  miniCoinText: {
    color: '#FACC15',
    fontSize: 11,
    fontWeight: '800',
  },
  durationText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  gameTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  gameSubtitle: {
    color: '#A5B4FC',
    fontSize: 12,
  },
  playButton: {
    backgroundColor: '#9333EA',
    borderTopWidth: 1.5,
    borderTopColor: '#E9D5FF',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});
