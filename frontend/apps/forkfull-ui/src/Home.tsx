import { Button, Link } from '@radix-ui/themes'
import { Link as RouterLink } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { Avatar } from './components/Avatar'
import { ThemeToggle } from './components/ThemeToggle'
import styles from './Home.module.css'
import { useSession } from './session'

const LANDING_TITLE_ID = 'landing-title'
const PAGE_TITLE_ID = 'landing-page'
const RECIPE_TITLE_ID = 'landing-recipe'
const FOLLOW_TITLE_ID = 'landing-follow'

// Made-up content that shows what a cook's page and a recipe look like.
const SAMPLE_COOK = { firstName: 'Ana', lastName: 'Ribeiro', address: 'forkfull.com/anacooks' }

const SAMPLE_CATEGORIES = ['All recipes', 'Breads', 'Party sweets', 'Sunday lunch']

const SAMPLE_RECIPES = [
  { name: 'Pão de queijo', category: 'Breads', src: '/photos/pao-de-queijo.jpg', width: 960, height: 1200, position: '50% 78%' },
  { name: 'Brigadeiro', category: 'Party sweets', src: '/photos/brigadeiro.jpg', width: 800, height: 1200, position: '50% 34%' },
  { name: 'Pão francês', category: 'Breads', src: '/photos/bread.jpg', width: 1200, height: 800, position: '50% 40%' },
]

const SAMPLE_INGREDIENTS = [
  { amount: '395 g', item: 'sweetened condensed milk' },
  { amount: '2 tbsp', item: 'cocoa powder' },
  { amount: '1 tbsp', item: 'butter' },
  { amount: 'To coat', item: 'chocolate sprinkles' },
]

const SAMPLE_STEPS = [
  'Stir the milk, cocoa and butter over low heat until it pulls away from the pan.',
  'Spread it on a buttered plate and let it cool.',
  'Roll into small balls and coat in sprinkles.',
]

// The landing page. It takes focus when it appears, so a screen reader announces it
// after a route change (for example after going back from sign-in).
export function Home() {
  const { user, signOut } = useSession()
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = 'ForkFull'
    // On phones the photo comes before the title, so don't scroll past it.
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <header className={styles.top}>
        <RouterLink className="logo" to="/">
          ForkFull
        </RouterLink>
        <div className={styles.actions}>
          <ThemeToggle />
          {user ? (
            <>
              <span className={styles.who}>
                <Avatar firstName={user.firstName} lastName={user.lastName} handle={user.handle} size="small" />
                <span className={styles.handle}>@{user.handle}</span>
              </span>
              <Link asChild underline="always" weight="bold">
                <button type="button" onClick={signOut}>
                  Log out
                </button>
              </Link>
            </>
          ) : (
            <Link asChild underline="always" weight="bold">
              <RouterLink to="/sign-in">Log in</RouterLink>
            </Link>
          )}
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby={LANDING_TITLE_ID}>
          <div className={styles.intro}>
            <h1 id={LANDING_TITLE_ID} ref={titleRef} tabIndex={-1}>
              Every recipe you love, in one kitchen.
            </h1>
            <p>
              Keep your recipes together, file them your way, and follow the home cooks whose food you'd actually make.
            </p>
            {user ? null : (
              <Button asChild size="4" className={styles.introButton}>
                <RouterLink to="/sign-up">Start your cookbook, free</RouterLink>
              </Button>
            )}
          </div>
          <figure className={styles.heroPhoto}>
            <img
              src="/photos/pao-de-queijo.jpg"
              alt="Fresh pão de queijo on a plate, with a cup of coffee behind"
              width={960}
              height={1200}
              fetchPriority="high"
            />
            <figcaption>
              <b>Pão de queijo</b>
              <span>From {SAMPLE_COOK.firstName} {SAMPLE_COOK.lastName}'s kitchen</span>
            </figcaption>
          </figure>
        </section>

        <section className={styles.tinted} aria-labelledby={PAGE_TITLE_ID}>
          <div className={styles.wrap}>
            <div className={styles.heading}>
              <h2 id={PAGE_TITLE_ID}>Your recipes, on a page of your own</h2>
              <p>Sort them into categories that make sense to you. Here's what a cook's page could look like.</p>
            </div>
            {/* A picture of a page, not a working one: nothing in it can be clicked. */}
            <figure className={styles.sample} aria-label="Example of a cook's page">
              <div className={styles.cook}>
                <Avatar firstName={SAMPLE_COOK.firstName} lastName={SAMPLE_COOK.lastName} size="large" />
                <div>
                  <p className={styles.cookName}>
                    {SAMPLE_COOK.firstName} {SAMPLE_COOK.lastName}
                  </p>
                  <p className={styles.muted}>{SAMPLE_COOK.address}</p>
                </div>
              </div>
              <ul className={styles.categories} aria-label="Categories">
                {SAMPLE_CATEGORIES.map((category) => (
                  <li key={category}>{category}</li>
                ))}
              </ul>
              <ul className={styles.recipes} aria-label="Recipes">
                {SAMPLE_RECIPES.map((recipe) => (
                  <li key={recipe.name}>
                    <img
                      src={recipe.src}
                      alt=""
                      width={recipe.width}
                      height={recipe.height}
                      loading="lazy"
                      style={{ objectPosition: recipe.position }}
                    />
                    <p className={styles.recipeName}>{recipe.name}</p>
                    <p className={styles.muted}>{recipe.category}</p>
                  </li>
                ))}
              </ul>
            </figure>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.cooking}`} aria-labelledby={RECIPE_TITLE_ID}>
          <img
            className={styles.cookingPhoto}
            src="/photos/brigadeiro.jpg"
            alt="Brigadeiros in a white bowl beside a wooden spoon"
            width={800}
            height={1200}
            loading="lazy"
          />
          <div className={styles.recipe}>
            <div className={styles.heading}>
              <h2 id={RECIPE_TITLE_ID}>Recipes you can cook from</h2>
              <p>What you need, then what to do. Nothing to scroll past.</p>
            </div>
            <div>
              <h3>Brigadeiro</h3>
              <ul className={styles.ingredients}>
                {SAMPLE_INGREDIENTS.map(({ amount, item }) => (
                  <li key={item}>
                    <b>{amount}</b> <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ol className={styles.steps}>
              {SAMPLE_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.band} aria-labelledby={FOLLOW_TITLE_ID}>
          <div className={`${styles.wrap} ${styles.bandInner}`}>
            <div className={styles.heading}>
              <h2 id={FOLLOW_TITLE_ID}>Follow cooks you trust</h2>
              <p>When they add a recipe, it shows up in your feed.</p>
            </div>
            {user ? null : (
              <Button asChild size="4" className={styles.bandButton}>
                <RouterLink to="/sign-up">Start your cookbook, free</RouterLink>
              </Button>
            )}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>ForkFull, for home cooks</footer>
    </>
  )
}
