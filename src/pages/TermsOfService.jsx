import { Link } from 'react-router-dom';
import './LegalPage.css';

// Keep this page true to the app: when the app adds something like payments,
// messaging or promotions, update the text and this date.
const EFFECTIVE_DATE = 'December 27, 2026';

const TermsOfService = () => (
  <article className="page legal">
    <h1>Terms of Service</h1>
    <p className="legal-date">Effective {EFFECTIVE_DATE}</p>

    <section className="legal-summary" aria-label="The short version">
      <h2>The short version</h2>
      <ul>
        <li>Black Light is a free directory. We do not own or run the businesses listed here.</li>
        <li>Be honest in your reviews and listings, and treat people with respect.</li>
        <li>What you post stays yours. You let us show it on Black Light.</li>
        <li>Check details like hours and prices with the business before you go.</li>
      </ul>
      <p>This summary is here to help. The full terms below are the agreement.</p>
    </section>

    <section>
      <h2>Agreeing to these terms</h2>
      <p>
        These terms are an agreement between you and Black Light, a directory of Black-owned
        businesses based in Greensboro, North Carolina. They cover the Black Light website and app.
        By creating an account or using Black Light, you agree to them. If you do not agree, please
        do not use Black Light. Our <Link to="/privacy">Privacy Policy</Link> explains how we handle
        your information.
      </p>
    </section>

    <section>
      <h2>Who can use Black Light</h2>
      <p>
        You must be at least 13 years old. If you are under 18, you need a parent or guardian&apos;s
        permission. To list a business, you must be at least 18 and have the right to act for that
        business.
      </p>
    </section>

    <section>
      <h2>Your account</h2>
      <ul>
        <li>You can browse without an account. You need one to save places, write reviews or list a business.</li>
        <li>Give accurate information, and do not pretend to be someone else.</li>
        <li>
          Keep your password and recovery PIN private. Anyone who has your email and PIN can reset
          your password.
        </li>
        <li>You are responsible for what happens on your account. Tell us right away if you think someone else has used it.</li>
      </ul>
    </section>

    <section>
      <h2>Business listings</h2>
      <p>
        Some listings are created by business owners. Others are added by us using public
        information. A listing does not mean that we endorse the business or that the business
        endorses us.
      </p>
      <p>
        We try to keep listings accurate, but we do not promise that every detail is right or up to
        date. That includes hours, prices, map locations, ownership and community tags. If something
        is wrong, or you own a listed business and want its listing changed or removed, contact us.
      </p>
      <p>
        Anything you buy or arrange with a business is between you and that business. Black Light
        does not take payments and is not responsible for a business&apos;s products, services or
        actions.
      </p>
    </section>

    <section>
      <h2>If you list a business</h2>
      <ul>
        <li>List only a business that you own or are allowed to represent, and that is Black-owned.</li>
        <li>Keep your details true and current, including the community tags you choose.</li>
        <li>Use only photos that you took or have permission to use.</li>
        <li>Follow the laws and licensing rules that apply to your business.</li>
        <li>Keep replies to reviews respectful, and do not share a customer&apos;s private information.</li>
      </ul>
    </section>

    <section>
      <h2>Reviews</h2>
      <ul>
        <li>Base your review on your own real experience. Honest negative reviews are welcome.</li>
        <li>Do not review a business that you own or work for, or a competitor of yours.</li>
        <li>Do not write, buy or sell fake reviews, or offer or accept anything in exchange for a review.</li>
        <li>You can post one review for each business. Your account name appears next to it.</li>
      </ul>
      <p>
        Reviews are the opinions of the people who write them, not of Black Light. We do not remove a
        review only because it is negative.
      </p>
    </section>

    <section>
      <h2>What is not allowed</h2>
      <p>Do not use Black Light to:</p>
      <ul>
        <li>Break the law or violate someone else&apos;s rights.</li>
        <li>Post anything hateful, threatening, harassing, sexually explicit or knowingly false.</li>
        <li>Share someone&apos;s private information without permission.</li>
        <li>Send spam, scams or harmful software.</li>
        <li>Get into accounts or parts of the site that you are not allowed to use, or get around our security.</li>
        <li>Overload the site, or copy large amounts of it with automated tools, without our written permission.</li>
      </ul>
    </section>

    <section>
      <h2>What you post</h2>
      <p>
        You keep ownership of the reviews, photos, listings and replies you post. You give Black Light
        permission to store, copy, resize, display and share them, free of charge, to run and promote
        Black Light. This permission ends when the content is deleted from Black Light, except for
        backup copies kept for a limited time and anything already shared elsewhere.
      </p>
      <p>
        You are responsible for what you post, and you confirm that you have the right to post it. We
        do not check everything before it appears.
      </p>
    </section>

    <section>
      <h2>Copyright complaints</h2>
      <p>
        If you believe something on Black Light uses your work without permission, email us with:
      </p>
      <ul>
        <li>A description of your work, and a link to where it appears on Black Light.</li>
        <li>Your name, address, phone number and email.</li>
        <li>A statement that you believe in good faith that the use is not allowed by you, your agent or the law.</li>
        <li>
          A statement that your notice is accurate and, under penalty of perjury, that you own the
          work or are allowed to act for its owner.
        </li>
        <li>Your physical or electronic signature.</li>
      </ul>
      <p>
        We may remove the content and tell the person who posted it. We close the accounts of people
        who repeatedly violate copyright.
      </p>
    </section>

    <section>
      <h2>Our name and content</h2>
      <p>
        The Black Light name, logo, design and the text we write belong to us or are used with
        permission. Please do not use them in a way that suggests we sponsor or endorse you without
        asking first. Business names and logos belong to their owners.
      </p>
    </section>

    <section>
      <h2>Other websites and maps</h2>
      <p>
        Black Light links to business websites, social media and map services that we do not control.
        Their own terms apply when you use them. Maps on Black Light use data
        from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>.
      </p>
    </section>

    <section>
      <h2>Removing content and closing accounts</h2>
      <p>
        We may remove content, or suspend or close an account, if we reasonably believe it breaks
        these terms or the law, or puts people or Black Light at risk. If you think we made a mistake,
        contact us and we will take another look.
      </p>
      <p>
        You can stop using Black Light at any time. To delete your account, contact us using the
        details below. Deleting an account also deletes its reviews, saved places and any business
        listing it owns.
      </p>
    </section>

    <section>
      <h2>Changes to Black Light</h2>
      <p>
        We may add, change or stop features. Black Light is free to use today. If we ever offer
        something that costs money, we will show you the price first, and you will only pay if you
        choose to.
      </p>
    </section>

    <section>
      <h2>No warranties</h2>
      <p>
        Black Light is provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; As far as the law
        allows, we make no warranties, express or implied, including warranties of merchantability,
        fitness for a particular purpose and non-infringement. We do not promise that the site will
        always work, be free of errors or be secure.
      </p>
    </section>

    <section>
      <h2>Limits on our responsibility</h2>
      <p>
        As far as the law allows, Black Light and the people who run it are not liable for indirect,
        incidental, special, consequential or punitive damages, or for lost profits, data or business,
        that come from using Black Light or from dealing with a listed business. Our total
        responsibility for all claims about Black Light is limited to $100.
      </p>
      <p>
        Some places do not allow some of these limits, so they may not all apply to you. Nothing in
        these terms limits responsibility that the law does not allow us to limit.
      </p>
    </section>

    <section>
      <h2>If your actions lead to a claim</h2>
      <p>
        If someone brings a claim against Black Light because of something you posted, or because you
        broke these terms or the law, you agree to cover the reasonable costs that result, including
        legal fees, as far as the law allows.
      </p>
    </section>

    <section>
      <h2>Disagreements</h2>
      <p>
        Please contact us first, so we can try to work it out. North Carolina law applies to these
        terms, and any lawsuit must be brought in the state or federal courts that serve Guilford
        County, North Carolina. If you are a consumer, you keep any rights that the law where you live
        does not let you give up.
      </p>
    </section>

    <section>
      <h2>Changes to these terms</h2>
      <p>
        If we change these terms, we will post the new version here and update the date at the top. If
        a change is important, we will also post a notice on Black Light at least 14 days before it
        takes effect. Changes apply only from their effective date onward, not to anything that
        happened before. If you keep using Black Light after that date, the new terms apply. If you do
        not agree, you can stop using Black Light and ask us to delete your account.
      </p>
    </section>

    <section>
      <h2>A few last things</h2>
      <p>
        If a court finds that part of these terms cannot be enforced, the rest still applies. If we do
        not enforce a term right away, we can still enforce it later. These terms and the Privacy
        Policy are the whole agreement between you and Black Light about using the site.
      </p>
    </section>

    <section>
      <h2>Contact us</h2>
      <p>
        Questions about these terms? Email{' '}
        <a href="mailto:gttechrepair@gmail.com">gttechrepair@gmail.com</a> or call{' '}
        <a href="tel:+12526763956">(252) 676-3956</a>.
      </p>
    </section>
  </article>
);

export default TermsOfService;
