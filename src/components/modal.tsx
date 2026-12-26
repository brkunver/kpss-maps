import { useEffect, useRef, type ReactNode } from "react"

type ModalProps = {
  open: boolean
  onClose: () => void
  labelledBy: string
  className?: string
  children: ReactNode
}

export function Modal({ open, onClose, labelledBy, className, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) {
      return
    }

    if (open && !dialog.open) {
      dialog.showModal()
      document.documentElement.classList.add("has-modal")
    } else if (!open && dialog.open) {
      dialog.close()
      document.documentElement.classList.remove("has-modal")
    }
  }, [open])

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("has-modal")
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className={["modal", className].filter(Boolean).join(" ")}
      aria-labelledby={labelledBy}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      onClick={event => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      {open ? <div className="modal__panel">{children}</div> : null}
    </dialog>
  )
}
