import { Link } from '@tanstack/react-router'
import { type ReactNode, type Ref, useEffect } from 'react'

import { ThemeToggle } from '../../components/ThemeToggle'
import styles from '../Auth.module.css'

// Decoration only. Position is where the food sits in the photo.
const PHOTOS = {
  bread: { src: '/photos/bread.jpg', position: '34% 45%' },
  brigadeiro: { src: '/photos/brigadeiro.jpg', position: '50% 36%' },
  paoDeQueijo: { src: '/photos/pao-de-queijo.jpg', position: '50% 74%' },
}

interface AccountPageProps {
  title: string
  // The title itself, for a page that moves focus to it.
  titleRef?: Ref<HTMLHeadingElement>
  // The name in the browser tab, when it should differ from the title.
  tabTitle?: string
  photo: keyof typeof PHOTOS
  // Pages that report something instead of asking: the title takes focus (see AuthLayout).
  result?: boolean
  children: ReactNode
}

// The frame of every account page: the form, and a food photo above it on phones
// or beside it on laptops. Rendered inside AuthLayout's <main>.
export function AccountPage({ title, titleRef, tabTitle = title, photo, result = false, children }: AccountPageProps) {
  useEffect(() => {
    document.title = `${tabTitle} · ForkFull`
  }, [tabTitle])

  const { src, position } = PHOTOS[photo]
  return (
    <>
      <div className={styles.bar}>
        <Link className="logo" to="/" aria-label="ForkFull home">
          ForkFull
        </Link>
        <ThemeToggle />
      </div>
      <img className={styles.photo} src={src} alt="" style={{ objectPosition: position }} />
      <div className={styles.content}>
        <div className={styles.inner}>
          <h1 ref={titleRef} className={styles.title} tabIndex={-1} data-initial-focus={result || undefined}>
            {title}
          </h1>
          {children}
        </div>
      </div>
    </>
  )
}
