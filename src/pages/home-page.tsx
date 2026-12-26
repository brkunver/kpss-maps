import {
  ArrowDown,
  CircleHelp,
  Crosshair,
  Flag,
  Layers,
  MousePointerClick,
  Route,
  TextCursorInput,
  Trophy,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { GameCard } from "../components/game-card"
import { HelpDialog } from "../components/help-dialog"
import { Logo } from "../components/logo"
import { MapArt } from "../components/map-art"
import { ScoreChart } from "../components/score-chart"
import { ScoreTabs } from "../components/score-tabs"
import { GAME_INFO, GAME_MODES, MAX_LOCATE_TOTAL_SCORE } from "../lib/game-config"
import { formatNumber } from "../lib/format"
import { scoreForDistance } from "../lib/geo"

const NAV_ITEMS = [
  { id: "oyunlar", label: "Oyunlar" },
  { id: "puanlama", label: "Puanlama" },
  { id: "skorlar", label: "Skorların" },
]

const CHART_VALUES = [0, 50, 100, 200, 400, 800]

const SCORING_FACTS = [
  {
    icon: Route,
    title: "Mesafe arttıkça puan azalır",
    text: "Tahminin ilin merkezine ne kadar yakınsa o kadar yüksek puan alırsın. 0 km tam 1000 puandır; il sınırları içinde kalırsan +50 bonus kazanırsın.",
  },
  {
    icon: Layers,
    title: "81 il, tek turda",
    text: "Her turda 81 ilin tamamı rastgele sırayla, yalnızca bir kez sorulur. Aynı il iki kez gelmez.",
  },
  {
    icon: Trophy,
    title: "Tur sonunda tek toplam",
    text: "Soruların puanları tur boyunca birikir; sonuç ekranında toplam puanın ve başarın hesaplanır.",
  },
]

const COMPASS_TICKS = Array.from({ length: 72 }, (_, index) => index * 5)

function scrollToSection(id: string) {
  const target = document.getElementById(id)

  if (!target) {
    return
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
}

function CompassRing({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <circle cx="200" cy="200" r="196" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      <circle
        cx="200"
        cy="200"
        r="164"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1"
        strokeDasharray="2 7"
        className="compass-ring__spin"
      />
      <circle cx="200" cy="200" r="124" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
      {COMPASS_TICKS.map((degrees, index) => {
        const major = index % 6 === 0
        const angle = (degrees * Math.PI) / 180
        const innerRadius = major ? 180 : 188

        return (
          <line
            key={degrees}
            x1={200 + Math.sin(angle) * innerRadius}
            y1={200 - Math.cos(angle) * innerRadius}
            x2={200 + Math.sin(angle) * 196}
            y2={200 - Math.cos(angle) * 196}
            stroke="currentColor"
            strokeOpacity={major ? "0.55" : "0.22"}
            strokeWidth={major ? 1.5 : 1}
          />
        )
      })}
      <text x="200" y="27" textAnchor="middle" className="compass-ring__label">
        K
      </text>
      <text x="381" y="204.5" textAnchor="middle" className="compass-ring__label">
        D
      </text>
      <text x="200" y="382" textAnchor="middle" className="compass-ring__label">
        G
      </text>
      <text x="19" y="204.5" textAnchor="middle" className="compass-ring__label">
        B
      </text>
    </svg>
  )
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__dots" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow eyebrow--light">
            <span className="eyebrow__num">TR</span>
            Türkiye coğrafya oyunları · 81 il
          </p>
          <h1 id="hero-title" className="hero__title">
            Türkiye&apos;yi <span className="hero__title-accent">karış karış</span> keşfet.
          </h1>
          <p className="hero__lead">
            Üç farklı oyunla 81 ili öğren: boş haritada yerini tahmin et, sınırından tanı ya da adını yaz. Her turda
            yeni bir keşif, her cevapta biraz daha keskin bir pusula.
          </p>
          <div className="hero__actions">
            <button type="button" className="btn btn--primary btn--large" onClick={() => scrollToSection("oyunlar")}>
              Oynamaya başla
              <ArrowDown size={19} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn--outline-light btn--large"
              onClick={() => scrollToSection("skorlar")}
            >
              Skorlarına bak
            </button>
          </div>
          <dl className="hero__stats">
            <div className="hero__stat">
              <dt>Oyun modu</dt>
              <dd>3</dd>
            </div>
            <div className="hero__stat">
              <dt>İl</dt>
              <dd>81</dd>
            </div>
            <div className="hero__stat">
              <dt>Maksimum puan</dt>
              <dd>{formatNumber(MAX_LOCATE_TOTAL_SCORE)}</dd>
            </div>
          </dl>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <CompassRing className="hero__ring" />
          <div className="hero__chart">
            <div className="hero__chart-bar">
              <span>Pusula · Türkiye</span>
              <span>39°56′K · 32°51′D</span>
            </div>
            <MapArt variant="hero" />
            <div className="hero__chart-foot">
              <span className="hero__legend">
                <i className="hero__legend-dot hero__legend-dot--coral" />
                Konum
              </span>
              <span className="hero__legend">
                <i className="hero__legend-dot hero__legend-dot--sun" />
                Sınır
              </span>
              <span className="hero__legend">
                <i className="hero__legend-dot hero__legend-dot--teal" />
                İsim
              </span>
            </div>
          </div>
          <div className="hero__chip hero__chip--route">
            <span className="hero__chip-icon">
              <Route size={17} />
            </span>
            <span className="hero__chip-text">
              <small>İstanbul → Ankara</small>
              <strong>379 km</strong>
            </span>
          </div>
          <div className="hero__chip hero__chip--live">
            <span className="hero__pulse" />
            81 il · tek harita
          </div>
        </div>
      </div>
    </section>
  )
}

function GamesSection() {
  return (
    <section id="oyunlar" className="section games" aria-labelledby="games-title">
      <div className="container">
        <header className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__num">01</span>
              Oyunlar
            </p>
            <h2 id="games-title" className="section-title">
              Haritayı nasıl okumak istersin?
            </h2>
          </div>
          <p className="section-lead">
            Üç oyun da 81 ilin tamamını rastgele sırayla sorar. Tek başına oyna ya da arkadaşlarınla yarış — her oyunun
            son 10 skoru bu cihazda saklanır.
          </p>
        </header>

        <div className="games__grid">
          {GAME_MODES.map(mode => (
            <GameCard key={mode} mode={mode} />
          ))}
        </div>
      </div>
    </section>
  )
}

function ScoringSection() {
  return (
    <section id="puanlama" className="section scoring" aria-labelledby="scoring-title">
      <div className="container scoring__inner">
        <div className="scoring__copy">
          <p className="eyebrow">
            <span className="eyebrow__num">02</span>
            Puanlama
          </p>
          <h2 id="scoring-title" className="section-title">
            Pusulan ne kadar yakınsa, puanın o kadar yüksek.
          </h2>
          <p className="section-lead">
            Boş Haritada Bul&apos;da her soru 1000 temel puan değerinde. Tahminin ile ilin merkezi arasındaki kuş uçuşu
            mesafe arttıkça puanın üstel olarak azalır; ilin merkezine dokunduğunda tam puan alırsın. İl sınırları
            içinde kalan her tahmin ayrıca +50 bonus puan kazandırır.
          </p>

          <ul className="scoring__facts">
            {SCORING_FACTS.map(fact => {
              const Icon = fact.icon

              return (
                <li key={fact.title} className="scoring-fact">
                  <span className="scoring-fact__icon" aria-hidden="true">
                    <Icon size={19} strokeWidth={2.1} />
                  </span>
                  <div>
                    <h3 className="scoring-fact__title">{fact.title}</h3>
                    <p className="scoring-fact__text">{fact.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="formula">
            <span className="formula__label">Formül</span>
            <code className="formula__code">
              puan = 1000 × e<sup>−mesafe ÷ 200</sup> + sınır içi 50 bonus
            </code>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card__head">
            <div>
              <h3 className="chart-card__title">Mesafe–puan eğrisi</h3>
              <p className="chart-card__sub">Boş Haritada Bul · tek soru için</p>
            </div>
            <span className="badge badge--ink">0 – 1050 puan</span>
          </div>

          <ScoreChart />

          <div className="chart-values" aria-label="Örnek mesafeler ve puanları">
            {CHART_VALUES.map(distanceKm => (
              <div key={distanceKm} className="chart-value">
                <span>{distanceKm === 0 ? "0 km" : `${formatNumber(distanceKm)} km`}</span>
                <strong>{formatNumber(scoreForDistance(distanceKm))}</strong>
              </div>
            ))}
          </div>

          <p className="chart-card__foot">
            <Flag size={17} aria-hidden="true" />
            <span>
              Grafik temel puanı gösterir; il sınırı içi tahminlere <strong>+50</strong> bonus eklenir. Sınırlardan Seç
              ve Şehri Yaz&apos;da doğru il <strong>1000</strong>, komşu il <strong>100</strong>, diğer yanlışlar{" "}
              <strong>0</strong> puandır.
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}

function ScoresSection() {
  return (
    <section id="skorlar" className="section scores" aria-labelledby="scores-title">
      <div className="container">
        <header className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__num">03</span>
              Skorların
            </p>
            <h2 id="scores-title" className="section-title">
              Son turların, tek bakışta.
            </h2>
          </div>
          <p className="section-lead">
            Her oyun için son 10 skorun bu cihazda saklanır. Başka bir cihazla eşitlenmez; dilediğin an
            temizleyebilirsin.
          </p>
        </header>

        <ScoreTabs />
      </div>
    </section>
  )
}

function SiteFooter({ onHelp }: { onHelp: () => void }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <Logo inverted />
          <p>Türkiye&apos;nin 81 ilini oynayarak öğren. Pusula hep yanında.</p>
        </div>

        <div className="site-footer__cols">
          <div className="site-footer__col">
            <h3>Oyunlar</h3>
            <ul>
              {GAME_MODES.map(mode => (
                <li key={mode}>
                  <Link to={`/oyun/${mode}`}>{GAME_INFO[mode].title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="site-footer__col">
            <h3>Keşfet</h3>
            <ul>
              <li>
                <button type="button" onClick={() => scrollToSection("puanlama")}>
                  Puanlama
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("skorlar")}>
                  Skorların
                </button>
              </li>
              <li>
                <button type="button" onClick={onHelp}>
                  Nasıl oynanır?
                </button>
              </li>
            </ul>
          </div>
          <div className="site-footer__col site-footer__col--wide">
            <h3>Veri ve kaynak</h3>
            <p>
              Sınır verileri{" "}
              <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">
                geoBoundaries
              </a>{" "}
              (TUR ADM1/ADM0, OpenStreetMap katkılarıyla) ·{" "}
              <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noreferrer">
                CC BY-SA 2.0
              </a>
              . Harita motoru:{" "}
              <a href="https://leafletjs.com/" target="_blank" rel="noreferrer">
                Leaflet
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      <div className="container site-footer__base">
        <span>© {new Date().getFullYear()} Pusula</span>
        <span className="site-footer__base-tags">
          <span>
            <Crosshair size={14} aria-hidden="true" /> Boş Haritada Bul
          </span>
          <span>
            <MousePointerClick size={14} aria-hidden="true" /> Sınırlardan Seç
          </span>
          <span>
            <TextCursorInput size={14} aria-hidden="true" /> Şehri Yaz
          </span>
        </span>
      </div>
    </footer>
  )
}

export function HomePage() {
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    document.title = "Pusula — Türkiye Coğrafya Oyunları"
  }, [])

  return (
    <div className="site">
      <a href="#main" className="skip-link">
        İçeriğe geç
      </a>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand" aria-label="Pusula ana sayfa">
            <Logo inverted />
          </Link>

          <nav className="site-nav" aria-label="Sayfa bölümleri">
            {NAV_ITEMS.map(item => (
              <button key={item.id} type="button" className="site-nav__link" onClick={() => scrollToSection(item.id)}>
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="btn btn--outline-light btn--small site-header__help"
            onClick={() => setHelpOpen(true)}
          >
            <CircleHelp size={17} aria-hidden="true" />
            <span className="site-header__help-label">Nasıl oynanır?</span>
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <Hero />
        <GamesSection />
        <ScoringSection />
        <ScoresSection />
      </main>

      <SiteFooter onHelp={() => setHelpOpen(true)} />

      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  )
}
