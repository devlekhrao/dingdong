import { useState, type FormEvent } from 'react';
import { ArrowLeft, ChevronDown, HelpCircle } from 'lucide-react';
import { api, type User } from '../lib/api';
import { DingDongLogo } from './DingDongLogo';
import { HelpCenterView, type HelpTopic } from './HelpCenterView';

interface Props {
  onAuthenticated: (user: User) => void;
}

const TRANSLATIONS = {
  'English (UK)': {
    loginTitle: 'Log in to dingdong',
    registerTitle: 'Create your dingdong account',
    email: 'Mobile number, username or email address',
    password: 'Password',
    login: 'Log in',
    forgot: 'Forgotten password?',
    createAccount: 'Create new account',
    backToLogin: 'Back to Log in',
    next: 'Next',
    signup: 'Sign up',
    from: '© 2026 dingdong from',
    rights: '. All rights reserved.',
  },
  'हिन्दी': {
    loginTitle: 'dingdong में लॉग इन करें',
    registerTitle: 'अपना dingdong खाता बनाएँ',
    email: 'ईमेल पता',
    password: 'पासवर्ड',
    login: 'लॉग इन करें',
    forgot: 'पासवर्ड भूल गए?',
    createAccount: 'नया खाता बनाएँ',
    backToLogin: 'लॉग इन पर वापस जाएँ',
    next: 'आगे बढ़ें',
    signup: 'साइन अप करें',
    from: '© 2026 dingdong',
    rights: ' द्वारा। सर्वाधिकार सुरक्षित।',
  },
  'Español': {
    loginTitle: 'Iniciar sesión en dingdong',
    registerTitle: 'Crea tu cuenta de dingdong',
    email: 'Correo electrónico',
    password: 'Contraseña',
    login: 'Iniciar sesión',
    forgot: '¿Olvidaste tu contraseña?',
    createAccount: 'Crear cuenta nueva',
    backToLogin: 'Volver a iniciar sesión',
    next: 'Siguiente',
    signup: 'Registrarse',
    from: '© 2026 dingdong de',
    rights: '. Todos los derechos reservados.',
  },
  'Français': {
    loginTitle: 'Se connecter à dingdong',
    registerTitle: 'Créer votre compte dingdong',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    login: 'Se connecter',
    forgot: 'Mot de passe oublié ?',
    createAccount: 'Créer un nouveau compte',
    backToLogin: 'Retour à la connexion',
    next: 'Suivant',
    signup: "S'inscrire",
    from: '© 2026 dingdong par',
    rights: '. Tous droits réservés.',
  },
} as const;

type Lang = keyof typeof TRANSLATIONS;

