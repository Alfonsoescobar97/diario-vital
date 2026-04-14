import { useState, useEffect, useMemo, useCallback } from 'react'

/* ════════════════════════════════════════════════════
   DATA
   ════════════════════════════════════════════════════ */

const QUOTES = [
  { text: "El único modo de hacer un gran trabajo es amar lo que haces.", author: "Steve Jobs" },
  { text: "No cuentes los días, haz que los días cuenten.", author: "Muhammad Ali" },
  { text: "La disciplina es el puente entre las metas y los logros.", author: "Jim Rohn" },
  { text: "Tu cuerpo puede soportar casi todo. Es tu mente la que tienes que convencer.", author: "Anónimo" },
  { text: "Cada mañana nacemos de nuevo. Lo que hacemos hoy es lo que más importa.", author: "Buda" },
  { text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", author: "Robert Collier" },
  { text: "Haz hoy lo que otros no quieren, vive mañana lo que otros no pueden.", author: "Anónimo" },
  { text: "No se trata de ser el mejor, se trata de ser mejor que ayer.", author: "Anónimo" },
  { text: "La constancia es la virtud por la que todas las demás dan su fruto.", author: "Arturo Graf" },
  { text: "Siembra un acto y cosecharás un hábito. Siembra un hábito y cosecharás un carácter.", author: "Charles Reade" },
  { text: "El bienestar no es un destino, es un modo de viajar.", author: "Anónimo" },
  { text: "Cuida tu cuerpo, es el único lugar que tienes para vivir.", author: "Jim Rohn" },
  { text: "Un viaje de mil kilómetros comienza con un solo paso.", author: "Lao Tse" },
  { text: "La mejor inversión que puedes hacer es en ti mismo.", author: "Warren Buffett" },
  { text: "Lo que haces todos los días importa más que lo que haces de vez en cuando.", author: "Gretchen Rubin" },
  { text: "No esperes el momento perfecto. Toma el momento y hazlo perfecto.", author: "Anónimo" },
  { text: "La felicidad no es algo hecho. Viene de tus propias acciones.", author: "Dalai Lama" },
  { text: "Eres lo que haces repetidamente. La excelencia no es un acto, es un hábito.", author: "Aristóteles" },
  { text: "El dolor que sientes hoy será la fuerza que sentirás mañana.", author: "Anónimo" },
  { text: "Convierte tus heridas en sabiduría.", author: "Oprah Winfrey" },
  { text: "La vida es un 10% lo que te pasa y un 90% cómo reaccionas.", author: "Charles Swindoll" },
  { text: "Sé el cambio que quieres ver en el mundo.", author: "Mahatma Gandhi" },
  { text: "Todo lo que siempre has querido está al otro lado del miedo.", author: "George Addair" },
  { text: "No hay atajos para ningún lugar que valga la pena ir.", author: "Beverly Sills" },
  { text: "La gratitud convierte lo que tenemos en suficiente.", author: "Melody Beattie" },
  { text: "Pequeños pasos cada día llevan a grandes cambios.", author: "Anónimo" },
  { text: "Hoy es un buen día para tener un buen día.", author: "Anónimo" },
  { text: "Lo que resistes, persiste. Lo que aceptas, se transforma.", author: "Carl Jung" },
  { text: "La mente es todo. En lo que piensas, te conviertes.", author: "Buda" },
  { text: "Nunca es demasiado tarde para ser lo que podrías haber sido.", author: "George Eliot" },
  { text: "La mejor hora para plantar un árbol fue hace 20 años. La segunda mejor hora es ahora.", author: "Proverbio chino" },
]

const CHALLENGES = [
  "Haz 10 minutos de meditación hoy",
  "Llama a alguien que quieres y no has hablado en semanas",
  "Toma 3 litros de agua hoy",
  "Escribe una carta de agradecimiento a alguien",
  "Sal a caminar 20 minutos sin celular",
  "Haz algo amable por un desconocido",
  "Lee 20 páginas de un libro",
  "No uses redes sociales por 3 horas",
  "Estira tu cuerpo por 15 minutos",
  "Escribe 3 cosas que te gustan de ti mismo/a",
  "Cocina algo nuevo y saludable",
  "Haz tu cama apenas te levantes",
  "Escucha un podcast inspirador",
  "Organiza un espacio de tu casa",
  "Haz 5 minutos de respiración profunda",
  "Practica decir 'no' a algo que no te sirve",
  "Pasa 30 minutos en la naturaleza",
  "Escribe tus 3 prioridades del mes",
  "Desconéctate 1 hora antes de dormir",
  "Haz 20 sentadillas y 10 flexiones",
]

const MOODS = ["😫", "😔", "😐", "🙂", "😄"]
const ENERGY = ["🥱", "😩", "😶", "💪", "⚡"]

/* ════════════════════════════════════════════════════
   STORAGE — localStorage wrapper
   ════════════════════════════════════════════════════ */

const STORAGE_KEY = 'diario_vital_data'

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) { console.error('Save error', e) }
}

