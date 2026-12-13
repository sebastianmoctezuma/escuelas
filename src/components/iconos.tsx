import {
  BuildingsIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpDownIcon,
  CheckCircleIcon,
  CheckIcon as CheckPh,
  CircleNotchIcon,
  CopyIcon as CopyPh,
  EnvelopeOpenIcon,
  EnvelopeSimpleIcon,
  EyeIcon as EyePh,
  EyeSlashIcon,
  MagnifyingGlassIcon,
  MinusIcon as MinusPh,
  PhoneIcon as PhonePh,
  PlusIcon as PlusPh,
  SignOutIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react/ssr"
import type { Icon, IconProps, IconWeight } from "@phosphor-icons/react"

// Íconos del panel: Phosphor con peso fijo. Los objetos van SÓLIDOS (fill); los
// trazos —flechas, más, menos, palomita— van en "bold", porque en fill una flecha
// se vuelve triángulo. Los nombres imitan a los de lucide para cambiar solo el import.
// El tamaño lo da la clase (size-4 …): el CSS manda sobre el atributo del SVG.
function con(Glifo: Icon, weight: IconWeight) {
  function IconoSolido(props: IconProps) {
    return <Glifo weight={weight} {...props} />
  }
  return IconoSolido
}

export const ChevronLeftIcon = con(CaretLeftIcon, "bold")
export const ChevronRightIcon = con(CaretRightIcon, "bold")
export const ChevronsUpDownIcon = con(CaretUpDownIcon, "bold")
export const CheckIcon = con(CheckPh, "bold")
export const PlusIcon = con(PlusPh, "bold")
export const MinusIcon = con(MinusPh, "bold")
export const Loader2Icon = con(CircleNotchIcon, "bold")
export const SearchIcon = con(MagnifyingGlassIcon, "bold")

export const XIcon = con(XCircleIcon, "fill")
export const MailIcon = con(EnvelopeSimpleIcon, "fill")
export const MailCheckIcon = con(EnvelopeOpenIcon, "fill")
export const PhoneIcon = con(PhonePh, "fill")
export const LogOutIcon = con(SignOutIcon, "fill")
export const SchoolIcon = con(BuildingsIcon, "fill")
export const CircleAlertIcon = con(WarningCircleIcon, "fill")
export const CircleCheckIcon = con(CheckCircleIcon, "fill")
export const CopyIcon = con(CopyPh, "fill")
export const EyeIcon = con(EyePh, "fill")
export const EyeOffIcon = con(EyeSlashIcon, "fill")
