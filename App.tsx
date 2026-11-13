import React, { useEffect } from 'react';
import { View, ActivityIndicator, Platform, Text, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { FinanceProvider, useFinance, ViewMode } from './lib/FinanceContext';
import { ResponsiveNavigation, MobileHeader } from './components/Navigation';
import { Overlays } from './components/Overlays';
import OverviewScreen from './screens/OverviewScreen';
import ActivityScreen from './screens/ActivityScreen';
import InsightsScreen from './screens/InsightsScreen';
import GoalsScreen from './screens/GoalsScreen';
import AssistantScreen from './screens/AssistantScreen';

const Tab = createBottomTabNavigator();

function MobileSimulator({ children, dark, colors, setViewMode }: { children: React.ReactNode; dark: boolean; colors: any; setViewMode: (v: ViewMode) => void }) {
  return (
    <View style={{ flex: 1, minHeight: '100%' as any, backgroundColor: dark ? '#0A120E' : '#E8ECE9', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 12 }}>
      {/* Top Simulator Control Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: 520, marginBottom: 14, paddingHorizontal: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green }} />
          <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 13, color: colors.text }}>Spenloft Mobile View</Text>
          <Text style={{ fontFamily: 'Manrope_500Medium', fontSize: 11, color: colors.secondary }}>· iPhone 16</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 6, backgroundColor: dark ? '#16231C' : '#D6DDD8', padding: 3, borderRadius: 10 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mobile view active"
            style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 7, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Ionicons name="phone-portrait-outline" size={13} color={colors.greenText} />
            <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 11, color: colors.greenText }}>Mobile</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch to desktop view"
            onPress={() => setViewMode('desktop')}
            style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 7, flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Ionicons name="desktop-outline" size={13} color={colors.secondary} />
            <Text style={{ fontFamily: 'Manrope_600SemiBold', fontSize: 11, color: colors.secondary }}>Desktop</Text>
          </Pressable>
        </View>
      </View>

      {/* Realistic Mobile Device Frame */}
      <View
        style={{
          width: 393,
          height: 844,
          maxHeight: 'calc(100vh - 84px)' as any,
          borderRadius: 48,
          borderWidth: 10,
          borderColor: dark ? '#222F27' : '#1C2320',
          backgroundColor: colors.surface,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: dark ? '0 25px 60px -15px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.06)' : '0 25px 60px -15px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.08)'
        } as any}
      >
        {/* Dynamic Island */}
        <View pointerEvents="none" style={{ position: 'absolute', top: 9, left: 0, right: 0, alignItems: 'center', zIndex: 9999 }}>
          <View style={{ width: 112, height: 28, borderRadius: 14, backgroundColor: '#000000', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 12, gap: 7 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#0A121E', borderWidth: 1, borderColor: '#1F2A38' }} />
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#0D1A14' }} />
          </View>
        </View>

        {/* Home Indicator */}
        <View pointerEvents="none" style={{ position: 'absolute', bottom: 6, left: 0, right: 0, alignItems: 'center', zIndex: 9999 }}>
          <View style={{ width: 130, height: 4, borderRadius: 2, backgroundColor: dark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)' }} />
        </View>

        {/* Screen Content */}
        <View style={{ flex: 1, width: '100%', height: '100%' }}>
          {children}
        </View>
      </View>
    </View>
  );
}

function FinX() {
  const { colors, dark, loaded, wide, isMobileFrame, viewMode, setViewMode } = useFinance();
  const baseTheme = dark ? DarkTheme : DefaultTheme;
  const theme = { ...baseTheme, colors: { ...baseTheme.colors, background: colors.bg, card: colors.surface, text: colors.text, border: colors.line, primary: colors.green } };

  if (!loaded) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}><ActivityIndicator size="large" color={colors.green} /></View>;

  const appView = (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.surface }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NavigationContainer theme={theme} documentTitle={{ formatter: (options, route) => `${route?.name || 'Overview'} · Spenloft` }}>
        <Tab.Navigator
          initialRouteName="Overview"
          tabBar={props => <ResponsiveNavigation {...props} />}
          screenOptions={{
            headerShown: !wide,
            header: () => <MobileHeader />,
            tabBarPosition: wide ? 'top' : 'bottom',
            animation: 'fade',
            sceneStyle: { backgroundColor: colors.bg }
          }}
        >
          <Tab.Screen name="Overview" component={OverviewScreen} />
          <Tab.Screen name="Activity" component={ActivityScreen} />
          <Tab.Screen name="Insights" component={InsightsScreen} />
          <Tab.Screen name="Goals" component={GoalsScreen} />
          <Tab.Screen name="FinX AI" component={AssistantScreen} />
        </Tab.Navigator>
      </NavigationContainer>
      <Overlays />

      {/* Floating button when in desktop mode on web to switch back to mobile frame */}
      {Platform.OS === 'web' && viewMode === 'desktop' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Switch to mobile frame view"
          onPress={() => setViewMode('mobile')}
          style={{
            position: 'absolute',
            bottom: 22,
            right: 22,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 7,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.line,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 24,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            zIndex: 999
          } as any}
        >
          <Ionicons name="phone-portrait-outline" size={16} color={colors.greenText} />
          <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 12, color: colors.greenText }}>Mobile App View</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );

  if (isMobileFrame) {
    return (
      <MobileSimulator dark={dark} colors={colors} setViewMode={setViewMode}>
        {appView}
      </MobileSimulator>
    );
  }

  return appView;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ ...Ionicons.font, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  useEffect(() => { if (Platform.OS === 'web') { const style = document.createElement('style'); style.textContent = 'html,body,#root{height:100%;background:#F7F8FA}body{margin:0;-webkit-font-smoothing:antialiased}*{box-sizing:border-box}::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-thumb{background:#CCD6CF;border-radius:10px}input:focus-visible,button:focus-visible,[role=button]:focus-visible{outline:2px solid #54967C!important;outline-offset:3px}'; document.head.appendChild(style); return () => { style.remove(); }; } }, []);
  if (fontError) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }}><Text style={{ fontSize: 18 }}>Spenloft couldn’t load its display fonts. Please reload to try again.</Text></View>;
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#F7F8FA', alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color="#087B57" /></View>;
  return <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><FinanceProvider><FinX /></FinanceProvider></SafeAreaProvider></GestureHandlerRootView>;
} 
