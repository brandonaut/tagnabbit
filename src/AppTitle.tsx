import logoMark from "./assets/logo-mark.svg"

export default function AppTitle() {
  return (
    <h1 className="m-0 text-2xl font-bold shrink-0 flex items-baseline gap-0.5">
      Tagnabbit
      <img src={logoMark} alt="" className="h-[1em] w-auto" />
    </h1>
  )
}
