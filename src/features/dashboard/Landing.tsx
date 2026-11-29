import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { assetUrl } from '../../lib/util'

const practices = [
  { to: '/vision', icon: 'image', title: 'See what you’re working toward', description: 'Collect images, ideas and milestones in a vision board of your own.' },
  { to: '/habits', icon: 'check', title: 'Make it part of your day', description: 'Build habits that fit the time and energy you actually have.' },
  { to: '/journal', icon: 'book', title: 'Make sense of the journey', description: 'Write privately and look back at what’s changing.' },
] as const

export default function Landing() {
  return (
    <div className="sanctuary">
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="landing-nav landing-wrap">
        <Link to="/" className="fs-wordmark"><img src={assetUrl('/icon.svg')} alt="" /> Future Self</Link>
        <nav aria-label="Welcome">
          <a href="#practices" className="landing-nav-link">Explore</a>
          <Link to="/settings" className="landing-nav-link">Settings</Link>
          <Link to="/onboarding" className="sanctuary-pill">Begin <Icon name="arrow" className="size-4" /></Link>
        </nav>
      </header>
      <main id="main" className="landing-wrap">
        <section className="landing-hero">
          <div className="landing-copy">
            <p className="land-kicker"><span /> A private space for personal growth</p>
            <h1>Meet the person you’re <em>becoming.</em></h1>
            <p className="landing-intro">Picture a life that feels more like you. Then make it real, one small decision at a time.</p>
            <div className="landing-actions">
              <Link to="/onboarding" className="sanctuary-pill">Create my growth plan <Icon name="arrow" className="size-4" /></Link>
              <a href="#practices">Explore the practices <span aria-hidden="true">↓</span></a>
            </div>
            <p className="landing-privacy"><Icon name="lock" className="size-4" /> Private on this device by default · No account required</p>
          </div>
          <figure className="landing-figure">
            <img src={assetUrl('/library/peace/4764ce10.webp')} alt="A quiet path beside a mountain lake" width={800} height={554} fetchPriority="high" />
            <div className="landing-orbit" aria-hidden="true" />
            <figcaption><Icon name="compass" className="size-5" /> Where do you want to go?</figcaption>
          </figure>
        </section>
        <section className="landing-practices" id="practices">
          <h2>A practice for every kind of day.</h2>
          <div className="landing-practice-grid">
            {practices.map(({ to, icon, title, description }) => (
              <Link to={to} key={to} className="landing-practice">
                <Icon name={icon} className="size-6 text-accent" />
                <h3>{title}</h3><p>{description}</p>
                <Icon name="arrow" className="practice-arrow size-4" />
              </Link>
            ))}
          </div>
          <Link to="/more" className="landing-all">See all practices <Icon name="arrow" className="size-4" /></Link>
        </section>
      </main>
    </div>
  )
}