/* ════════════════════════════════════════════════════
   HELPERS
   ════════════════════════════════════════════════════ */

const todayStr = () => new Date().toISOString().slice(0, 10)
const dayOfYear = (d = new Date()) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000)
const avgNum = (arr) => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : '—'

/* ════════════════════════════════════════════════════
   MAIN APP
   ════════════════════════════════════════════════════ */

export default function App() {
  const [screen, setScreen] = useState('loading')
  const [profile, setProfile] = useState(null)
  const [entries, setEntries] = useState({})
  const [todayEntry, setTodayEntry] = useState(null)
  const [journalMode, setJournalMode] = useState(null)

  // Modo nocturno automático: oscuro entre 20:00 y 06:00
  useEffect(() => {
    const applyTheme = () => {
      const hour = new Date().getHours()
      const isNight = hour >= 20 || hour < 6
      document.documentElement.classList.toggle('dark', isNight)
    }
    applyTheme()
    const interval = setInterval(applyTheme, 60000) // revisa cada minuto
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const data = loadData()
    if (data) {
      setProfile(data.profile || null)
      setEntries(data.entries || {})
      setTodayEntry((data.entries || {})[todayStr()] || null)
      setScreen(data.profile ? 'home' : 'onboarding')
    } else {
      setScreen('onboarding')
    }
  }, [])

  const persist = useCallback((p, e) => {
    saveData({ profile: p, entries: e })
  }, [])

  const handleSaveProfile = (p) => {
    setProfile(p)
    persist(p, entries)
    setScreen('home')
  }

  const handleSaveEntry = (entry) => {
    const date = todayStr()
    const merged = { ...(entries[date] || {}), ...entry }
    const newEntries = { ...entries, [date]: merged }
    setEntries(newEntries)
    setTodayEntry(merged)
    persist(profile, newEntries)
    setScreen('home')
  }

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY)
    setProfile(null)
    setEntries({})
    setTodayEntry(null)
    setScreen('onboarding')
  }

  if (screen === 'loading') return <LoadingScreen />
  if (screen === 'onboarding') return <Onboarding onSave={handleSaveProfile} />
  if (screen === 'journal') return <JournalScreen mode={journalMode} existing={todayEntry} onSave={handleSaveEntry} onBack={() => setScreen('home')} />
  if (screen === 'history') return <HistoryScreen entries={entries} onBack={() => setScreen('home')} />
  if (screen === 'reports') return <ReportsScreen entries={entries} onBack={() => setScreen('home')} />
  if (screen === 'profile') return <ProfileScreen profile={profile} entries={entries} onSave={handleSaveProfile} onBack={() => setScreen('home')} onReset={handleReset} />

  return (
    <HomeScreen
      profile={profile}
      todayEntry={todayEntry}
      entries={entries}
      onStartJournal={(mode) => { setJournalMode(mode); setScreen('journal') }}
      onNav={setScreen}
    />
  )
}

/* ════════════════════════════════════════════════════
   LOADING SCREEN
   ════════════════════════════════════════════════════ */

