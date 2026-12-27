import './LegalPage.css';

// Keep this page true to the app: when the app starts collecting something new
// or using a new outside service, update the text and this date.
const EFFECTIVE_DATE = 'December 27, 2026';

const Outside = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const PrivacyPolicy = () => (
  <article className="page legal">
    <h1>Privacy Policy</h1>
    <p className="legal-date">Effective {EFFECTIVE_DATE}</p>

    <section className="legal-summary" aria-label="The short version">
      <h2>The short version</h2>
      <ul>
        <li>You can browse Black Light without an account.</li>
        <li>We do not sell your personal information, and we do not show ads.</li>
        <li>Your location is used only if you turn on Near me, and we never receive or save it.</li>
        <li>Your name appears next to any review you write.</li>
        <li>You can ask us to correct or delete your information.</li>
      </ul>
    </section>

    <section>
      <h2>Who we are</h2>
      <p>
        Black Light is a directory of Black-owned businesses based in Greensboro, North Carolina.
        This policy explains what information the Black Light website and app collect, how we use
        it, and the choices you have.
      </p>
    </section>

    <section>
      <h2>What we collect</h2>
      <h3>When you make an account</h3>
      <ul>
        <li>Your name, email address and password. Your password is stored in a scrambled form that we cannot read.</li>
        <li>A recovery PIN we create for you, which lets you reset your password. Keep it private.</li>
        <li>The interests you choose when you sign up, if you pick any.</li>
      </ul>
      <h3>When you use your account</h3>
      <ul>
        <li>The places you save.</li>
        <li>The ratings and reviews you write.</li>
      </ul>
      <h3>When you list a business</h3>
      <ul>
        <li>
          The details you enter, such as the business name, address, phone number, email, website,
          hours, description, community tags and photos.
        </li>
        <li>Your replies to reviews.</li>
      </ul>
      <h3>When anyone visits</h3>
      <ul>
        <li>
          We count views of each business page and taps on its website link. These counts are not
          connected to your name, account or device.
        </li>
        <li>
          The companies that run our site automatically receive technical details such as your IP
          address and browser type.
        </li>
        <li>
          When you sign in, we use your IP address and email to limit wrong password guesses. We
          store them only in a scrambled form.
        </li>
      </ul>
      <p>We do not collect payment information.</p>
    </section>

    <section>
      <h2>Your location</h2>
      <p>
        Near me on the Explore page is optional. If you tap it, your browser asks whether Black
        Light may use your location. If you allow it, your device works out how far you are from
        each business and shows your spot on the map.
      </p>
      <ul>
        <li>This happens on your device. Your location is not sent to our server or saved.</li>
        <li>
          If you open the map while Near me is on, OpenStreetMap is asked for map pictures of the
          area shown, so it can tell roughly which area you are looking at.
        </li>
        <li>
          Your browser or device may use its own location service, such as Google&apos;s or
          Apple&apos;s, to work out where you are.
        </li>
        <li>
          Tap Near me again to turn it off. It also turns off when you close or reload Black Light.
          You can take back permission at any time in your browser settings.
        </li>
      </ul>
    </section>

    <section>
      <h2>How we use it</h2>
      <ul>
        <li>To run your account, and keep your saved places and reviews.</li>
        <li>To suggest businesses that match your interests.</li>
        <li>To show business listings, photos and reviews to visitors.</li>
        <li>
          To show business owners totals for their own listing, such as page views, saves and
          reviews. Owners do not see who viewed or saved it.
        </li>
        <li>To keep Black Light secure and fix problems.</li>
      </ul>
    </section>

    <section>
      <h2>What other people can see</h2>
      <p>
        Reviews are public, along with the name on your account and the date. Business listings are
        public too, including any phone number and email in the listing. If you do not want your
        personal email shown, use a business email in your listing. Your account email, interests
        and saved places are not shown to other visitors.
      </p>
    </section>

    <section>
      <h2>Who we share it with</h2>
      <p>We do not sell your personal information. We rely on these companies to run Black Light:</p>
      <ul>
        <li><Outside href="https://vercel.com/legal/privacy-notice">Vercel</Outside> hosts the website.</li>
        <li><Outside href="https://render.com/privacy">Render</Outside> runs the server behind it.</li>
        <li>Neon, part of <Outside href="https://www.databricks.com/privacy-policy">Databricks</Outside>, stores our database in the United States.</li>
        <li>
          <Outside href="https://osmfoundation.org/wiki/Privacy_Policy">OpenStreetMap</Outside> supplies
          the maps. It receives your IP address and the area shown when a map loads, and the business address when an
          owner sets a map pin.
        </li>
      </ul>
      <p>
        Some business photos load from other websites, which receive your IP address when the photo
        appears. Links to business websites, Google Maps, Apple Maps and social media take you to
        services with their own privacy policies.
      </p>
      <p>
        We may also share information if the law requires it, or to protect the safety and rights of
        our users or Black Light.
      </p>
    </section>

    <section>
      <h2>Cookies and tracking</h2>
      <p>
        Black Light does not set advertising or tracking cookies. We use your browser&apos;s storage
        to keep you signed in, to remember that you have seen the opening screen, and to bring you
        back to what you were doing after you sign in. Clearing your browser data removes it.
      </p>
      <p>
        We do not track you across other websites, so the site works the same way if your browser
        sends a &ldquo;Do Not Track&rdquo; signal.
      </p>
    </section>

    <section>
      <h2>How long we keep it, and your choices</h2>
      <p>
        We keep your account information until your account is deleted. You can remove saved places
        at any time, and business owners can edit their listing from the business dashboard.
      </p>
      <p>
        To see, correct or delete your information, including a review or your whole account, contact
        us using the details below. We may ask you to confirm that the account is yours. Deleting an
        account also deletes its reviews, saved places and any business listing it owns. Copies may
        remain in backups for a limited time.
      </p>
    </section>

    <section>
      <h2>Security</h2>
      <p>
        We protect your information with encrypted connections, scrambled passwords and limits on
        sign-in attempts. No website can promise perfect security, so please use a password you do
        not use anywhere else.
      </p>
    </section>

    <section>
      <h2>Children</h2>
      <p>
        Black Light is not meant for children under 13, and we do not knowingly collect their
        personal information. If you believe a child has made an account, contact us and we will
        delete it.
      </p>
    </section>

    <section>
      <h2>Changes to this policy</h2>
      <p>
        If we change this policy, we will post the new version here and update the date at the top.
      </p>
    </section>

    <section>
      <h2>Contact us</h2>
      <p>
        Questions or requests about your privacy? Email{' '}
        <a href="mailto:gttechrepair@gmail.com">gttechrepair@gmail.com</a> or call{' '}
        <a href="tel:+12526763956">(252) 676-3956</a>.
      </p>
    </section>
  </article>
);

export default PrivacyPolicy;
