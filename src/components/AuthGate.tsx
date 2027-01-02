import { useEffect, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  verified: boolean;
}

interface AuthGateProps {
  defaultName: string;
  onlineCount: number;
  connected: boolean;
  room: string;
  initialPendingEmail?: string;
  onAuthenticated: (idToken: string, user: AuthUser) => void;
  onPlayAsGuest: () => void;
}

type AuthStep = 'login' | 'register' | 'verify' | 'reset';

function mapFirebaseAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Er bestaat al een account met dit e-mailadres. Kies "Inloggen".';
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return 'Vul een geldig e-mailadres in.';
    case 'auth/weak-password':
      return 'Kies een sterker wachtwoord van minimaal 6 tekens.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Onjuist e-mailadres of wachtwoord.';
    case 'auth/too-many-requests':
      return 'Te veel pogingen. Wacht even en probeer het opnieuw.';
    case 'auth/operation-not-allowed':
      return 'E-mail/wachtwoord inloggen staat nog uit in je Firebase Console. Zet deze aan bij Authentication → Sign-in method → Email/Password.';
    case 'auth/unauthorized-domain':
      return 'Dit webadres staat nog niet bij Authorized domains in je Firebase Console.';
    case 'auth/invalid-continue-uri':
    case 'auth/unauthorized-continue-uri':
      return 'De terugkeerlink voor de e-mail is niet toegestaan in Firebase. Controleer Authorized domains.';
    case 'auth/popup-closed-by-user':
      return 'Het Google-inlogvenster is gesloten voordat je klaar was.';
    case 'auth/network-request-failed':
      return 'Geen internetverbinding. Controleer je verbinding en probeer het opnieuw.';
    default:
      return code
        ? `Er ging iets mis (${code}). Probeer het opnieuw.`
        : 'Inloggen of registreren is niet gelukt. Probeer het opnieuw.';
  }
}

async function toAuthUserAndToken(user: User): Promise<{ token: string; authUser: AuthUser }> {
  const token = await user.getIdToken(true);
  return {
    token,
    authUser: {
      id: user.uid,
      email: user.email || '',
      name: (user.displayName || user.email?.split('@')[0] || 'Avonturier').slice(0, 18),
      verified: user.emailVerified,
    },
  };
}

