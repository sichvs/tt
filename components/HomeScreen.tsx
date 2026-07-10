"use client"

import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Play,
  Server,
  Settings,
  Users,
  Volume2,
  Monitor,
  Bell,
  Globe,
  LogOut,
  Coins,
  Activity,
} from "lucide-react"
import { FaDiscord, FaYoutube, FaInstagram } from "react-icons/fa6"
import { BR, PT, EU } from "country-flag-icons/react/3x2"

/* ----------------------------- data ----------------------------- */

type CountryCode = "BR" | "PT" | "EU"

type Country = {
  code: CountryCode
  name: string
  Flag: (props: { className?: string; title?: string }) => React.ReactElement
  count: number
}

const COUNTRIES: Country[] = [
  { code: "BR", name: "Brasil", Flag: BR, count: 4 },
  { code: "PT", name: "Portugal", Flag: PT, count: 2 },
  { code: "EU", name: "Europa", Flag: EU, count: 2 },
]

type ServerItem = {
  id: string
  code: CountryCode
  name: string
  ping: number
  players: number
}

const PINGS: Record<CountryCode, number[]> = {
  BR: [12, 24, 38, 47],
  PT: [58, 72],
  EU: [86, 110],
}

function buildServers(code: CountryCode): ServerItem[] {
  const country = COUNTRIES.find((c) => c.code === code)!
  return Array.from({ length: country.count }, (_, i) => ({
    id: `${code}-${i + 1}`,
    code,
    name: `SERVIDOR #${i + 1}`,
    ping: PINGS[code][i] ?? 60,
    players: 0,
  }))
}

/* ----------------------------- helpers ----------------------------- */

function SignalBars({ ping }: { ping: number }) {
  const strength = ping < 40 ? 4 : ping < 70 ? 3 : ping < 100 ? 2 : 1
  return (
    <div className="flex items-end gap-[3px]" aria-hidden="true">
      {[1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className="w-[3px] rounded-full transition-colors"
          style={{
            height: `${bar * 3 + 4}px`,
            backgroundColor:
              bar <= strength ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.16)",
          }}
        />
      ))}
    </div>
  )
}

/* ----------------------------- shared background ----------------------------- */

function AppBackground({ characters = false }: { characters?: boolean }) {
  return (
    <>
      <div className="absolute inset-0 bg-background" />

      {/* characters art (home only) */}
      {characters && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[8%] bg-contain bg-bottom bg-no-repeat opacity-[0.6] mix-blend-luminosity"
          style={{
            backgroundImage: "url(/characters.png)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 30%, black 82%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 30%, black 82%, transparent 100%)",
          }}
        />
      )}

      {/* smoke only at the bottom */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-cover bg-bottom bg-no-repeat"
        style={{ backgroundImage: "url(/smoke-bottom.png)", opacity: 0.75 }}
      />

      {/* darken top + bottom for gradient depth */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 10%, transparent 45%, rgba(20,21,26,0.55) 100%)",
        }}
      />
    </>
  )
}

/* ----------------------------- overlay shell ----------------------------- */

function Overlay({
  children,
  onClose,
  eyebrow,
  title,
  action,
  characters,
}: {
  children: React.ReactNode
  onClose: () => void
  eyebrow: string
  title: string
  action?: React.ReactNode
  characters?: boolean
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 34, mass: 0.9 }}
    >
      <AppBackground characters={characters} />

      <motion.div
        className="relative flex h-full flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ delay: 0.1, duration: 0.3 }}
      >
        <header className="flex items-center justify-between gap-4 px-8 pt-6 md:px-12 md:pt-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onClose}
              aria-label="Voltar"
              className="group flex size-11 items-center justify-center rounded-xl border border-white/20 bg-white/[0.04] backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/10 active:scale-95"
            >
              <ArrowLeft className="size-[18px] text-white/80 transition-transform group-hover:-translate-x-0.5" />
            </button>
            <div className="flex flex-col">
              <span className="text-[11px] font-medium uppercase tracking-[0.4em] text-white/40">
                {eyebrow}
              </span>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white">
                {title}
              </h2>
            </div>
          </div>
          {action}
        </header>
        <div className="min-h-0 flex-1">{children}</div>
      </motion.div>
    </motion.div>
  )
}

