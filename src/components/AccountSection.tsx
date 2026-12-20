import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '../lib/AppContext';
import { cloudEnabled } from '../lib/supabase';
import { useColors } from '../lib/useTheme';
import { Button } from './Button';

/** Cuenta en la nube: entrar / crear cuenta / salir, con estado de sincronización. */
export default function AccountSection() {
  const { user, syncStatus, signIn, signUp, signOut, changePassword } = useApp();
  const c = useColors();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');

  if (!cloudEnabled) return null;

  const run = async (fn: typeof signIn, creating: boolean) => {
    setBusy(true);
    setMsg('');
    const err = await fn(email.trim(), pw);
    setBusy(false);
    if (err === 'CONFIRM_EMAIL') setMsg('Cuenta creada. Revisa tu email y confirma el enlace; luego pulsa "Entrar".');
    else if (err) setMsg(err);
    else if (!creating) setPw('');
  };

  const st = StyleSheet.create({
    section: { fontSize: 14, fontWeight: '800', color: c.gray, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginTop: 28 },
    note: { fontSize: 13, color: c.gray, marginTop: 6, lineHeight: 18 },
    input: { backgroundColor: c.card, color: c.text, borderRadius: 14, padding: 12, marginTop: 8, borderWidth: 1, borderColor: c.gray + '55' },
    row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  });
  const statusTxt = { off: '', syncing: '⏳ Sincronizando…', ok: '✅ Guardado en la nube', error: '⚠️ Error al sincronizar (se reintentará)' }[syncStatus];

  return (
    <View>
      <Text style={st.section}>☁️ Cuenta / Account</Text>
      {user ? (
        <>
          <Text style={st.note}>{user.email}</Text>
          {statusTxt ? <Text style={st.note}>{statusTxt}</Text> : null}
          <TextInput style={st.input} value={newPw} onChangeText={setNewPw} placeholder="nueva contraseña (mín. 6)" placeholderTextColor={c.gray}
            secureTextEntry autoCapitalize="none" />
          {pwMsg ? <Text style={[st.note, { color: c.blueDark, fontWeight: '800' }]}>{pwMsg}</Text> : null}
          <View style={{ marginTop: 10 }}>
            <Button label="Cambiar contraseña" small disabled={newPw.length < 6}
              onPress={async () => { const e = await changePassword(newPw); setPwMsg(e ?? '✅ Contraseña cambiada'); if (!e) setNewPw(''); }} />
          </View>
          <View style={{ marginTop: 10 }}>
            <Button label="Cerrar sesión" onPress={signOut} outline small />
          </View>
        </>
      ) : (
        <>
          <Text style={st.note}>Entra para guardar tu progreso en la nube y usarlo en varios dispositivos.</Text>
          <TextInput style={st.input} value={email} onChangeText={setEmail} placeholder="email" placeholderTextColor={c.gray}
            autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
          <TextInput style={st.input} value={pw} onChangeText={setPw} placeholder="contraseña (mín. 6)" placeholderTextColor={c.gray}
            secureTextEntry autoCapitalize="none" />
          {msg ? <Text style={[st.note, { color: c.blueDark, fontWeight: '800' }]}>{msg}</Text> : null}
          <View style={st.row}>
            <Button label="Entrar" onPress={() => run(signIn, false)} small disabled={busy || !email || pw.length < 6} />
            <Button label="Crear cuenta" onPress={() => run(signUp, true)} outline small disabled={busy || !email || pw.length < 6} />
          </View>
        </>
      )}
    </View>
  );
}
