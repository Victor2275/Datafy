import { useState, useEffect, type SubmitEvent } from 'react';
import './Friends.css';
import logo from "../assets/spotify-logo.svg"

interface FriendsProps {
  userId: string | null;
}

interface FriendUser {
  spotifyId: string;
  displayName: string;
  image: string | null;
}

interface RatingEntry {
  _id: string;
  song_title: string;
  userId: string;
  artist: string;
  genre?: string;
  date_listened?: string;
  mood?: string;
  rating?: number;
  notes?: string;
  created_at?: string;
}

export default function Friends({ userId }: FriendsProps) {
  const [friends, setFriends] = useState<FriendUser[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendUser[]>([]);
  const [newFriendEmail, setNewFriendEmail] = useState('');
  const [expandedFriendId, setExpandedFriendId] = useState<string | null>(null);
  const [friendRatings, setFriendRatings] = useState<Record<string, RatingEntry[]>>({});
  const [ratingsLoading, setRatingsLoading] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    async function fetchFriendsData() {
      try {
        const res = await fetch(`/api/users/${userId}`);
        if (!res.ok) throw new Error('Failed to fetch friends data');

        const data = await res.json();
        setFriends(data.friends || []);
        setFriendRequests(data.friendRequests || []);
      } catch (err: any) {
        console.error(err);
      }
    }

    fetchFriendsData();
  }, [userId]);

  const handleSendRequest = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId || !newFriendEmail.trim()) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/users/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterId: userId,
          recipientEmail: newFriendEmail.trim()
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send request');
      }

      setSuccess('Friend request sent successfully!');
      setNewFriendEmail('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (requesterId: string) => {
    if (!userId) return;

    try {
      const res = await fetch('/api/users/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          requesterId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to accept request');
      }

      const acceptedFriend = friendRequests.find(
        (friend) => friend.spotifyId === requesterId
      );

      setFriendRequests(prev => prev.filter((friend) => friend.spotifyId !== requesterId));

      if (acceptedFriend) {
        setFriends((prev) => [...prev, acceptedFriend]);
      }
    } catch (err: any) {
      console.error(err.message);
      setError(err.message);
    }
  };

  const handleToggleFriend = async (friendId: string) => {
    if (expandedFriendId === friendId) {
      setExpandedFriendId(null);
      return;
    }

    setExpandedFriendId(friendId);

    if (friendRatings[friendId]) {
      return;
    }

    try {
      setRatingsLoading(friendId);

      const res = await fetch(`/api/users/${friendId}/ratings`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch friend ratings');
      }

      setFriendRatings((prev) => ({
        ...prev,
        [friendId]: data.ratings || [],
      }));
    } catch (err: any) {
      console.error(err.message);
      setError(err.message);
    } finally {
      setRatingsLoading(null);
    }
  };

  if (!userId) {
    return <div className="friends-page"><p>Please log in to manage friends.</p></div>;
  }

  return (
    <div className="friends-page">
      <div className="friends-section">
        <h3>Add a Friend</h3>
        <form className="friend-form" onSubmit={handleSendRequest}>
          <input
            type="email"
            className="friend-input"
            placeholder="Enter friend's Spotify email..."
            value={newFriendEmail}
            onChange={(e) => setNewFriendEmail(e.target.value)}
            required
          />
          <button type="submit" className="friend-btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </form>
        {error && <p className="status-msg error">{error}</p>}
        {success && <p className="status-msg success">{success}</p>}
      </div>

      <div className="friends-section">
        <h3>Pending Requests</h3>
        {friendRequests.length === 0 ? (
          <p className="empty-state">No pending requests.</p>
        ) : (
          <div className="friend-list">
            {friendRequests.map(req => (
              <div key={req.spotifyId} className="friend-card">
                <div className="friend-info">
                  <img
                    src={req.image || 'logo'}
                    alt={`${req.displayName}'s avatar`}
                    className="friend-avatar"
                  />
                  <span className="friend-name">{req.displayName}</span>
                </div>
                <button
                  className="friend-btn"
                  onClick={() => handleAcceptRequest(req.spotifyId)}
                >
                  Accept
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Friends List Section */}
      <div className="friends-section">
        <h3>My Friends</h3>
        {friends.length === 0 ? (
          <p className="empty-state">You haven't added any friends yet.</p>
        ) : (
          <div className="friend-list">
            {friends.map((friend) => (
              <div key={friend.spotifyId} className="friend-card-wrapper">
                <div
                  className="friend-card clickable"
                  onClick={() => handleToggleFriend(friend.spotifyId)}
                >
                  <div className="friend-info">
                    <img
                      src={friend.image || logo}
                      alt={`${friend.displayName}'s profile`}
                      className="friend-avatar"
                    />
                    <span className="friend-name">{friend.displayName}</span>
                  </div>
                  <span className="dropdown-arrow">
                    {expandedFriendId === friend.spotifyId ? '▲' : '▼'}
                  </span>
                </div>

                {expandedFriendId === friend.spotifyId && (
                  <div className="friend-dropdown">
                    {ratingsLoading === friend.spotifyId ? (
                      <p>Loading ratings...</p>
                    ) : (friendRatings[friend.spotifyId]?.length ?? 0) === 0 ? (
                      <p className="empty-state">No ratings yet.</p>
                    ) : (
                      <div className="friend-ratings-list">
                        {friendRatings[friend.spotifyId].map((entry) => (
                          <div key={entry._id} className="rating-card">
                            <div className="rating-card-header">
                              <span className="rating-song-title">{entry.song_title}</span>
                              {entry.date_listened && (
                                <span className="rating-date">
                                  {new Date(entry.date_listened).toLocaleDateString()}
                                </span>
                              )}
                            </div>

                            <div className="rating-details">
                              <span className="rating-artist">{entry.artist}</span>
                              {entry.genre && (
                                <span className="rating-genre">{entry.genre}</span>
                              )}
                            </div>

                            <div className="rating-badges">
                              {typeof entry.rating === 'number' && (
                                <span className="rating-badge score">{entry.rating}/10</span>
                              )}
                              {entry.mood && (
                                <span className="rating-badge mood">{entry.mood}</span>
                              )}
                            </div>

                            {entry.notes && (
                              <p className="rating-notes">{entry.notes}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}