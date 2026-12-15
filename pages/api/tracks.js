import { tracks } from '../../lib/mockData';

const MAX_TITLE_LENGTH = 100;
const MAX_ARTIST_LENGTH = 100;
const MAX_GENRE_LENGTH = 50;

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json(tracks);
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ message: `Method ${req.method} Not Allowed` });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const artist = typeof body.artist === 'string' ? body.artist.trim() : '';
  const genre = typeof body.genre === 'string' ? body.genre.trim() : '';
  const releaseDate = typeof body.releaseDate === 'string' ? body.releaseDate.trim() : '';

  const errors = {};
  if (!title) errors.title = 'Track title is required.';
  else if (title.length > MAX_TITLE_LENGTH) errors.title = `Track title must be ${MAX_TITLE_LENGTH} characters or fewer.`;

  if (!artist) errors.artist = 'Artist name is required.';
  else if (artist.length > MAX_ARTIST_LENGTH) errors.artist = `Artist name must be ${MAX_ARTIST_LENGTH} characters or fewer.`;

  if (!genre) errors.genre = 'Genre is required.';
  else if (genre.length > MAX_GENRE_LENGTH) errors.genre = `Genre must be ${MAX_GENRE_LENGTH} characters or fewer.`;

  if (!isValidDate(releaseDate)) errors.releaseDate = 'Release date must be a valid date in YYYY-MM-DD format.';

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please correct the submitted track details.', errors });
  }

  const nextId = tracks.reduce((maxId, track) => Math.max(maxId, Number(track.id) || 0), 0) + 1;
  const newTrack = {
    id: nextId,
    title,
    artist,
    releaseDate,
    genre,
    status: 'Submitted',
  };

  tracks.push(newTrack);
  return res.status(201).json(newTrack);
}
