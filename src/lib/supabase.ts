import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';

// Claves públicas (EXPO_PUBLIC_*): Expo las incrusta en la app al construirla.
// La seguridad real la da RLS en la base de datos, no ocultar esta clave.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

export const cloudEnabled = !!url && !!key;

export const supabase = cloudEnabled
  ? createClient(url!, key!, {
      auth: {
        storage: AsyncStorage, // guarda la sesión en el dispositivo
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web', // al abrir el enlace del email de recuperación, entra con sesión
      },
    })
  : null;
