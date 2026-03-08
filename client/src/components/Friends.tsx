import { useState, useEffect, type SubmitEvent} from 'react';
import './Friends.css';

interface FriendsProps {
  userId: string | null;
}

export default function Friends({ userId }: FriendsProps) {
  const [friends, setFriends] = useState<string[]>([]);
  const [friendRequests, setFriendRequests] = useState<string[]>([]);
  const [newFriendEmail, setNewFriendEmail] = useState('');
  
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
          userId: userId,
          requesterId: requesterId
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to accept request');
      }

      setFriendRequests(prev => prev.filter(id => id !== requesterId));
      setFriends(prev => [...prev, requesterId]);
      
    } catch (err: any) {
      console.error(err.message);
      setError(err.message);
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
            {friendRequests.map(reqId => (
              <div key={reqId} className="friend-card">
                <span className="friend-id">Spotify ID: {reqId}</span>
                <button 
                  className="friend-btn" 
                  onClick={() => handleAcceptRequest(reqId)}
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
            {friends.map(friendId => (
              <div key={friendId} className="friend-card">
                <span className="friend-id">Spotify ID: {friendId}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}