export function AuthGate({
  defaultName,
  onlineCount,
  connected,
  room,
  initialPendingEmail = '',
  onAuthenticated,
  onPlayAsGuest,
}: AuthGateProps) {
  const [step, setStep] = useState<AuthStep>(initialPendingEmail ? 'verify' : 'register');
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(initialPendingEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    initialPendingEmail
      ? 'Bevestig eerst je e-mailadres via de link in je mailbox.'
      : ''
  );
  const [guestWarningOpen, setGuestWarningOpen] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resetSentTo, setResetSentTo] = useState('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  const switchStep = (next: AuthStep) => {
    setStep(next);
    setError('');
    setNotice('');
    if (next !== 'reset') setResetSentTo('');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const { token, authUser } = await toAuthUserAndToken(cred.user);
      onAuthenticated(token, authUser);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim().slice(0, 18) || 'Avonturier';

    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Vul een geldig e-mailadres in.');
      return;
    }
    if (password.length < 8) {
      setError('Kies een wachtwoord van minimaal 8 tekens.');
      return;
    }
    if (password !== confirmPassword) {
      setError('De twee wachtwoorden zijn niet hetzelfde.');
      return;
    }

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
      await sendEmailVerification(cred.user);
      setEmail(cleanEmail);
      setResendCooldown(45);
      setNotice('We hebben een bevestigingsmail naar jouw inbox gestuurd! Klik op de link in de e-mail (controleer ook je spam).');
      setStep('verify');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const current = auth.currentUser;
      if (!current) {
        setStep('login');
        setNotice('Log opnieuw in met je e-mailadres en wachtwoord.');
        return;
      }
      await current.reload();
      if (!current.emailVerified) {
        setError('Je e-mailadres is nog niet bevestigd. Klik eerst op de link in je mailbox (check ook spam/ongewenst).');
        return;
      }
      const { token, authUser } = await toAuthUserAndToken(current);
      onAuthenticated(token, authUser);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || busy) return;
    setError('');
    setNotice('');
    setBusy(true);
    try {
      const current = auth.currentUser;
      if (!current) {
        setError('Log eerst opnieuw in om de bevestigingsmail opnieuw te versturen.');
        setStep('login');
        return;
      }
      await sendEmailVerification(current);
      setResendCooldown(45);
      setNotice('Nieuwe bevestigingsmail verstuurd! Controleer je inbox en spammap.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Vul je e-mailadres en wachtwoord in.');
      return;
    }

    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      await cred.user.reload();
      if (!cred.user.emailVerified) {
        setEmail(cleanEmail);
        setStep('verify');
        setNotice('Bevestig eerst je e-mailadres via de link in je mailbox voordat je kunt spelen.');
        return;
      }
      const { token, authUser } = await toAuthUserAndToken(cred.user);
      onAuthenticated(token, authUser);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (busy || (step === 'reset' && resetSentTo && resendCooldown > 0)) return;
    setError('');
    setNotice('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Vul eerst een geldig e-mailadres in om een herstelmail te ontvangen.');
      return;
    }
    setBusy(true);
    try {
      auth.languageCode = 'nl';
      await sendPasswordResetEmail(auth, cleanEmail);
      setEmail(cleanEmail);
      setResetSentTo(cleanEmail);
      setResendCooldown(45);
      setNotice(`Herstelmail verstuurd naar ${cleanEmail}! Controleer ook je spam/ongewenste e-mail.`);
    } catch (err) {
      console.error('Firebase password reset error:', err);
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950/50 via-slate-950/35 to-slate-950/70 p-4 sm:p-6 overflow-y-auto">
      <div className="float-gentle max-w-md w-full rounded-3xl bg-[#10202e]/92 backdrop-blur-md border border-amber-200/30 p-6 sm:p-7 shadow-2xl text-amber-50 my-auto">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Beveiligd met Firebase</span>
          </p>
          <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-extrabold tracking-tight text-amber-50 leading-tight mt-1">
            The Lost Isle
          </h1>
          <p className="text-xs sm:text-sm text-amber-100/85 mt-1.5 leading-relaxed">
            {step === 'register' && 'Maak een account aan en bevestig je e-mailadres om al je voortgang veilig op te slaan.'}
            {step === 'verify' && 'Klik op de bevestigingslink die we naar jouw e-mailadres hebben gestuurd.'}
            {step === 'login' && 'Log in om verder te gaan waar je gebleven was.'}
            {step === 'reset' && 'Vul je e-mailadres in. We sturen je direct een echte link om een nieuw wachtwoord te kiezen.'}
          </p>
        </div>

        {/* Google One-Click Sign-In */}
        {step !== 'verify' && step !== 'reset' && (
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 text-sm font-bold shadow flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Doorgaan met Google</span>
          </button>
        )}

        {step !== 'verify' && step !== 'reset' && (
          <div className="my-3.5 flex items-center gap-3 text-[11px] text-slate-400">
            <span className="h-px flex-1 bg-white/10" />
            <span>of met e-mail &amp; wachtwoord</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>
        )}

        {/* Mode tabs */}
        {step !== 'verify' && step !== 'reset' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/60 border border-white/10">
            <button
              type="button"
              onClick={() => switchStep('register')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                step === 'register'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Account maken
            </button>
            <button
              type="button"
              onClick={() => switchStep('login')}
              className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                step === 'login'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Inloggen
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-400/40 px-3.5 py-2.5 text-xs text-rose-200 text-left leading-relaxed">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3.5 py-2.5 text-xs text-emerald-100 text-left leading-relaxed flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* REGISTER FORM */}
        {step === 'register' && (
          <form onSubmit={handleRegister} className="mt-4 space-y-3 text-left">
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">Spelersnaam</span>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 18))}
                  placeholder="Jouw naam in de game"
                  maxLength={18}
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-3.5 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">E-mailadres</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jij@voorbeeld.nl"
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-3.5 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">Wachtwoord (minimaal 8 tekens)</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kies een sterk wachtwoord"
                  minLength={8}
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-10 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-200 cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">Herhaal wachtwoord</span>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Typ je wachtwoord nog een keer"
                  minLength={8}
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-3.5 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-[var(--font-display)] text-base font-extrabold shadow-lg transition-colors cursor-pointer"
            >
              {busy ? 'Account maken...' : 'Account maken & mail sturen'}
            </button>
          </form>
        )}

        {/* VERIFY EMAIL STEP */}
        {step === 'verify' && (
          <div className="mt-4 space-y-3 text-left">
            <div className="rounded-xl bg-slate-950/65 border border-sky-400/25 px-3.5 py-3 text-xs text-slate-200 leading-relaxed">
              <p>
                Open de mailbox van <strong className="text-sky-300 break-all">{email || 'jouw e-mailadres'}</strong> en klik op de bevestigingslink.
              </p>
              <p className="mt-1.5 text-slate-400">
                Daarna tik je hieronder op <strong>Ik heb bevestigd</strong> om direct te spelen!
              </p>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerified}
              className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-slate-950 font-[var(--font-display)] text-base font-extrabold shadow-lg transition-colors cursor-pointer"
            >
              {busy ? 'Controleren...' : 'Ik heb bevestigd — start spel'}
            </button>

            <div className="flex items-center justify-between gap-2 pt-1 text-xs">
              <button
                type="button"
                onClick={handleResend}
                disabled={resendCooldown > 0 || busy}
                className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 disabled:text-slate-500 font-semibold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{resendCooldown > 0 ? `Opnieuw (${resendCooldown}s)` : 'Stuur opnieuw'}</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await signOut(auth).catch(() => {});
                  switchStep('login');
                }}
                className="text-slate-300 hover:text-white font-semibold cursor-pointer"
              >
                Ander account kiezen
              </button>
            </div>
          </div>
        )}

        {/* LOGIN FORM */}
        {step === 'login' && (
          <form onSubmit={handleLogin} className="mt-4 space-y-3 text-left">
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">E-mailadres</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jij@voorbeeld.nl"
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-3.5 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>

            <label className="block">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-slate-300">Wachtwoord</span>
                <button
                  type="button"
                  onClick={() => switchStep('reset')}
                  className="text-[11px] text-sky-300 hover:text-sky-200 font-semibold cursor-pointer"
                >
                  Wachtwoord vergeten?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Jouw wachtwoord"
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-10 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-200 cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="mt-2 w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-[var(--font-display)] text-base font-extrabold shadow-lg transition-colors cursor-pointer"
            >
              {busy ? 'Inloggen...' : 'Inloggen & Spelen'}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD STEP */}
        {step === 'reset' && (
          <form onSubmit={handleForgotPassword} className="mt-4 space-y-3 text-left">
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-300 mb-1 block">E-mailadres van je account</span>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (resetSentTo) setResetSentTo('');
                  }}
                  placeholder="jij@voorbeeld.nl"
                  required
                  className="w-full rounded-xl bg-slate-900/85 border border-slate-700 pl-9 pr-3.5 py-2.5 text-sm text-amber-50 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
            </label>

            {resetSentTo ? (
              <div className="rounded-xl bg-slate-950/65 border border-sky-400/25 px-3.5 py-2.5 text-xs text-slate-200 leading-relaxed space-y-1">
                <p>
                  Kijk in de inbox én <strong className="text-amber-200">spam / ongewenst</strong> van <strong className="text-sky-300 break-all">{resetSentTo}</strong> (van <span className="text-slate-300">noreply@snappy-infusion-73zd3.firebaseapp.com</span>).
                </p>
                <p className="text-slate-400">
                  Geen mail? Firebase stuurt uit veiligheid <strong>alleen</strong> een mail als dit adres met <em>Account maken (e-mail + wachtwoord)</em> is geregistreerd. Met Google gemaakt? Kies <strong>Doorgaan met Google</strong>.
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-300/85 leading-relaxed">
                Let op: dit werkt alleen voor accounts die met <strong>e-mail &amp; wachtwoord</strong> zijn aangemaakt. Heb je met Google ingelogd? Gebruik dan <strong>Doorgaan met Google</strong>.
              </p>
            )}

            <button
              type="submit"
              disabled={busy || (Boolean(resetSentTo) && resendCooldown > 0)}
              className="mt-1 w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-[var(--font-display)] text-base font-extrabold shadow-lg transition-colors cursor-pointer"
            >
              {busy
                ? 'Versturen...'
                : resetSentTo && resendCooldown > 0
                ? `Opnieuw sturen (${resendCooldown}s)`
                : resetSentTo
                ? 'Stuur herstelmail opnieuw'
                : 'Stuur herstelmail'}
            </button>

            <button
              type="button"
              onClick={() => switchStep('login')}
              className="w-full py-2 text-center text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
            >
              Terug naar inloggen
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => setGuestWarningOpen(true)}
          className="mt-3 w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
        >
          Speel als gast
        </button>

        <PWAInstallButton variant="start" />

        <p className="mt-3 text-center text-[11px] text-slate-300/85">
          {connected ? `${onlineCount} online in ${room}` : 'Met account wordt al je voortgang in de cloud opgeslagen'}
        </p>
      </div>

      {/* GUEST WARNING MODAL */}
      {guestWarningOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
          onClick={() => setGuestWarningOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#10202e] border border-amber-300/45 shadow-2xl p-5 text-left space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-300">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <h3 className="font-[var(--font-display)] text-base font-extrabold text-amber-50">
                  Let op bij spelen als gast
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setGuestWarningOpen(false)}
                aria-label="Sluiten"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Als je als gast speelt, is er een kans dat <strong className="text-amber-300">al je progressie misschien weg is</strong> (bijvoorbeeld als je browsergegevens wist, van telefoon/computer wisselt of de app opnieuw opent).
            </p>
            <p className="text-xs text-emerald-200 leading-relaxed">
              Met een <strong className="text-emerald-300">account</strong> wordt al je voortgang (munten, eilanden, spullen en skins) veilig opgeslagen in Firebase!
            </p>
            <div className="pt-1 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setGuestWarningOpen(false);
                  switchStep('register');
                }}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer transition-colors"
              >
                Maak account (alles opslaan)
              </button>
              <button
                type="button"
                onClick={() => {
                  setGuestWarningOpen(false);
                  onPlayAsGuest();
                }}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
              >
                Toch als gast spelen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