export function AuthView({ onAuthenticated }: Props) {
  const [lang, setLang] = useState<Lang>('English (UK)');
  const t = TRANSLATIONS[lang];
  const [isRegister, setIsRegister] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [birthMonth, setBirthMonth] = useState('January');
  const [birthDay, setBirthDay] = useState('1');
  const [birthYear, setBirthYear] = useState('2000');
  const [username, setUsername] = useState('');
  const [showDobTip, setShowDobTip] = useState(false);
  const [helpTopic, setHelpTopic] = useState<HelpTopic | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/login', {
        email: email.trim(),
        password,
      });
      api.accessToken = res.accessToken;
      api.refreshToken = res.refreshToken;
      onAuthenticated(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<{ user: User; accessToken: string; refreshToken: string }>('/auth/register', {
        email: email.trim(),
        password,
        displayName: username.trim() || displayName.trim(),
      });
      api.accessToken = res.accessToken;
      api.refreshToken = res.refreshToken;
      onAuthenticated(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    height: 60,
    padding: '0 16px',
    borderRadius: 16,
    border: '1px solid #3E4042',
    background: 'rgba(31, 31, 32, 0.2)',
    color: '#F3F4F5',
    fontSize: '0.9375rem',
    fontWeight: 500,
    width: '100%',
    boxSizing: 'border-box',
    outline: 'none',
  };

  if (helpTopic) {
    return <HelpCenterView initialTopic={helpTopic} onBack={() => setHelpTopic(null)} />;
  }

  if (isRegister) {
    return (
      <div style={{ minHeight: '100vh', background: '#18191a', color: '#f5f5f5', display: 'flex', flexDirection: 'column', padding: '28px 36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 32 }}>
          <button
            type="button"
            aria-label="Back to login"
            onClick={() => { setIsRegister(false); setError(null); }}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              color: '#f5f5f5',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
              {t.registerTitle}
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: '#a8a8a8' }}>
              Sign up to share moments, go live, and message friends.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleRegisterSubmit}
          style={{ width: '100%', maxWidth: 960, margin: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}
        >

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 36, alignItems: 'start' }}>
            {/* Left Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label htmlFor="reg-email" style={{ fontSize: 14, fontWeight: 600 }}>Mobile number or email address</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Mobile number or email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
              <div style={{ fontSize: 12, color: '#a8a8a8', marginTop: -4 }}>
                You may receive notifications from us.{' '}
                <a href="#contact-info" onClick={(e) => { e.preventDefault(); setHelpTopic('contact-info'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>
                  Learn why we ask for your contact information
                </a>
              </div>

              <label htmlFor="reg-password" style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Password</label>
              <input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                style={inputStyle}
              />

              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                <label style={{ fontSize: 14, fontWeight: 600 }}>Date of birth</label>
                <div
                  onMouseEnter={() => setShowDobTip(true)}
                  onMouseLeave={() => setShowDobTip(false)}
                  style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer', color: '#a8a8a8' }}
                >
                  <HelpCircle size={16} />
                </div>
                {showDobTip && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 26,
                      left: 0,
                      right: 0,
                      zIndex: 30,
                      background: '#26282b',
                      border: '1px solid #363636',
                      borderRadius: 12,
                      padding: '14px 16px',
                      fontSize: 13,
                      lineHeight: 1.45,
                      color: '#e4e6eb',
                      boxShadow: '0 12px 32px rgba(0,0,0,0.55)',
                    }}
                  >
                    Providing your date of birth improves the features and ads that you see and helps to keep the dingdong community safe. You can find your date of birth in your account settings.{' '}
                    <a href="#privacy" onClick={(e) => { e.preventDefault(); setHelpTopic('privacy'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>
                      Learn more about how we use your info in our Privacy Policy.
                    </a>
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                {[
                  { id: 'dob-day', label: 'Day', value: birthDay, onChange: setBirthDay, options: Array.from({ length: 31 }, (_, i) => String(i + 1)) },
                  { id: 'dob-month', label: 'Month', value: birthMonth, onChange: setBirthMonth, options: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] },
                  { id: 'dob-year', label: 'Year', value: birthYear, onChange: setBirthYear, options: Array.from({ length: 80 }, (_, i) => String(2020 - i)) },
                ].map((sel) => (
                  <div key={sel.id} style={{ position: 'relative' }}>
                    <select
                      id={sel.id}
                      aria-label={sel.label}
                      value={sel.value}
                      onChange={(e) => sel.onChange(e.target.value)}
                      style={{ ...inputStyle, appearance: 'none', paddingRight: 36, cursor: 'pointer' }}
                    >
                      {sel.options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      color="#a8a8a8"
                      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label htmlFor="reg-name" style={{ fontSize: 14, fontWeight: 600 }}>Name</label>
              <input
                id="reg-name"
                name="name"
                autoComplete="name"
                placeholder="Full name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                style={inputStyle}
              />

              <label htmlFor="reg-username" style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Username</label>
              <input
                id="reg-username"
                name="username"
                autoComplete="username"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={inputStyle}
              />

              <div style={{ fontSize: 12, color: '#a8a8a8', lineHeight: 1.5, marginTop: 6, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  People who use our service may have uploaded your contact information to dingdong.{' '}
                  <a href="#learn-more" onClick={(e) => { e.preventDefault(); setHelpTopic('learn-more'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>Learn more</a>.
                </div>
                <div>
                  By tapping Submit, you agree to create an account and to dingdong's{' '}
                  <a href="#terms" onClick={(e) => { e.preventDefault(); setHelpTopic('terms'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>Terms</a>,{' '}
                  <a href="#privacy" onClick={(e) => { e.preventDefault(); setHelpTopic('privacy'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>Privacy Policy</a> and{' '}
                  <a href="#cookies" onClick={(e) => { e.preventDefault(); setHelpTopic('cookies'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>Cookies Policy</a>.
                </div>
                <div>
                  The <a href="#privacy" onClick={(e) => { e.preventDefault(); setHelpTopic('privacy'); }} style={{ color: '#0095f6', textDecoration: 'none' }}>Privacy Policy</a> describes the ways in which we can use the information that we collect when you create an account. For example, we use this information to provide, personalise and improve our products, including ads.
                </div>
              </div>

              {error && <div style={{ color: '#ed4956', fontSize: 13, textAlign: 'center' }}>{error}</div>}

              <button
                type="submit"
                disabled={loading}
                style={{
                  marginTop: 8,
                  height: 44,
                  borderRadius: 22,
                  border: 'none',
                  background: '#0064e0',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  cursor: 'pointer',
                }}
              >
                {loading ? 'Please wait...' : 'Submit'}
              </button>

              <button
                type="button"
                onClick={() => { setIsRegister(false); setError(null); }}
                style={{
                  height: 44,
                  borderRadius: 22,
                  border: 'none',
                  background: '#26282b',
                  color: '#f5f5f5',
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  cursor: 'pointer',
                }}
              >
                I already have an account
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: '#0c1014',
        color: '#f5f5f5',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1.45fr 1fr',
        }}
      >
      {/* Left Showcase Panel */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '28px 40px 40px',
          borderRight: '1px solid #262626',
        }}
      >
        <div>
          <DingDongLogo size={46} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 32 }}>
          <h1 style={{ margin: 0, fontSize: 36, fontWeight: 800, lineHeight: 1.2, maxWidth: 460, letterSpacing: -0.8 }}>
            Ring in. Hang out.{' '}
            <span style={{ color: '#0095f6' }}>Live in real time.</span>
          </h1>

          {/* Vibrant Layered 3D-style Hero Visual */}
          <div style={{ position: 'relative', width: 380, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Ambient Glow */}
            <div
              style={{
                position: 'absolute',
                width: 260,
                height: 260,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0,149,246,0.28) 0%, rgba(255,42,85,0.16) 50%, transparent 75%)',
                filter: 'blur(24px)',
              }}
            />

            {/* Left Tilted Card */}
            <div
              style={{
                position: 'absolute',
                left: 24,
                width: 150,
                height: 225,
                borderRadius: 22,
                background: 'linear-gradient(145deg, #ff2a55 0%, #9b5de5 100%)',
                transform: 'rotate(-11deg) translateY(10px)',
                border: '2px solid rgba(255,255,255,0.2)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.55)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}
            >
              <div style={{ width: '70%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.45)', marginBottom: 6 }} />
              <div style={{ width: '45%', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.25)' }} />
            </div>

            {/* Right Tilted Card */}
            <div
              style={{
                position: 'absolute',
                right: 24,
                width: 150,
                height: 225,
                borderRadius: 22,
                background: 'linear-gradient(145deg, #0095f6 0%, #00d4ff 100%)',
                transform: 'rotate(11deg) translateY(10px)',
                border: '2px solid rgba(255,255,255,0.2)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.55)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
              <div style={{ width: '100%', height: 26, borderRadius: 13, background: 'rgba(0,0,0,0.25)' }} />
            </div>

            {/* Center Glassmorphic Live Card */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 185,
                height: 265,
                borderRadius: 24,
                background: 'linear-gradient(180deg, rgba(30,41,59,0.92) 0%, rgba(15,23,42,0.96) 100%)',
                backdropFilter: 'blur(12px)',
                border: '2px solid rgba(255,255,255,0.22)',
                boxShadow: '0 28px 56px rgba(0,0,0,0.75)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, fontWeight: 800, color: '#fff', background: '#ff2a55', padding: '3px 8px', borderRadius: 999 }}>
                  ● LIVE
                </span>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>1.2k</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <DingDongLogo size={58} showText={false} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ flex: 1, height: 28, borderRadius: 14, border: '1px solid rgba(255,255,255,0.25)', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#ff2a55', display: 'grid', placeItems: 'center', fontSize: 13 }}>
                  ♥
                </div>
              </div>
            </div>
          </div>
        </div>

        <div />
      </div>

      {/* Right Auth Form Panel */}
      <div style={{ display: 'grid', placeItems: 'center', padding: '40px 48px', background: '#18191a' }}>
        <div style={{ width: '100%', maxWidth: 460, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <form
            onSubmit={handleLogin}
            style={{
              padding: 0,
              border: 'none',
              background: 'transparent',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <h2 style={{ margin: '0 0 6px', fontSize: 17, fontWeight: 600, textAlign: 'left' }}>
              {t.loginTitle}
            </h2>

            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
              aria-label={t.email}
              placeholder={t.email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
            />
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-label={t.password}
              placeholder={t.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />

            {error && <div style={{ color: '#ed4956', fontSize: 13, textAlign: 'center' }}>{error}</div>}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 4,
                height: 44,
                borderRadius: 9999,
                border: 'none',
                background: '#0064e0',
                color: '#fff',
                fontWeight: 600,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              {loading ? 'Please wait...' : t.login}
            </button>

            <div style={{ textAlign: 'center', marginTop: 4 }}>
              <a href="#forgot" onClick={(e) => { e.preventDefault(); setHelpTopic('forgot'); }} style={{ color: '#f5f5f5', fontSize: 14, fontWeight: 500, textDecoration: 'none' }}>
                {t.forgot}
              </a>
            </div>
          </form>

          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setError(null);
            }}
            style={{
              marginTop: 20,
              height: 44,
              borderRadius: 22,
              border: '1px solid #4BA9FE',
              background: 'rgba(31, 31, 32, 0.2)',
              color: '#4BA9FE',
              fontWeight: 600,
              fontSize: '0.9375rem',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            {t.createAccount}
          </button>
        </div>
      </div>

      </div>

      {/* Bottom Centered Instagram-style Footer */}
      <footer
        style={{
          borderTop: '1px solid #262626',
          background: '#0c1014',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          fontSize: 12,
          color: '#737373',
          padding: '20px 24px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, pointerEvents: 'auto' }}>
          <a href="https://buildingit.in" target="_blank" rel="noreferrer" style={{ color: '#737373', textDecoration: 'none' }}>
            BuildingIt
          </a>
          {[
            { label: 'About', topic: 'learn-more' as HelpTopic },
            { label: 'Blog', topic: 'learn-more' as HelpTopic },
            { label: 'Jobs', topic: 'learn-more' as HelpTopic },
            { label: 'Help', topic: 'contact-info' as HelpTopic },
            { label: 'API', topic: 'terms' as HelpTopic },
            { label: 'Privacy', topic: 'privacy' as HelpTopic },
            { label: 'Terms', topic: 'terms' as HelpTopic },
            { label: 'Locations', topic: 'cookies' as HelpTopic },
            { label: 'Contact', topic: 'contact-info' as HelpTopic },
          ].map((item) => (
            <a
              key={item.label}
              href={`#${item.label.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                setHelpTopic(item.topic);
              }}
              style={{ color: '#737373', textDecoration: 'none' }}
            >
              {item.label}
            </a>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, pointerEvents: 'auto' }}>
          <select
            id="language-select"
            name="language"
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            style={{ background: 'transparent', border: 'none', color: '#8e8e8e', fontSize: 12, cursor: 'pointer', outline: 'none' }}
          >
            {(Object.keys(TRANSLATIONS) as Lang[]).map((l) => (
              <option key={l} value={l} style={{ background: '#121212', color: '#f5f5f5' }}>
                {l}
              </option>
            ))}
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{t.from}</span>
            <img
              src="/buildingit-logo.png"
              alt="buildingit"
              style={{ height: 20, objectFit: 'contain', filter: 'brightness(0) invert(0.82)' }}
            />
            <span>{t.rights}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