/* ----------------------------- settings menu ----------------------------- */

const SETTINGS_ITEMS = [
  { icon: Volume2, label: "Áudio", value: "80%" },
  { icon: Monitor, label: "Gráficos", value: "Alto" },
  { icon: Bell, label: "Notificações", value: "Ativado" },
  { icon: Globe, label: "Idioma", value: "Português" },
]

function SettingsMenu({ onClose }: { onClose: () => void }) {
  return (
    <Overlay eyebrow="Sistema" title="Configurações" onClose={onClose}>
      <div className="mx-auto grid h-full w-full max-w-4xl grid-cols-1 content-start gap-3 overflow-y-auto px-8 py-8 sm:grid-cols-2 md:px-12">
        {SETTINGS_ITEMS.map((item, i) => (
          <motion.button
            key={item.label}
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14 + i * 0.05 }}
            className="flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.04] px-5 py-4 text-left backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/[0.08]"
          >
            <span className="flex items-center gap-4">
              <span className="flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                <item.icon className="size-[18px] text-white/70" />
              </span>
              <span className="text-[15px] font-medium text-white/90">{item.label}</span>
            </span>
            <span className="text-sm text-white/40">{item.value}</span>
          </motion.button>
        ))}

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 + SETTINGS_ITEMS.length * 0.05 }}
          className="flex items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-4 text-white/80 backdrop-blur-md transition-all hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-200 sm:col-span-2"
        >
          <LogOut className="size-[18px]" />
          <span className="text-[15px] font-medium">Sair da conta</span>
        </motion.button>
      </div>
    </Overlay>
  )
}

/* ----------------------------- country picker ----------------------------- */

function CountryPicker({
  country,
  onChange,
}: {
  country: CountryCode
  onChange: (c: CountryCode) => void
}) {
  const [open, setOpen] = useState(false)
  const active = COUNTRIES.find((c) => c.code === country)!

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Escolher servidor"
        aria-expanded={open}
        className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/[0.04] py-2.5 pl-3 pr-3.5 backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/10 active:scale-95"
      >
        <active.Flag className="h-4 w-6 overflow-hidden rounded-[3px] ring-1 ring-white/20" />
        <span className="font-display text-sm font-semibold tracking-wide text-white/90">
          {active.name}
        </span>
        <ChevronDown
          className={`size-4 text-white/50 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <button
              type="button"
              aria-hidden
              tabIndex={-1}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-10 cursor-default"
            />
            <motion.ul
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-white/15 bg-[#1a1b20]/85 p-1.5 backdrop-blur-2xl"
            >
              {COUNTRIES.map((c) => (
                <li key={c.code}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(c.code)
                      setOpen(false)
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      c.code === country
                        ? "bg-white/15 text-white"
                        : "text-white/80 hover:bg-white/10"
                    }`}
                  >
                    <c.Flag className="h-4 w-6 overflow-hidden rounded-[3px] ring-1 ring-white/20" />
                    <span className="flex-1 text-sm font-medium">{c.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] tabular-nums text-white/50">
                      {c.count}
                    </span>
                  </button>
                </li>
              ))}
            </motion.ul>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ----------------------------- servers menu ----------------------------- */

