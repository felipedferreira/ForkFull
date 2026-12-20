import { useEffect, useRef } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { initials, tintFor } from './auth/userDisplay'
import { ThemeToggle } from './components/ThemeToggle'
import { useSession } from './session'

const LANDING_TITLE_ID = 'landing-title'

const icon = {
  save: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12v18l-6-4-6 4z" />
    </svg>
  ),
  file: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M8 13h8" />
    </svg>
  ),
  people: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6" />
    </svg>
  ),
}

const PHOTOS = [
  { src: '/photos/bread.jpg', width: 1200, height: 800 },
  { src: '/photos/brigadeiro.jpg', width: 800, height: 1200 },
  { src: '/photos/pao-de-queijo.jpg', width: 960, height: 1200 },
]

// The landing page. It takes focus when it appears, so a screen reader announces it
// after a route change (for example after going back from sign-in).
export function Home() {
  const { user, signOut } = useSession()
  const navigate = useNavigate()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const signInRef = useRef<HTMLButtonElement>(null)
  const signOutPending = useRef(false)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  // Signing out removes the Sign out button, so move focus to its replacement.
  useEffect(() => {
    if (!user && signOutPending.current) {
      signOutPending.current = false
      signInRef.current?.focus()
    }
  }, [user])

  return (
    <>
      <header className="top">
        <div className="top-in">
          <Link className="logo" to="/">
            ForkFull
          </Link>
          <ThemeToggle />
          {user ? (
            <>
              <span className="who">
                <span className="avatar" style={{ background: tintFor(user.handle) }} aria-hidden="true">
                  {initials(user.name)}
                </span>
                <span className="handle">@{user.handle}</span>
              </span>
              <button
                type="button"
                className="link"
                onClick={() => {
                  signOutPending.current = true
                  signOut()
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <button ref={signInRef} type="button" className="btn sm" onClick={() => navigate({ to: '/sign-in' })}>
              Sign in or join
            </button>
          )}
        </div>
      </header>

      <main className="wrap">
        <section className="lead" aria-labelledby={LANDING_TITLE_ID}>
          <div>
            <p className="eyebrow">ForkFull · for home cooks</p>
            <h1 id={LANDING_TITLE_ID} ref={titleRef} tabIndex={-1}>
              Every recipe you love, in one kitchen.
            </h1>
            <p className="lede">
              Save recipes from anywhere, file them into your own categories, and follow the home cooks whose food you
              actually make.
            </p>
            {user ? null : (
              <button type="button" className="btn primary lg" onClick={() => navigate({ to: '/sign-up' })}>
                Start your cookbook, free
              </button>
            )}
            <ul className="points">
              <li>
                <span className="icon">{icon.save}</span>
                <span>
                  <b>Save from anywhere</b>Blogs, videos, screenshots or Grandma's card.
                </span>
              </li>
              <li>
                <span className="icon">{icon.file}</span>
                <span>
                  <b>File it your way</b>"Sunday lunch", "Kid-approved", whatever fits your kitchen.
                </span>
              </li>
              <li>
                <span className="icon">{icon.people}</span>
                <span>
                  <b>Cooks you trust</b>Follow real home cooks and see their new recipes first.
                </span>
              </li>
            </ul>
          </div>
          <div className="lead-art" aria-hidden="true">
            {PHOTOS.map((photo) => (
              <div className="photo-card" key={photo.src}>
                <img src={photo.src} alt="" width={photo.width} height={photo.height} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
