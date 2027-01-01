
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [members, setMembers] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadGroups = async () => {
    try {
      const response = await fetch(`${API_URL}/groups`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load groups');
      }

      setGroups(data.groups || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadGroups();
    }
  }, [token]);

  const createGroup = async (e) => {
    e.preventDefault();
    setError('');

    const memberList = members
      .split(',')
      .map(member => member.trim())
      .filter(Boolean);

    if (!groupName.trim()) {
      setError('Please enter group name.');
      return;
    }

    if (memberList.length < 2 || memberList.length > 6) {
      setError('Please enter 2 to 6 member names, separated by commas.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: groupName.trim(),
          members: memberList
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to create group');
      }

      setGroups(prev => [data.group, ...prev]);
      setGroupName('');
      setMembers('');
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteGroup = async (id) => {
    if (!window.confirm('Are you sure you want to delete this group?')) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/groups/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete group');
      }

      setGroups(prev => prev.filter(group => group._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app">
      <header className="navbar">
        <h1>Split<span>Easy</span></h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <main className="container">
        <section className="welcome">
          <h2>Welcome, {user?.name}! 👋</h2>
          <p>Manage your groups and split expenses easily.</p>
        </section>

        <section className="card">
          <div className="section-heading">
            <div>
              <h2>➕ Create New Group</h2>
              <p>Add a group to start splitting expenses.</p>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <form className="expense-form" onSubmit={createGroup}>
            <div className="form-group">
              <label>Group Name</label>
              <input
                type="text"
                placeholder="e.g. Goa Trip"
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Members (2 to 6)</label>
              <input
                type="text"
                placeholder="e.g. Rahul, Priya, Amit"
                value={members}
                onChange={e => setMembers(e.target.value)}
                required
              />
              <small>Enter member names separated by commas.</small>
            </div>

            <button type="submit" className="expense-btn">
              + Create Group
            </button>
          </form>
        </section>

        <section className="card">
          <div className="section-heading">
            <div>
              <h2>👥 Your Groups</h2>
              <p>Open a group to manage its expenses.</p>
            </div>
            <span className="count">{groups.length} Groups</span>
          </div>

          {loading ? (
            <p className="empty-message">Loading groups...</p>
          ) : groups.length === 0 ? (
            <p className="empty-message">
              No groups yet. Create your first group! 💜
            </p>
          ) : (
            <div className="friend-list">
              {groups.map(group => (
                <div className="card" key={group._id}>
                  <h3>{group.name}</h3>
                  <p>
                    {group.members.length} Members
                  </p>

                  <p>
                    {group.members.join(', ')}
                  </p>

                  <button
                    className="expense-btn"
                    onClick={() => navigate(`/groups/${group._id}`)}
                  >
                    Open Group
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteGroup(group._id)}
                  >
                    Delete Group
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>Made with 💜 | SplitEasy © 2026</p>
      </footer>
    </div>
  );
}

export default Dashboard;
