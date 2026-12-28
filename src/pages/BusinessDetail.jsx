import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Globe, MapPin, Navigation, Phone, Star } from 'lucide-react';
import { analyticsAPI, businessAPI, photosAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { useNearMe } from '../context/NearMeContext';
import { useToast } from '../context/ToastContext';
import { categoryStyle } from '../constants/categoryStyle';
import { cityLine, ownPhoto, phoneUrl, tagsOf, websiteUrl } from '../utils/business';
import { distanceText } from '../utils/distance';
import { weeklyHours } from '../utils/hours';
import { clearPending, readPending } from '../utils/pendingAction';
import Map from '../components/Map';
import MapsButton from '../components/MapsButton';
import SaveButton from '../components/SaveButton';
import SkeletonCard from '../components/SkeletonCard';
import './BusinessDetail.css';

const BusinessDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { askToSignIn } = useFavorites();
  const { showToast } = useToast();
  const { position } = useNearMe();
  const [business, setBusiness] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOpen, setReviewOpen] = useState(() => {
    // Back from signing in to write a review
    const pending = readPending();
    return pending?.action === 'review' && String(pending.business.id) === id;
  });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const loadBusiness = useCallback(async () => {
    try {
      const response = await businessAPI.getById(id);
      setBusiness(response.data.business);
    } catch (error) {
      console.error('Error loading business:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  // The page remounts for each business (see the route key in App), so this runs once per visit.
  useEffect(() => {
    loadBusiness();
    photosAPI.getByBusiness(id).then((r) => setPhotos(r.data.photos || [])).catch(() => {});
    analyticsAPI.recordEvent(id, 'visit').catch(() => {});
  }, [id, loadBusiness]);

  useEffect(() => {
    if (isAuthenticated && reviewOpen) clearPending();
  }, [isAuthenticated, reviewOpen]);

  const goBack = () => {
    if (location.key === 'default') navigate('/search');
    else navigate(-1);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewAPI.create({ business_id: id, rating, comment });
      setComment('');
      setRating(5);
      setReviewOpen(false);
      loadBusiness();
      showToast('Review posted');
    } catch (error) {
      showToast(error.response?.data?.error || 'Could not post your review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="page"><SkeletonCard variant="detail" /></div>;
  }

  if (!business) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>We couldn&apos;t find that business</h2>
          <p>It may have been removed.</p>
          <button className="btn btn--gold" onClick={() => navigate('/search')}>Explore businesses</button>
        </div>
      </div>
    );
  }

  const { Icon } = categoryStyle(business.category);
  const photo = ownPhoto(business);
  const phone = phoneUrl(business);
  const website = websiteUrl(business);
  const distance = distanceText(position, business);
  const hours = weeklyHours(business.hours);
  const tags = tagsOf(business);
  const reviews = business.reviews || [];
  const showReviewForm = isAuthenticated && reviewOpen;

  const actions = [
    phone && { label: 'Call', Icon: Phone, href: phone },
    { label: 'Directions', Icon: Navigation, opensMaps: true },
    website && {
      label: 'Website',
      Icon: Globe,
      href: website,
      newTab: true,
      onClick: () => analyticsAPI.recordEvent(id, 'website_click').catch(() => {}),
    },
  ].filter(Boolean);

  return (
    <div className="detail">
      <section className="beam">
        <div className="detail-head">
          <div className="detail-top">
            <button className="detail-pill" onClick={goBack}>
              <ArrowLeft size={18} aria-hidden="true" /> Back
            </button>
            <SaveButton business={business} className="detail-pill detail-pill--save" showLabel />
          </div>
          <div className="detail-title">
            <div>
              <Icon size={44} strokeWidth={1.75} className="detail-icon" aria-hidden="true" />
              <h1>{business.name}</h1>
              <p>{business.category}</p>
              {distance && (
                <p className="detail-distance">
                  <MapPin size={16} aria-hidden="true" /> {distance}
                </p>
              )}
              {business.average_rating && (
                <p className="detail-rating">
                  <Star size={16} fill="currentColor" aria-hidden="true" />
                  {business.average_rating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </p>
              )}
            </div>
            {photo && (
              <img
                src={photo}
                alt={business.name}
                className="detail-photo"
                onError={(e) => { e.currentTarget.hidden = true; }}
              />
            )}
          </div>
        </div>
      </section>

      <div className="page">
        <div className="detail-actions">
          {actions.map((action) => {
            const content = <><action.Icon size={22} aria-hidden="true" />{action.label}</>;
            return action.opensMaps ? (
              <MapsButton key={action.label} business={business} className="detail-action">{content}</MapsButton>
            ) : (
              <a
                key={action.label}
                href={action.href}
                onClick={action.onClick}
                className="detail-action"
                {...(action.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {content}
              </a>
            );
          })}
        </div>

        <div className="detail-columns">
          <div className="detail-column">
            <section>
              <h2>About</h2>
              <p className="detail-about">{business.description}</p>
              {tags.length > 0 && (
                <ul className="detail-tags">
                  {tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              )}
            </section>

            {photos.length > 0 && (
              <section>
                <h2>Photos</h2>
                <div className="detail-photos">
                  {photos.map((item) => (
                    <button key={item.id} onClick={() => setLightboxSrc(item.image_url)}>
                      <img src={item.image_url} alt={item.caption || `${business.name} photo`} />
                      {item.caption && <span>{item.caption}</span>}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2>Reviews{reviews.length > 0 && ` (${reviews.length})`}</h2>
              {reviews.length === 0 && !showReviewForm && (
                <p className="detail-note">No reviews yet. Yours would be the first.</p>
              )}

              {showReviewForm ? (
                <form onSubmit={handleSubmitReview} className="review-form">
                  <label>
                    Rating
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Comment
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="What was it like?"
                      rows={4}
                    />
                  </label>
                  <div className="review-form-actions">
                    <button type="submit" className="btn btn--gold" disabled={submittingReview}>
                      {submittingReview ? 'Posting…' : 'Post review'}
                    </button>
                    <button type="button" className="btn btn--plain" onClick={() => setReviewOpen(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  className="btn btn--gold-outline"
                  onClick={() => (isAuthenticated ? setReviewOpen(true) : askToSignIn('review', business))}
                >
                  Write a review
                </button>
              )}

              {reviews.length > 0 && (
                <ul className="review-list">
                  {reviews.map((review) => (
                    <li key={review.id}>
                      <div className="review-head">
                        <strong>{review.user_name}</strong>
                        <span className="review-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
                          {'★'.repeat(review.rating)}
                        </span>
                      </div>
                      {review.comment && <p>{review.comment}</p>}
                      <small>{new Date(review.created_at).toLocaleDateString()}</small>
                      {review.owner_reply && (
                        <div className="owner-reply">
                          <strong>Reply from the business</strong>
                          <p>{review.owner_reply}</p>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="detail-column">
            <section>
              <h2>Hours</h2>
              {hours.length > 0 ? (
                <dl className="hours">
                  {hours.map((row) => (
                    <div key={row.label} className={row.isToday ? 'hours-today' : undefined}>
                      <dt>{row.label}{row.isToday && ' (today)'}</dt>
                      <dd>{row.time}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="detail-note">Hours aren&apos;t listed yet. Check with them before you go.</p>
              )}
            </section>

            <section>
              <h2>Where to find them</h2>
              <address>
                <MapsButton business={business} className="address-link">
                  {business.address}<br />
                  {cityLine(business)}
                </MapsButton>
                {business.phone && <><br />{phone ? <a href={phone}>{business.phone}</a> : business.phone}</>}
                {business.email && <><br /><a href={`mailto:${business.email}`}>{business.email}</a></>}
              </address>
              {business.latitude && business.longitude && (
                <div className="detail-map">
                  <Map
                    businesses={[business]}
                    selectedId={business.id}
                    center={[business.latitude, business.longitude]}
                    zoom={15}
                  />
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {lightboxSrc && (
        <div className="lightbox" onClick={() => setLightboxSrc(null)}>
          <img src={lightboxSrc} alt="" />
          <button className="btn btn--gold" onClick={() => setLightboxSrc(null)}>Close</button>
        </div>
      )}
    </div>
  );
};

export default BusinessDetail;
