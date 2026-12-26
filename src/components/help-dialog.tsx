import { Crosshair, MousePointerClick, TextCursorInput, X } from "lucide-react"
import { useId } from "react"
import { GAME_INFO } from "../lib/game-config"
import { Modal } from "./modal"

type HelpDialogProps = {
  open: boolean
  onClose: () => void
}

const HELP_ITEMS = [
  {
    mode: "locate" as const,
    icon: Crosshair,
    steps: "İli haritada tahmin ettiğin yere dokun. Gerçek sınır ve konum anında görünür.",
  },
  {
    mode: "select" as const,
    icon: MousePointerClick,
    steps: "Sorulan ilin sınırını haritada bul ve üzerine dokun. Doğru il 1000, komşu il 100 puan kazandırır.",
  },
  {
    mode: "type" as const,
    icon: TextCursorInput,
    steps: "Boyalı ili tanı, adını yaz. Doğru il 1000, komşu il 100 puan kazandırır.",
  },
]

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  const titleId = useId()

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} className="modal--help">
      <div className="help-dialog">
        <header className="help-dialog__header">
          <div>
            <p className="eyebrow">NASIL OYNANIR</p>
            <h2 id={titleId} className="help-dialog__title">
              Üç oyun, tek pusula.
            </h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Nasıl oynanır penceresini kapat">
            <X size={22} aria-hidden="true" />
          </button>
        </header>

        <div className="help-dialog__body">
          <ul className="help-list">
            {HELP_ITEMS.map(item => {
              const Icon = item.icon
              const info = GAME_INFO[item.mode]

              return (
                <li key={item.mode} className={`help-list__item help-list__item--${item.mode}`}>
                  <span className="help-list__icon" aria-hidden="true">
                    <Icon size={21} strokeWidth={2} />
                  </span>
                  <div>
                    <h3 className="help-list__title">{info.title}</h3>
                    <p className="help-list__text">{item.steps}</p>
                  </div>
                </li>
              )
            })}
          </ul>

          <section className="help-note" aria-label="Puanlama">
            <h3 className="help-note__title">Puanlama</h3>
            <p>
              <strong>Boş Haritada Bul:</strong> Her soru 1000 temel puan değerinde. Puan, tahminin ile ilin merkezi
              arasındaki kuş uçuşu mesafeye göre hesaplanır: <code>1000 × e^(−mesafe ÷ 200)</code>. 0 km tam 1000 puan;
              100 km 607 puan; 200 km 368 puan; 400 km 135 puandır. Tahminin il sınırları içinde kalırsa ayrıca +50
              bonus puan kazanırsın. 81 ilin toplamı en fazla 85.050 puandır.
            </p>
            <p>
              <strong>Sınırlardan Seç</strong> ve <strong>Şehri Yaz</strong> oyunlarında doğru il 1000, doğru ilin
              komşusu 100, diğer yanlış cevaplar 0 puandır. Bu iki oyunda toplam en fazla 81.000 puandır. Her turda 81
              ilin tamamı rastgele sırayla sorulur.
            </p>
          </section>

          <section className="help-note" aria-label="Kullanım ve skorlar">
            <h3 className="help-note__title">Kullanım ve skorlar</h3>
            <ul className="help-bullets">
              <li>Haritayı sürükleyerek gezebilir, iki parmakla veya + / − düğmeleriyle yakınlaşabilirsin.</li>
              <li>Her oyunun son 10 skoru yalnızca bu cihazda saklanır; “Skorların” bölümünden temizleyebilirsin.</li>
              <li>Şehri Yaz oyununda listeyi ok tuşlarıyla gez, Enter ile seç, Esc ile kapat.</li>
            </ul>
          </section>

          <p className="help-credits">
            Sınır verileri{" "}
            <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">
              geoBoundaries
            </a>{" "}
            (TUR ADM1/ADM0, OpenStreetMap) ·{" "}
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
    </Modal>
  )
}
