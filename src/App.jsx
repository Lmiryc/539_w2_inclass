import { useEffect, useState } from 'react';

const destinations = [
  {
    name: 'Lake Tahoe',
    eyebrow: 'California · Nevada',
    description:
      'A blue-water escape where mountain air, snow days, and quiet shoreline mornings all meet.',
    image: '/images/tahoe_beach_retreat_aerial.jpg',
    tags: ['Snow days', 'Inner tubing', 'Hiking'],
    featured: true
  },
  {
    name: 'Ann Arbor',
    eyebrow: 'Michigan',
    description:
      'A warm, walkable college town with spirited Saturdays, neighborhood cafés, and fresh snow.',
    image: '/images/nature-river.gif',
    tags: ['University of Michigan', 'Northwood V', 'Snow']
  },
  {
    name: 'Shanghai',
    eyebrow: 'China',
    description:
      'A favorite city for unforgettable food, thoughtful cultural experiences, and endless shopping.',
    image: '/images/laketahoe.jpeg',
    tags: ['Food', 'Culture', 'Shopping']
  }
];

function App() {
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(true);
  const [commentError, setCommentError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', text: '', destination: 'Lake Tahoe' });

  useEffect(() => {
    fetch('/api/comments')
      .then((response) => {
        if (!response.ok) throw new Error('Unable to load comments.');
        return response.json();
      })
      .then(setComments)
      .catch(() => setCommentError('Comments are unavailable right now.'))
      .finally(() => setLoadingComments(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setCommentError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to save your comment.');
      setComments((current) => [data, ...current]);
      setForm({ name: '', text: '', destination: form.destination });
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Wander Notes home">
          <span className="brand-mark">✦</span>
          <span>Wander Notes</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#destinations">Destinations</a>
          <a href="#journal">Journal</a>
          <a className="nav-pill" href="#comments">Share a note <span>↗</span></a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="kicker">A small travel journal</p>
            <h1>Places that<br /><em>stay with you.</em></h1>
            <p className="hero-intro">
              A collection of favorite corners of the world, from mountain mornings
              to bright city nights.
            </p>
            <a className="primary-button" href="#destinations">Explore the places <span>↓</span></a>
          </div>
          <div className="hero-image-wrap">
            <img src="/images/StatelineLakeTahoeCam.jpg" alt="Aerial view of Lake Tahoe and the surrounding mountains" />
            <div className="image-caption"><span>01</span><span>Lake Tahoe, USA</span></div>
          </div>
        </section>

        <section className="intro-row" id="journal">
          <p className="section-number">01 / 03</p>
          <div>
            <p className="kicker">Why I travel</p>
            <h2>Every place leaves<br />a different kind of mark.</h2>
          </div>
          <p className="intro-detail">These are the places I return to in my mind — and the ones I hope to visit again soon. Take a look around and leave a note of your own.</p>
        </section>

        <section className="destinations" id="destinations">
          {destinations.map((destination, index) => (
            <article className={`destination-card ${destination.featured ? 'featured' : ''}`} key={destination.name}>
              <div className="card-image-wrap">
                <img src={destination.image} alt={`${destination.name} travel scene`} />
                <span className="card-index">0{index + 1}</span>
              </div>
              <div className="card-content">
                <p className="kicker">{destination.eyebrow}</p>
                <h3>{destination.name}</h3>
                <p>{destination.description}</p>
                <div className="tag-list">
                  {destination.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="comments-section" id="comments">
          <div className="comments-heading">
            <p className="kicker">The guest book</p>
            <h2>Leave a little<br /><em>something behind.</em></h2>
            <p>Have a favorite place of your own? Add it to the journal.</p>
          </div>
          <form className="comment-form" onSubmit={handleSubmit}>
            <label>Name<input required maxLength="80" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Your name" /></label>
            <label>Favorite place<select value={form.destination} onChange={(event) => setForm({ ...form, destination: event.target.value })}>{destinations.map((destination) => <option key={destination.name}>{destination.name}</option>)}</select></label>
            <label className="full-width">Your note<textarea required maxLength="500" rows="4" value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} placeholder="Tell us what makes it special..." /></label>
            <button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Add to the guest book'} <span>↗</span></button>
            {commentError && <p className="form-message error">{commentError}</p>}
          </form>
        </section>

        <section className="comment-list" aria-live="polite">
          <div className="list-heading"><span>Notes from fellow travelers</span><span>{comments.length} {comments.length === 1 ? 'note' : 'notes'}</span></div>
          {loadingComments && <p className="empty-state">Loading notes...</p>}
          {!loadingComments && !comments.length && <p className="empty-state">Be the first to leave a note.</p>}
          {comments.map((comment) => (
            <article className="comment" key={comment.id}>
              <div className="comment-meta"><strong>{comment.name}</strong><span>{comment.destination}</span></div>
              <p>{comment.text}</p>
              <time dateTime={comment.created_at}>{new Date(comment.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time>
            </article>
          ))}
        </section>
      </main>

      <footer><span>Wander Notes</span><span>Made for the places worth remembering.</span></footer>
    </div>
  );
}

export default App;