function ServerCard({
  server,
  index,
  active,
  onSelect,
}: {
  server: ServerItem
  index: number
  active: boolean
  onSelect: () => void
}) {
  return (
    <motion.button
      type="button"
      layout
      onClick={onSelect}
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: index * 0.06, type: "spring", stiffness: 320, damping: 28 }}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-xl border px-5 py-4 text-left backdrop-blur-md transition-all ${
        active
          ? "border-white/60"
          : "border-white/12 hover:border-white/45"
      }`}
    >
      {/* glass gradient background */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity ${
          active
            ? "bg-gradient-to-br from-white/[0.16] via-white/[0.06] to-transparent"
            : "bg-gradient-to-br from-white/[0.08] via-white/[0.025] to-transparent group-hover:from-white/[0.13]"
        }`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-white/70 opacity-0 transition-opacity"
        style={{ opacity: active ? 1 : 0 }}
      />

      <div className="relative flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="font-display text-lg font-bold leading-none tracking-[0.12em] text-white">
          {server.name}
        </span>
        <span className="flex items-center gap-4 text-xs text-white/45">
          <span className="flex items-center gap-1.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            Online
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" />
            <span className="tabular-nums">{server.players}</span> jogadores
          </span>
        </span>
      </div>

      <div className="relative flex flex-col items-end gap-1.5">
        <SignalBars ping={server.ping} />
        <span className="font-display text-xs font-semibold tabular-nums text-white/70">
          {server.ping}
          <span className="text-[10px] text-white/40"> ms</span>
        </span>
      </div>

      <span
        className={`relative flex size-9 shrink-0 items-center justify-center rounded-lg border transition-all ${
          active
            ? "border-white/60 bg-white/20"
            : "border-white/12 bg-white/[0.04] group-hover:border-white/50 group-hover:bg-white/15"
        }`}
      >
        <ChevronRight className="size-4 text-white/70 transition-transform group-hover:translate-x-0.5" />
      </span>
    </motion.button>
  )
}

function ActivityChart({ seed }: { seed: number }) {
  // illustrative 24h occupancy curve (real data will come from an API later)
  const points = useMemo(() => {
    const n = 24
    return Array.from({ length: n }, (_, i) => {
      const base = Math.sin((i / n) * Math.PI * 2 - 1.4) * 0.5 + 0.5
      const jitter = (Math.sin(i * 12.9898 + seed) * 43758.5453) % 1
      return Math.max(0.08, Math.min(1, base * 0.85 + Math.abs(jitter) * 0.15))
    })
  }, [seed])

  const W = 100
  const H = 40
  const step = W / (points.length - 1)
  const line = points.map((p, i) => `${i * step},${(1 - p) * H}`).join(" ")
  const area = `0,${H} ${line} ${W},${H}`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-24 w-full">
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#chartFill)" />
      <polyline
        points={line}
        fill="none"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth={0.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/8 py-2.5 last:border-0">
      <span className="text-xs uppercase tracking-[0.2em] text-white/40">{label}</span>
      <span className="font-display text-sm font-semibold tabular-nums text-white">{value}</span>
    </div>
  )
}

