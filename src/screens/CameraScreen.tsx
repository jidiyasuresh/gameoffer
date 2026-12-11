import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CameraView } from 'expo-camera';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { openAppSettings, requestCameraPermission } from '../utils/permissions';
import type { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Camera'>;

type CapturedPhoto = {
  uri: string;
  base64: string;
};

export default function CameraScreen({ route, navigation }: Props) {
  const { offerId } = route.params;
  const cameraRef = useRef<CameraView | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<CapturedPhoto | null>(
    null
  );
  const [isCapturing, setIsCapturing] = useState(false);

  const checkPermission = async () => {
    const granted = await requestCameraPermission();
    setHasPermission(granted);
  };

  useEffect(() => {
    void checkPermission();
  }, []);

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) {
      return;
    }

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.45,
        base64: true,
      });

      if (
        !photo?.uri ||
        !photo.base64 ||
        photo.width < 200 ||
        photo.height < 200
      ) {
        Alert.alert(
          'અમાન્ય ફોટો',
          'ફોટો સ્પષ્ટ રીતે કેપ્ચર થયો નથી. કૃપા કરીને તમારો ચહેરો ફ્રેમમાં રાખી ફરીથી ફોટો લો.'
        );
        return;
      }

      setCapturedPhoto({
        uri: photo.uri,
        base64: `data:image/jpeg;base64,${photo.base64}`,
      });
    } catch (error) {
      console.error('Failed to capture photo:', error);
      Alert.alert(
        'કેમેરા ભૂલ',
        'ફોટો કેપ્ચર કરતી વખતે સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.'
      );
    } finally {
      setIsCapturing(false);
    }
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
  };

  const handleUsePhoto = () => {
    if (!capturedPhoto) {
      return;
    }

    navigation.popTo('OfferDetail', {
      id: offerId,
      photoUri: capturedPhoto.uri,
      photoBase64: capturedPhoto.base64,
    });
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#A855F7" />
        <Text style={styles.statusText}>
          ફ્રન્ટ કેમેરાની મંજૂરી મેળવી રહ્યા છીએ...
        </Text>
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.statusText}>
          તમારો ચહેરાનો ફોટો લેવા માટે ફ્રન્ટ કેમેરાની મંજૂરી જરૂરી છે.
        </Text>
        <View style={styles.permissionActions}>
          <Button
            mode="contained"
            buttonColor="#9333EA"
            onPress={checkPermission}
          >
            ફરી પ્રયાસ કરો
          </Button>
          <Button
            mode="outlined"
            textColor="#E9D5FF"
            onPress={openAppSettings}
          >
            સેટિંગ્સ ખોલો
          </Button>
        </View>
      </View>
    );
  }

  if (capturedPhoto) {
    return (
      <View style={styles.container}>
        <View style={styles.topBanner}>
          <Text style={styles.bannerTitle}>ચહેરાના ફોટાનું પૂર્વાવલોકન</Text>
          <Text style={styles.bannerSubtitle}>
            ખાતરી કરો કે તમારો ચહેરો સ્પષ્ટ દેખાય છે
          </Text>
        </View>

        <Image source={{ uri: capturedPhoto.uri }} style={styles.preview} />

        <View style={styles.actionBar}>
          <Button
            mode="outlined"
            textColor="#E9D5FF"
            onPress={handleRetake}
            style={styles.retakeButton}
          >
            ફરીથી લો
          </Button>
          <Button
            mode="contained"
            buttonColor="#10B981"
            onPress={handleUsePhoto}
            style={styles.actionButton}
          >
            આ ફોટો વાપરો
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraWrapper}>
        <CameraView ref={cameraRef} style={styles.camera} facing="front" />

        <View pointerEvents="none" style={styles.overlay}>
          <View style={styles.guidePill}>
            <Text style={styles.guideText}>
              તમારો ચહેરો ફ્રેમની અંદર સ્પષ્ટ રાખો
            </Text>
          </View>

          <View style={styles.faceOval} />

          <Text style={styles.helperText}>
            ફક્ત ફ્રન્ટ કેમેરા વડે ચહેરાની ચકાસણી
          </Text>
        </View>
      </View>

      <View style={styles.captureBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={isCapturing}
          onPress={handleCapture}
          style={styles.captureButton}
        >
          {isCapturing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.captureButtonText}>📸 ફોટો લો</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0A22',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: '#0D0A22',
  },
  statusText: {
    textAlign: 'center',
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '700',
  },
  permissionActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  guidePill: {
    backgroundColor: 'rgba(13, 10, 34, 0.84)',
    borderWidth: 1,
    borderColor: '#A855F7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  guideText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  faceOval: {
    width: 230,
    height: 300,
    borderRadius: 150,
    borderWidth: 3,
    borderColor: '#C084FC',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
  },
  helperText: {
    color: '#E9D5FF',
    fontSize: 13,
    fontWeight: '700',
    backgroundColor: 'rgba(13, 10, 34, 0.78)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  topBanner: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#161138',
    borderBottomWidth: 1,
    borderBottomColor: '#3B2D7A',
    alignItems: 'center',
    gap: 2,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  bannerSubtitle: {
    color: '#C084FC',
    fontSize: 13,
  },
  preview: {
    flex: 1,
    resizeMode: 'contain',
  },
  captureBar: {
    padding: 20,
    backgroundColor: '#161138',
    borderTopWidth: 1,
    borderTopColor: '#3B2D7A',
    alignItems: 'center',
  },
  captureButton: {
    backgroundColor: '#9333EA',
    borderTopWidth: 1.5,
    borderTopColor: '#F3E8FF',
    borderRadius: 999,
    paddingHorizontal: 36,
    paddingVertical: 14,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    padding: 20,
    backgroundColor: '#161138',
    borderTopWidth: 1,
    borderTopColor: '#3B2D7A',
  },
  retakeButton: {
    flex: 1,
    borderColor: '#7C3AED',
    borderRadius: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
  },
});
