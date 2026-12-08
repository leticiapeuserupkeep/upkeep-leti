// Icon shim: web-app's DS uses Central Icons (a licensed package). This prototype
// maps each Central icon it uses to its closest lucide-react icon, under the same name,
// so DS components keep their imports apart from the module path.
import {
  CircleAlert as LucideCircleAlert,
  CircleArrowRight as LucideCircleArrowRight,
  CircleCheck as LucideCircleCheck,
  CircleX as LucideCircleX,
  Flag as LucideFlag,
  Info as LucideInfo,
  Play as LucidePlay,
  Sparkles as LucideSparkles,
  TriangleAlert as LucideTriangleAlert,
} from 'lucide-react'
import { filled } from './make'

export const IconArrowRightCircle = filled(LucideCircleArrowRight, 'IconArrowRightCircle', true)
export const IconCircleCheck = filled(LucideCircleCheck, 'IconCircleCheck', true)
export const IconCircleInfo = filled(LucideInfo, 'IconCircleInfo', true)
export const IconCircleX = filled(LucideCircleX, 'IconCircleX', true)
export const IconExclamationCircle = filled(LucideCircleAlert, 'IconExclamationCircle', true)
export const IconExclamationTriangle = filled(LucideTriangleAlert, 'IconExclamationTriangle', true)
export const IconFlag1 = filled(LucideFlag, 'IconFlag1', false)
export const IconPlay = filled(LucidePlay, 'IconPlay', false)
export const IconSparklesTwo2 = filled(LucideSparkles, 'IconSparklesTwo2', false)