function ServerInfoPanel({
  region,
  count,
  totalPlayers,
  avgPing,
  seed,
}: {
  region: string
  count: number
  totalPlayers: number
  avgPing: number
  seed: number
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/12 backdrop-blur-md">
      {/* characters art background, gray + low opacity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-[0.14] grayscale"
        style={{ backgroundImage: "url(/characters.png)" }}
      />
      {/* glass gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.1] via-white/[0.03] to-transparent"
      />

      <div className="relative flex flex-col gap-4 p-5">
        <div className="flex items-center gap-2">
          <Globe className="size-4 text-white/60" />
          <span className="text-xs uppercase tracking-[0.28em] text-white/50">{region}</span>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
              Atividade (24h)
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-emerald-300/80">
              <Activity className="size-3.5" />
              ao vivo
            </span>
          </div>
          <ActivityChart seed={seed} />
        </div>

        <div>
          <InfoRow label="Servidores" value={`${count} online`} />
          <InfoRow label="Jogadores" value={totalPlayers.toLocaleString("pt-BR")} />
          <InfoRow label="Ping médio" value={`${avgPing} ms`} />
        </div>
      </div>
    </div>
  )
}

function ServersMenu({
  onClose,
  selectedId,
  onSelect,
}: {
  onClose: () => void
  selectedId: string | null
  onSelect: (s: ServerItem) => void
}) {
  const [country, setCountry] = useState<CountryCode>("BR")
  const servers = useMemo(() => buildServers(country), [country])
  const active = COUNTRIES.find((c) => c.code === country)!

  const totalPlayers = servers.reduce((sum, s) => sum + s.players, 0)
  const avgPing = Math.round(servers.reduce((sum, s) => sum + s.ping, 0) / servers.length)

  return (
    <Overlay
      eyebrow="Conexão"
      title="Servidores"
      onClose={onClose}
      characters
      action={<CountryPicker country={country} onChange={setCountry} />}
    >
      <div className="mx-auto h-full w-full max-w-5xl overflow-y-auto px-8 pb-10 pt-6 md:px-12">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          {/* left: server cards stacked */}
          <AnimatePresence mode="popLayout">
            <motion.div
              key={country}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3"
            >
              {servers.map((s, i) => (
                <ServerCard
                  key={s.id}
                  server={s}
                  index={i}
                  active={selectedId === s.id}
                  onSelect={() => {
                    onSelect(s)
                    onClose()
                  }}
                />
              ))}
            </motion.div>
          </AnimatePresence>

          {/* right: info + activity chart */}
          <motion.div
            key={`panel-${country}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ServerInfoPanel
              region={active.name}
              count={active.count}
              totalPlayers={totalPlayers}
              avgPing={avgPing}
              seed={country.charCodeAt(0)}
            />
          </motion.div>
        </div>
      </div>
    </Overlay>
  )
}

/* ----------------------------- profile ----------------------------- */

function ProfileCard() {
  const [seed, setSeed] = useState<string | null>(null)
  const [uid, setUid] = useState<string | null>(null)

  useEffect(() => {
    const s = Math.random().toString(36).slice(2, 10)
    setSeed(s)
    setUid(String(Math.floor(100000000 + Math.random() * 899999999)))
  }, [])

  const avatar = seed
    ? `https://api.dicebear.com/9.x/shapes/svg?seed=${seed}&backgroundColor=transparent`
    : null

  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2.5 backdrop-blur-md">
      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-white/5">
        {avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar || "/placeholder.svg"}
            alt="Avatar do perfil"
            className="size-full object-cover"
            crossOrigin="anonymous"
          />
        ) : (
          <div className="size-full animate-pulse bg-white/10" />
        )}
      </div>
      <div className="flex min-w-[8.5rem] flex-col leading-tight">
        <span className="font-display text-sm font-semibold tracking-wide text-white">
          Jogador
        </span>
        <span className="mt-0.5 flex items-baseline gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.2em] text-white/35">UID</span>
          <span className="font-mono text-xs tabular-nums text-white/70">
            {uid ? `#${uid}` : "········"}
          </span>
        </span>
      </div>
    </div>
  )
}

/* ----------------------------- social rail ----------------------------- */

const SOCIALS = [
  { icon: FaDiscord, label: "Discord" },
  { icon: FaYoutube, label: "YouTube" },
  { icon: FaInstagram, label: "Instagram" },
]

function SocialRail() {
  return (
    <div className="absolute bottom-8 left-6 z-10 flex flex-col gap-2.5 md:bottom-12 md:left-10">
      {SOCIALS.map((s) => (
        <a
          key={s.label}
          href="#"
          aria-label={s.label}
          className="group flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] opacity-55 backdrop-blur-md transition-all hover:opacity-100 hover:border-white/50 hover:bg-white/10 active:scale-95"
        >
          <s.icon className="size-[18px] text-white/80" />
        </a>
      ))}
    </div>
  )
}

/* ----------------------------- brand logo ----------------------------- */

