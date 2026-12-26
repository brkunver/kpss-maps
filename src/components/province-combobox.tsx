import { CornerDownLeft, Search } from "lucide-react"
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import type { Province } from "../data/provinces"
import { getProvinceSuggestions, resolveProvinceByName } from "../lib/text"

type ProvinceComboboxProps = {
  onPick: (province: Province) => void
}

export function ProvinceCombobox({ onPick }: ProvinceComboboxProps) {
  const [query, setQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const baseId = useId()
  const inputId = `${baseId}-input`
  const listboxId = `${baseId}-listbox`
  const feedbackId = `${baseId}-feedback`
  const suggestions = useMemo(() => getProvinceSuggestions(query), [query])
  const hasSuggestions = suggestions.length > 0
  const showList = isOpen && hasSuggestions
  const noMatches = isOpen && query.trim().length > 0 && !hasSuggestions
  const activeProvince = suggestions[activeIndex]

  function optionId(index: number) {
    return `${baseId}-option-${index}`
  }

  function pick(province: Province) {
    setQuery(province.name)
    setIsOpen(false)
    setError(null)
    onPick(province)
  }

  function handleChange(value: string) {
    setQuery(value)
    setIsOpen(true)
    setActiveIndex(0)
    setError(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault()

      if (hasSuggestions) {
        setIsOpen(true)
        setActiveIndex(previous => (previous + 1) % suggestions.length)
      }

      return
    }

    if (event.key === "ArrowUp") {
      event.preventDefault()

      if (hasSuggestions) {
        setIsOpen(true)
        setActiveIndex(previous => (previous - 1 + suggestions.length) % suggestions.length)
      }

      return
    }

    if (event.key === "Escape" && isOpen) {
      event.preventDefault()
      setIsOpen(false)
      return
    }

    if (event.key === "Tab") {
      setIsOpen(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = query.trim()

    if (!trimmed) {
      setError("Önce bir il adı yaz.")
      inputRef.current?.focus()
      return
    }

    const exactMatch = resolveProvinceByName(trimmed)

    if (exactMatch) {
      pick(exactMatch)
      return
    }

    const suggestion = activeProvince ?? suggestions[0]

    if (suggestion) {
      pick(suggestion)
      return
    }

    setError("Geçerli bir il adı yaz veya önerilerden birini seç.")
    setIsOpen(true)
    inputRef.current?.focus()
  }

  useEffect(() => {
    if (!showList) {
      return
    }

    const activeOption = listRef.current?.querySelector<HTMLElement>('[data-active="true"]')
    activeOption?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, showList])

  return (
    <form className="combobox" onSubmit={handleSubmit} noValidate>
      <label className="combobox__label" htmlFor={inputId}>
        Cevabın
      </label>
      <div className="combobox__field">
        <Search className="combobox__icon" size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          className="combobox__input"
          type="text"
          value={query}
          onChange={event => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim()) {
              setIsOpen(true)
            }
          }}
          onBlur={() => setIsOpen(false)}
          placeholder="İl adını yaz..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="done"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={showList && activeProvince ? optionId(activeIndex) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || noMatches ? feedbackId : undefined}
        />

        {showList ? (
          <ul ref={listRef} id={listboxId} className="combobox__list" role="listbox" aria-label="İl önerileri">
            {suggestions.map((province, index) => (
              <li
                key={province.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === activeIndex}
                data-active={index === activeIndex ? "true" : undefined}
                className={["combobox__option", index === activeIndex ? "is-active" : ""].filter(Boolean).join(" ")}
                onPointerDown={event => {
                  event.preventDefault()
                  pick(province)
                }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span className="combobox__option-name">{province.name}</span>
                <span className="combobox__option-code" aria-hidden="true">
                  {province.id}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {error ? (
        <p id={feedbackId} className="combobox__error" role="alert">
          {error}
        </p>
      ) : null}
      {!error && noMatches ? (
        <p id={feedbackId} className="combobox__hint" role="status">
          Bu adla eşleşen il yok.
        </p>
      ) : null}

      <button type="submit" className="btn btn--primary btn--block combobox__submit">
        Cevapla
        <CornerDownLeft size={18} aria-hidden="true" />
      </button>
      <p className="combobox__help">Yaz, önerilerden seç veya Enter&apos;a bas.</p>
    </form>
  )
}
