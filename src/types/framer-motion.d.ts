declare module 'framer-motion' {
  import * as React from 'react'

  export interface AnimationProps {
    initial?: any
    animate?: any
    exit?: any
    transition?: any
    variants?: any
    whileHover?: any
    whileTap?: any
    whileInView?: any
  }

  export interface MotionProps extends AnimationProps {
    className?: string
    style?: React.CSSProperties
    [key: string]: any
  }

  export const motion: {
    [key in keyof JSX.IntrinsicElements]: React.ForwardRefExoticComponent<
      MotionProps & JSX.IntrinsicElements[key]
    >
  }

  export const AnimatePresence: React.FC<{
    children?: React.ReactNode
    mode?: 'sync' | 'wait' | 'popLayout'
    initial?: boolean
    onExitComplete?: () => void
  }>
} 