function BrandLogo() {
  return (
    <div className="pointer-events-none flex flex-col items-center text-center">
      <span className="font-display text-sm font-medium uppercase tracking-[0.85em] text-white/70 md:text-base">
        Cidade
      </span>
      <span className="font-display text-6xl font-black uppercase leading-none tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] md:text-8xl">
        Break
      </span>
      <span className="mt-3 text-[11px] font-medium uppercase tracking-[0.5em] text-white/40">
        Online
      </span>
    </div>
  )
}

/* ----------------------------- glass button ----------------------------- */

function GlassButton({
  icon: Icon,
  label,
  sublabel,
  primary,
  onClick,
}: {
  icon: typeof Play
  label: string
  sublabel?: string
  primary?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-60 items-center gap-3 rounded-xl border px-5 py-3.5 backdrop-blur-md transition-all active:scale-[0.97] ${
        primary
          ? "border-white/60 bg-white/[0.14] hover:bg-white/20"
          : "border-white/20 bg-white/[0.04] hover:border-white/45 hover:bg-white/[0.09]"
      }`}
    >
      <Icon
        className={`size-5 transition-transform group-hover:scale-110 ${
          primary ? "text-white" : "text-white/70"
        }`}
      />
      <span className="flex min-w-0 flex-col text-left">
        {sublabel && (
          <span className="text-[10px] uppercase tracking-[0.25em] text-white/40">
            {sublabel}
          </span>
        )}
        <span
          className={`truncate font-display text-sm font-semibold uppercase tracking-[0.14em] ${
            primary ? "text-white" : "text-white/85"
          }`}
        >
          {label}
        </span>
      </span>
      <ChevronRight
        className={`ml-auto size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
          primary ? "text-white/80" : "text-white/40"
        }`}
      />
    </button>
  )
}

/* ----------------------------- home screen ----------------------------- */

type View = "home" | "settings" | "servers"

export default function HomeScreen() {
  const [view, setView] = useState<View>("home")
  const [selected, setSelected] = useState<ServerItem | null>(null)

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-background text-white select-none">
      <AppBackground characters />

      {/* top-left: settings */}
      <button
        type="button"
        onClick={() => setView("settings")}
        aria-label="Abrir configurações"
        className="absolute left-6 top-6 z-10 flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] opacity-45 backdrop-blur-md transition-all hover:opacity-100 hover:border-white/50 hover:bg-white/10 active:scale-95 md:left-10 md:top-9"
      >
        <Settings className="size-5 text-white/80" />
      </button>

      {/* top-right: coins + profile */}
      <div className="absolute right-6 top-6 z-10 flex items-stretch gap-3 md:right-10 md:top-9">
        <button
          type="button"
          className="hidden items-center gap-2 self-stretch rounded-xl border border-white/20 bg-white/[0.04] px-4 backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/10 active:scale-95 sm:flex"
        >
          <Coins className="size-4 text-white/80" />
          <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
            Recarga
          </span>
        </button>
        <ProfileCard />
      </div>

      {/* center: brand logo */}
      <div className="absolute inset-0 z-[5] flex items-center justify-center pb-24">
        <BrandLogo />
      </div>

      {/* social rail */}
      <SocialRail />

      {/* bottom-right: action buttons */}
      <div className="absolute bottom-8 right-6 z-10 flex flex-col items-end gap-3 md:bottom-12 md:right-10">
        <span className="flex items-center gap-2 pr-1 text-[11px] font-medium text-white/40">
          <ChevronRight className="size-3" />
          Versão mais recente instalada
        </span>
        <GlassButton icon={Play} label="Jogar" primary onClick={() => {}} />
        <GlassButton
          icon={Server}
          label={selected ? selected.name : "Servidores"}
          sublabel={selected ? "Selecionado" : undefined}
          onClick={() => setView("servers")}
        />
      </div>

      {/* overlays */}
      <AnimatePresence>
        {view === "settings" && <SettingsMenu key="settings" onClose={() => setView("home")} />}
        {view === "servers" && (
          <ServersMenu
            key="servers"
            onClose={() => setView("home")}
            selectedId={selected?.id ?? null}
            onSelect={setSelected}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
