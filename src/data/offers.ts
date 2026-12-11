export type Offer = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  description: string;
  reward: string;
  coins: number;
  duration: string;
  category: string;
  rating: string;
  isTop: boolean;
};

export const OFFERS: Offer[] = [
  {
    id: 'offer-1',
    title: 'સાયબર ક્વીન એરેના',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૧૦૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/m9/m9j35y.jpg',
    description:
      'સાયબર ક્વીન એરેના ઑફર અનલૉક કરવા માટે પહેલા તમારી Paytm અથવા GPay પેઆઉટ વિગતો અને ચકાસણી પૂર્ણ કરો, ત્યારબાદ ગેમ રમીને ₹૧૦૦ બોનસ ક્લેઇમ કરો.',
    reward: '₹૧૦૦',
    coins: 100,
    duration: '૪ મિનિટ',
    category: 'એક્શન',
    rating: '4.9',
    isTop: true,
  },
  {
    id: 'offer-2',
    title: 'સ્ટારલાઇટ વાલ્કીરી',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૨૫૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/8o/8o3m71.jpg',
    description:
      'સ્ટારલાઇટ વાલ્કીરી માટે તમારી પેઆઉટ વિગતો અને સેલ્ફી ચકાસણી સબમિટ કરીને ₹૨૫૦ બોનસ રિવોર્ડ ક્લેઇમ કરો અને તરત જ ગેમ શરૂ કરો.',
    reward: '₹૨૫૦',
    coins: 250,
    duration: '૩ મિનિટ',
    category: 'આરપીજી',
    rating: '4.8',
    isTop: true,
  },
  {
    id: 'offer-3',
    title: 'સ્પિરિટ ફોક્સ લેજેન્ડ્સ',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૫૦ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/k7/k76wmm.jpg',
    description:
      'સ્પિરિટ ફોક્સ લેજેન્ડ્સની ખાસ ઑફર માટે તમારી Paytm/GPay વિગતો અને ચકાસણી પૂર્ણ કરો અને ₹૫૦ ફર્સ્ટ બોનસ મેળવો.',
    reward: '₹૫૦',
    coins: 50,
    duration: '૨ મિનિટ',
    category: 'ફેન્ટસી',
    rating: '4.9',
    isTop: true,
  },
  {
    id: 'offer-4',
    title: 'નિયોન નાઇટ ડ્રિફ્ટ',
    subtitle: 'ફર્સ્ટ ક્લેઇમ પર ₹૨૫ બોનસ મેળવો',
    image: 'https://th.wallhaven.cc/lg/jx/jx1ex5.jpg',
    description:
      'નિયોન નાઇટ ડ્રિફ્ટ ઑફરમાં તમારી પેઆઉટ વિગતો અને ચકાસણી સબમિટ કરીને ₹૨૫ સ્ટાર્ટર બોનસ ક્લેઇમ કરો.',
    reward: '₹૨૫',
    coins: 25,
    duration: '૧ મિનિટ',
    category: 'રેસિંગ',
    rating: '4.7',
    isTop: false,
  },
];