function LoadingScreen() {
  return (
    <div className="screen-center">
      <div style={{ fontSize: 48, animation: 'pulse 1.5s infinite' }}>📓</div>
      <p className="text-muted" style={{ marginTop: 16 }}>Cargando tu diario...</p>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   ONBOARDING
   ════════════════════════════════════════════════════ */

function Onboarding({ onSave }) {
  const [name, setName] = useState('')

  const handleSubmit = () => {
    if (name.trim()) onSave({ name: name.trim(), createdAt: todayStr() })
  }

  return (
    <div className="screen-center" style={{ padding: 24 }}>
      <div className="fade-in" style={{ textAlign: 'center', maxWidth: 380 }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>📓</div>
        <h1 className="heading-xl">Diario Vital</h1>
        <p className="text-muted" style={{ marginTop: 8, marginBottom: 40, lineHeight: 1.6 }}>
          Tu ritual diario de bienestar y crecimiento personal
        </p>
        <input
          className="input"
          placeholder="¿Cómo te llamas?"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />
        <button
          className="btn-primary"
          style={{ marginTop: 16, width: '100%', opacity: name.trim() ? 1 : 0.4 }}
          disabled={!name.trim()}
          onClick={handleSubmit}
        >
          Comenzar mi diario
        </button>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   HOME SCREEN
   ════════════════════════════════════════════════════ */

function HomeScreen({ profile, todayEntry, entries, onStartJournal, onNav }) {
  const doy = dayOfYear()
  const quote = QUOTES[doy % QUOTES.length]
  const hasAM = todayEntry?.am
  const hasPM = todayEntry?.pm

  const streak = useMemo(() => {
    let s = 0
    let d = new Date()
    while (true) {
      const ds = d.toISOString().slice(0, 10)
      if (entries[ds]?.am || entries[ds]?.pm) { s++; d.setDate(d.getDate() - 1) }
      else break
    }
    return s
  }, [entries])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div className="fade-in" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <p className="text-muted text-sm" style={{ marginBottom: 2 }}>{greeting}</p>
            <h1 className="heading-lg">{profile.name} ✨</h1>
          </div>
          <button className="btn-icon" onClick={() => onNav('profile')}>
            <div className="avatar">{profile.name[0].toUpperCase()}</div>
          </button>
        </div>

        {/* Quote */}
        <div className="quote-card fade-in fade-in-d1">
          <div style={{ fontSize: 28, marginBottom: 8 }}>💫</div>
          <p className="quote-text">"{quote.text}"</p>
          <p className="quote-author">— {quote.author}</p>
        </div>

        {/* Streak */}
        {streak > 0 && (
          <div className="streak-badge fade-in fade-in-d2">
            🔥 {streak} {streak === 1 ? 'día' : 'días'} consecutivos
          </div>
        )}

        {/* Journal buttons */}
        <div className="fade-in fade-in-d3" style={{ marginTop: 24 }}>
          <h3 className="section-title" style={{ marginBottom: 12 }}>Ritual del día</h3>

          <button className={`journal-btn ${hasAM ? 'journal-btn--done' : ''}`} onClick={() => onStartJournal('am')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>🌅</span>
              <div style={{ textAlign: 'left' }}>
                <div className="journal-btn__title">Ritual Matutino</div>
                <div className="journal-btn__sub">{hasAM ? '✓ Completado' : 'Gratitud, intención y chequeo'}</div>
              </div>
            </div>
            <span style={{ fontSize: 20, color: hasAM ? 'var(--success)' : 'var(--text-tertiary)' }}>{hasAM ? '✓' : '→'}</span>
          </button>

          <button className={`journal-btn ${hasPM ? 'journal-btn--done' : ''}`} style={{ marginTop: 10 }} onClick={() => onStartJournal('pm')}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>🌙</span>
              <div style={{ textAlign: 'left' }}>
                <div className="journal-btn__title">Ritual Nocturno</div>
                <div className="journal-btn__sub">{hasPM ? '✓ Completado' : 'Reflexión, hábitos y cierre'}</div>
              </div>
            </div>
            <span style={{ fontSize: 20, color: hasPM ? 'var(--success)' : 'var(--text-tertiary)' }}>{hasPM ? '✓' : '→'}</span>
          </button>
        </div>

        {/* Today stats */}
        {todayEntry?.am && (
          <div className="fade-in fade-in-d4" style={{ marginTop: 24 }}>
            <h3 className="section-title" style={{ marginBottom: 12 }}>Hoy</h3>
            <div style={{ display: 'flex', gap: 10 }}>
              <MiniStat icon={MOODS[todayEntry.am.mood - 1]} label="Ánimo" val={todayEntry.am.mood} />
              <MiniStat icon={ENERGY[todayEntry.am.energy - 1]} label="Energía" val={todayEntry.am.energy} />
              <MiniStat icon="😴" label="Sueño" val={`${todayEntry.am.sleep}h`} />
            </div>
          </div>
        )}

        {/* Nav */}
        <div className="fade-in fade-in-d5" style={{ display: 'flex', gap: 10, marginTop: 28, paddingBottom: 32 }}>
          <button className="nav-btn" onClick={() => onNav('history')}>📅 Historial</button>
          <button className="nav-btn" onClick={() => onNav('reports')}>📊 Reportes</button>
        </div>
      </div>
    </div>
  )
}

function MiniStat({ icon, label, val }) {
  return (
    <div className="mini-stat">
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div className="text-muted" style={{ fontSize: 11, marginTop: 2 }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-heading)' }}>{val}</div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   JOURNAL SCREEN
   ════════════════════════════════════════════════════ */

function JournalScreen({ mode, existing, onSave, onBack }) {
  const isAM = mode === 'am'
  const doy = dayOfYear()
  const showChallenge = isAM && doy % 2 === 0
  const challenge = CHALLENGES[Math.floor(doy / 2) % CHALLENGES.length]

  const defaultAM = { sleep: 7, mood: 3, energy: 3, grateful: ['', '', ''], great: '', affirmation: '' }
  const defaultPM = { amazing: ['', '', ''], better: '', ateBad: false, trained: false }

  const [step, setStep] = useState(0)
  const [data, setData] = useState(isAM ? (existing?.am || defaultAM) : (existing?.pm || defaultPM))

  const update = (k, v) => setData(prev => ({ ...prev, [k]: v }))
  const updateArr = (k, i, v) => setData(prev => { const a = [...prev[k]]; a[i] = v; return { ...prev, [k]: a } })

  const amSteps = [
    () => (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <h2 className="question-title">😴 ¿Cuántas horas dormiste?</h2>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, margin: '32px 0 8px' }}>
          <button className="round-btn" onClick={() => update('sleep', Math.max(0, data.sleep - 0.5))}>−</button>
          <span style={{ fontSize: 52, fontWeight: 800, fontFamily: 'var(--font-heading)', minWidth: 80 }}>{data.sleep}</span>
          <button className="round-btn" onClick={() => update('sleep', Math.min(14, data.sleep + 0.5))}>+</button>
        </div>
        <p className="text-muted text-sm">horas</p>
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">¿Cómo te sientes de ánimo?</h2>
        <FaceSelector faces={MOODS} value={data.mood} onChange={v => update('mood', v)} labels={['Muy mal', 'Mal', 'Normal', 'Bien', 'Muy bien']} />
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">¿Qué tan lleno/a de energía estás?</h2>
        <FaceSelector faces={ENERGY} value={data.energy} onChange={v => update('energy', v)} labels={['Agotado', 'Cansado', 'Normal', 'Energético', 'Imparable']} />
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">🙏 Estoy agradecido/a por...</h2>
        <p className="text-muted text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>Escribe 3 cosas, grandes o pequeñas</p>
        {[0, 1, 2].map(i => (
          <input key={i} className="input" style={{ marginBottom: 10 }} placeholder={`${i + 1}.`} value={data.grateful[i]} onChange={e => updateArr('grateful', i, e.target.value)} />
        ))}
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">🎯 ¿Qué haría genial este día?</h2>
        <p className="text-muted text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>Una intención clara para hoy</p>
        <textarea className="textarea" placeholder="Hoy sería un gran día si..." value={data.great} onChange={e => update('great', e.target.value)} />
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">💪 Afirmación diaria</h2>
        <p className="text-muted text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>Algo positivo sobre ti</p>
        <textarea className="textarea" placeholder="Yo soy..." value={data.affirmation} onChange={e => update('affirmation', e.target.value)} />
      </div>
    ),
    ...(showChallenge ? [() => (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <h2 className="question-title">🏆 Desafío del día</h2>
        <div className="challenge-card">
          <span style={{ fontSize: 36 }}>⚡</span>
          <p style={{ fontSize: 18, fontWeight: 600, fontFamily: 'var(--font-heading)', margin: '14px 0 6px' }}>{challenge}</p>
          <p className="text-muted text-sm">¡Acepta el desafío y crece un poco más hoy!</p>
        </div>
      </div>
    )] : []),
  ]

  const pmSteps = [
    () => (
      <div className="fade-in">
        <h2 className="question-title">✨ 3 cosas increíbles que pasaron hoy</h2>
        <p className="text-muted text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>Celebra lo bueno del día</p>
        {[0, 1, 2].map(i => (
          <input key={i} className="input" style={{ marginBottom: 10 }} placeholder={`${i + 1}.`} value={data.amazing[i]} onChange={e => updateArr('amazing', i, e.target.value)} />
        ))}
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">🔄 ¿Cómo podría haber hecho hoy aún mejor?</h2>
        <p className="text-muted text-sm" style={{ textAlign: 'center', marginBottom: 20 }}>Sin juicio, solo aprendizaje</p>
        <textarea className="textarea" placeholder="Podría haber..." value={data.better} onChange={e => update('better', e.target.value)} />
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">🍎 ¿Cómo me alimenté hoy?</h2>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 28 }}>
          <ToggleCard active={data.ateBad === false} icon="🥗" label="Bien" onClick={() => update('ateBad', false)} />
          <ToggleCard active={data.ateBad === true} icon="🍔" label="Mal" onClick={() => update('ateBad', true)} />
        </div>
      </div>
    ),
    () => (
      <div className="fade-in">
        <h2 className="question-title">🏋️ ¿Entrené hoy?</h2>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 28 }}>
          <ToggleCard active={data.trained === true} icon="💪" label="Sí" onClick={() => update('trained', true)} />
          <ToggleCard active={data.trained === false} icon="🛋️" label="No" onClick={() => update('trained', false)} />
        </div>
      </div>
    ),
  ]

  const steps = isAM ? amSteps : pmSteps
  const isLast = step === steps.length - 1

  return (
    <div className="page">
      <div className="container">
        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <button className="btn-back" onClick={onBack}>← Volver</button>
          <span className="text-muted text-sm">{step + 1} / {steps.length}</span>
        </div>

        {/* Progress */}
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>

        {/* Mode badge */}
        <div className={`mode-badge ${isAM ? 'mode-badge--am' : 'mode-badge--pm'}`}>
          {isAM ? '🌅 Ritual Matutino' : '🌙 Ritual Nocturno'}
        </div>

        {/* Step */}
        <div style={{ minHeight: 260, marginTop: 28 }}>
          {steps[step]()}
        </div>

        {/* Nav */}
        <div style={{ display: 'flex', gap: 12, marginTop: 32, paddingBottom: 32 }}>
          {step > 0 && <button className="btn-secondary" onClick={() => setStep(step - 1)}>Anterior</button>}
          <button
            className="btn-primary"
            style={{ flex: 1 }}
            onClick={() => {
              if (isLast) {
                onSave({ [mode]: { ...data, completedAt: new Date().toISOString() } })
              } else {
                setStep(step + 1)
              }
            }}
          >
            {isLast ? '✓ Guardar' : 'Siguiente →'}
          </button>
        </div>
      </div>
    </div>
  )
}

function FaceSelector({ faces, value, onChange, labels }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
      {faces.map((f, i) => (
        <button
          key={i}
          onClick={() => onChange(i + 1)}
          className={`face-btn ${value === i + 1 ? 'face-btn--active' : ''}`}
        >
          <span style={{ fontSize: 34 }}>{f}</span>
          {labels && <span style={{ fontSize: 10, marginTop: 4, color: value === i + 1 ? 'var(--accent-dark)' : 'var(--text-tertiary)' }}>{labels[i]}</span>}
        </button>
      ))}
    </div>
  )
}

function ToggleCard({ active, icon, label, onClick }) {
  return (
    <button onClick={onClick} className={`toggle-card ${active ? 'toggle-card--active' : ''}`}>
      <div style={{ fontSize: 40 }}>{icon}</div>
      <div style={{ marginTop: 10, fontWeight: 600, fontSize: 16, fontFamily: 'var(--font-heading)' }}>{label}</div>
    </button>
  )
}

/* ════════════════════════════════════════════════════
   HISTORY SCREEN
   ════════════════════════════════════════════════════ */

function HistoryScreen({ entries, onBack }) {
  const dates = Object.keys(entries).sort().reverse()

  return (
    <div className="page">
      <div className="container">
        <button className="btn-back" onClick={onBack}>← Volver</button>
        <h1 className="heading-lg" style={{ marginTop: 16 }}>📅 Historial</h1>

        {dates.length === 0 && (
          <p className="text-muted" style={{ marginTop: 40, textAlign: 'center' }}>
            Aún no hay entradas. ¡Comienza tu primer ritual!
          </p>
        )}

        <div style={{ marginTop: 16, paddingBottom: 32 }}>
          {dates.map((date, idx) => {
            const e = entries[date]
            const d = new Date(date + 'T12:00:00')
            const dayName = d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })
            return (
              <div key={date} className="history-card fade-in" style={{ animationDelay: `${idx * 0.03}s` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-heading)', fontSize: 14, textTransform: 'capitalize' }}>{dayName}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {e.am && <span className="tag tag--am">AM ✓</span>}
                    {e.pm && <span className="tag tag--pm">PM ✓</span>}
                  </div>
                </div>
                {e.am && (
                  <div style={{ display: 'flex', gap: 14, marginTop: 10, alignItems: 'center' }}>
                    <span title="Ánimo">{MOODS[e.am.mood - 1]}</span>
                    <span title="Energía">{ENERGY[e.am.energy - 1]}</span>
                    <span className="text-muted text-sm">😴 {e.am.sleep}h</span>
                    {e.pm && !e.pm.ateBad && <span title="Buena alimentación">🥗</span>}
                    {e.pm && e.pm.ateBad && <span title="Mala alimentación">🍔</span>}
                    {e.pm && e.pm.trained && <span title="Entrenó">💪</span>}
                  </div>
                )}
                {/* Show gratitudes if available */}
                {e.am?.grateful?.some(g => g) && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
                    <p className="text-muted" style={{ fontSize: 11, marginBottom: 4 }}>Agradecido/a por:</p>
                    {e.am.grateful.filter(g => g).map((g, i) => (
                      <p key={i} style={{ fontSize: 13, margin: '2px 0', color: 'var(--text-secondary)' }}>• {g}</p>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   REPORTS SCREEN
   ════════════════════════════════════════════════════ */

function ReportsScreen({ entries, onBack }) {
  const [tab, setTab] = useState('week')
  const dates = Object.keys(entries).sort()

  const now = new Date()
  const cutoff = new Date(now)
  if (tab === 'week') cutoff.setDate(now.getDate() - 7)
  else cutoff.setDate(now.getDate() - 30)
  const cutoffStr = cutoff.toISOString().slice(0, 10)

  const filtered = dates.filter(d => d >= cutoffStr)
  const amEntries = filtered.map(d => entries[d]).filter(e => e.am)
  const pmEntries = filtered.map(d => entries[d]).filter(e => e.pm)

  const avgMood = avgNum(amEntries.map(e => e.am.mood))
  const avgEnergy = avgNum(amEntries.map(e => e.am.energy))
  const avgSleep = avgNum(amEntries.map(e => e.am.sleep))
  const trainDays = pmEntries.filter(e => e.pm.trained).length
  const ateWellDays = pmEntries.filter(e => !e.pm.ateBad).length

  // Chart data
  const chartData = filtered.slice(-7).map(d => ({
    date: d,
    mood: entries[d]?.am?.mood || 0,
    energy: entries[d]?.am?.energy || 0,
    sleep: entries[d]?.am?.sleep || 0,
  }))

  // Correlations
  const correlations = useMemo(() => {
    const c = []
    const sortedAll = Object.keys(entries).sort()

    if (amEntries.length >= 3) {
      const lowSleep = amEntries.filter(e => e.am.sleep < 6)
      const highSleep = amEntries.filter(e => e.am.sleep >= 7)
      if (lowSleep.length >= 2 && highSleep.length >= 2) {
        const lo = avgNum(lowSleep.map(e => e.am.mood))
        const hi = avgNum(highSleep.map(e => e.am.mood))
        if (hi - lo > 0.3) c.push({ icon: '😴→😄', text: `Cuando duermes 7+ horas, tu ánimo promedio es ${hi} vs ${lo} cuando duermes menos de 6h.` })
      }

      const lowE = amEntries.filter(e => e.am.energy <= 2)
      const highE = amEntries.filter(e => e.am.energy >= 4)
      if (lowE.length >= 2 && highE.length >= 2) {
        const loS = avgNum(lowE.map(e => e.am.sleep))
        const hiS = avgNum(highE.map(e => e.am.sleep))
        if (hiS - loS > 0.3) c.push({ icon: '😴→⚡', text: `Los días con más energía dormiste en promedio ${hiS}h vs ${loS}h en días de baja energía.` })
      }
    }

    if (pmEntries.length >= 3) {
      // Training → mood next day
      const trainedDays = filtered.filter(d => entries[d]?.pm?.trained)
      const notTrainedDays = filtered.filter(d => entries[d]?.pm && !entries[d].pm.trained)
      const moodAfterTrain = [], moodAfterNoTrain = []

      trainedDays.forEach(d => {
        const idx = sortedAll.indexOf(d)
        if (idx >= 0 && idx < sortedAll.length - 1) {
          const next = entries[sortedAll[idx + 1]]
          if (next?.am) moodAfterTrain.push(next.am.mood)
        }
      })
      notTrainedDays.forEach(d => {
        const idx = sortedAll.indexOf(d)
        if (idx >= 0 && idx < sortedAll.length - 1) {
          const next = entries[sortedAll[idx + 1]]
          if (next?.am) moodAfterNoTrain.push(next.am.mood)
        }
      })

      if (moodAfterTrain.length >= 2 && moodAfterNoTrain.length >= 2) {
        const mt = avgNum(moodAfterTrain), mn = avgNum(moodAfterNoTrain)
        if (mt - mn > 0.3) c.push({ icon: '💪→😄', text: `Después de entrenar, tu ánimo al día siguiente es ${mt} vs ${mn} cuando no entrenas.` })
      }

      // Eating → energy next day
      const ateWell = filtered.filter(d => entries[d]?.pm && !entries[d].pm.ateBad)
      const ateBad = filtered.filter(d => entries[d]?.pm?.ateBad)
      const eAfterWell = [], eAfterBad = []

      ateWell.forEach(d => {
        const idx = sortedAll.indexOf(d)
        if (idx >= 0 && idx < sortedAll.length - 1) {
          const next = entries[sortedAll[idx + 1]]
          if (next?.am) eAfterWell.push(next.am.energy)
        }
      })
      ateBad.forEach(d => {
        const idx = sortedAll.indexOf(d)
        if (idx >= 0 && idx < sortedAll.length - 1) {
          const next = entries[sortedAll[idx + 1]]
          if (next?.am) eAfterBad.push(next.am.energy)
        }
      })

      if (eAfterWell.length >= 2 && eAfterBad.length >= 2) {
        const ew = avgNum(eAfterWell), eb = avgNum(eAfterBad)
        if (ew - eb > 0.3) c.push({ icon: '🥗→⚡', text: `Comer bien se asocia con más energía al día siguiente: ${ew} vs ${eb} cuando comes mal.` })
      }
    }

    if (c.length === 0 && Object.keys(entries).length < 5) {
      c.push({ icon: '📊', text: 'Sigue registrando tu diario. Con 5+ días podré encontrar patrones y correlaciones útiles para ti.' })
    }

    return c
  }, [entries, filtered, amEntries, pmEntries])

  return (
    <div className="page">
      <div className="container">
        <button className="btn-back" onClick={onBack}>← Volver</button>
        <h1 className="heading-lg" style={{ marginTop: 16 }}>📊 Reportes</h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginTop: 16, marginBottom: 24 }}>
          <button className={`tab-btn ${tab === 'week' ? 'tab-btn--active' : ''}`} onClick={() => setTab('week')}>Semanal</button>
          <button className={`tab-btn ${tab === 'month' ? 'tab-btn--active' : ''}`} onClick={() => setTab('month')}>Mensual</button>
        </div>

        {/* Summary */}
        <div className="grid-3">
          <SummaryCard icon="😊" label="Ánimo prom." value={avgMood} />
          <SummaryCard icon="⚡" label="Energía prom." value={avgEnergy} />
          <SummaryCard icon="😴" label="Sueño prom." value={avgSleep + 'h'} />
        </div>
        <div className="grid-2" style={{ marginTop: 10 }}>
          <SummaryCard icon="💪" label="Días de ejercicio" value={`${trainDays}/${pmEntries.length}`} />
          <SummaryCard icon="🥗" label="Buena alimentación" value={`${ateWellDays}/${pmEntries.length}`} />
        </div>

        {/* Chart */}
        {chartData.length > 1 && (
          <div style={{ marginTop: 24 }}>
            <h3 className="section-title">Tendencia (últimos 7 días)</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110, marginTop: 14, padding: '0 4px' }}>
              {chartData.map((d, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 76 }}>
                    <div className="bar bar--mood" style={{ height: (d.mood / 5) * 76 }} title={`Ánimo: ${d.mood}`} />
                    <div className="bar bar--energy" style={{ height: (d.energy / 5) * 76 }} title={`Energía: ${d.energy}`} />
                  </div>
                  <span className="text-muted" style={{ fontSize: 9 }}>{d.date.slice(8)}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 10 }}>
              <span className="text-muted text-sm"><span className="legend-dot legend-dot--mood" />Ánimo</span>
              <span className="text-muted text-sm"><span className="legend-dot legend-dot--energy" />Energía</span>
            </div>
          </div>
        )}

        {/* Correlations */}
        <div style={{ marginTop: 24, paddingBottom: 32 }}>
          <h3 className="section-title">🔍 Correlaciones e insights</h3>
          {correlations.map((c, i) => (
            <div key={i} className="correlation-card fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <span style={{ fontSize: 24, flexShrink: 0 }}>{c.icon}</span>
              <p style={{ fontSize: 13, lineHeight: 1.6, margin: 0, color: 'var(--text-secondary)' }}>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SummaryCard({ icon, label, value }) {
  return (
    <div className="summary-card">
      <div style={{ fontSize: 20 }}>{icon}</div>
      <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{value}</div>
      <div className="text-muted" style={{ fontSize: 10, lineHeight: 1.2 }}>{label}</div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   PROFILE SCREEN
   ════════════════════════════════════════════════════ */

function ProfileScreen({ profile, entries, onSave, onBack, onReset }) {
  const [name, setName] = useState(profile.name)
  const totalDays = Object.keys(entries).length
  const totalAM = Object.values(entries).filter(e => e.am).length
  const totalPM = Object.values(entries).filter(e => e.pm).length

  return (
    <div className="page">
      <div className="container">
        <button className="btn-back" onClick={onBack}>← Volver</button>

        <div className="fade-in" style={{ textAlign: 'center', marginTop: 28 }}>
          <div className="avatar avatar--lg">{profile.name[0].toUpperCase()}</div>
          <h1 className="heading-lg" style={{ marginTop: 14 }}>{profile.name}</h1>
          <p className="text-muted text-sm">Miembro desde {profile.createdAt}</p>
        </div>

        <div className="grid-3" style={{ marginTop: 24 }}>
          <SummaryCard icon="📅" label="Días registrados" value={totalDays} />
          <SummaryCard icon="🌅" label="Mañanas" value={totalAM} />
          <SummaryCard icon="🌙" label="Noches" value={totalPM} />
        </div>

        <div style={{ marginTop: 36 }}>
          <h3 className="section-title">Editar nombre</h3>
          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input className="input" style={{ flex: 1 }} value={name} onChange={e => setName(e.target.value)} />
            <button className="btn-primary" onClick={() => onSave({ ...profile, name: name.trim() })}>Guardar</button>
          </div>
        </div>

        <button
          className="btn-danger"
          style={{ marginTop: 48, width: '100%' }}
          onClick={() => { if (confirm('¿Estás seguro? Se borrarán todos tus datos.')) onReset() }}
        >
          Borrar todos mis datos
        </button>
      </div>
    </div>
  )
}
