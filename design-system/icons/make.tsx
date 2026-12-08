import { forwardRef } from 'react'
import type { LucideIcon, LucideProps } from 'lucide-react'

/** Central's outlined set is drawn with a 1.5 stroke. */
export function outlined(Icon: LucideIcon, name: string) {
  const C = forwardRef<SVGSVGElement, LucideProps>((props, ref) => <Icon ref={ref} strokeWidth={1.5} {...props} />)
  C.displayName = name
  return C
}

/**
 * Central's filled set: a solid shape. With `knockout`, the inner mark (check, i, !, x, arrow)
 * is cut out in white, as in Central's filled circles and triangles.
 */
export function filled(Icon: LucideIcon, name: string, knockout: boolean) {
  const C = forwardRef<SVGSVGElement, LucideProps>((props, ref) => (
    <Icon ref={ref} strokeWidth={knockout ? 2 : 1.5} fill="currentColor" stroke={knockout ? 'var(--color-text-keep-white, #fff)' : 'currentColor'} {...props} />
  ))
  C.displayName = name
  return C
}
