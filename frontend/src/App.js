import React, { useState, useEffect } from 'react';
import { CheckCircle, TrendingUp, Users, Vote, LogOut, BarChart3 } from 'lucide-react';

const API_URL = 'http://localhost:8080/api';

const Logo = ({ size = 'md' }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };
  return (
    <div className={`${sizes[size]} relative animate-pulse`}>
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg transform rotate-45"></div>
      <div className="absolute inset-2 bg-white rounded-lg flex items-center justify-center transform rotate-45">
        <Vote className="w-6 h-6 text-blue-600 transform -rotate-45" />
      </div>
    </div>
  );
};

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  return (
    <div className={`fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-in`}>
      {message}
    </div>
  );
};

const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'VOTER' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isLogin ? { username: formData.username, password: formData.password } : formData)
      });

      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        onLogin(data);
      } else {
        setError(typeof data === 'string' ? data : 'Authentication failed');
      }
    } catch (err) {
      setError('Server error. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex justify-center mb-4"><Logo size="lg" /></div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">E-Voting System</h1>
          <p className="text-gray-600 mt-2">Secure, Transparent, Democratic</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg transition-all ${isLogin ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600'}`}>Login</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg transition-all ${!isLogin ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-600'}`}>Register</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all" required />
            {!isLogin && <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all" required />}
            <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all" required />
            {!isLogin && <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all"><option value="VOTER">Voter</option><option value="ADMIN">Admin</option></select>}
            {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
            <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-1 transition-all disabled:opacity-50">{loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}</button>
          </form>
        </div>
      </div>
    </div>
  );
};

const VoterDashboard = ({ user, onLogout }) => {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [stats, setStats] = useState(null);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadElections();
  }, []);

  const loadElections = async () => {
    try {
      const response = await fetch(`${API_URL}/elections/active`);
      const data = await response.json();
      setElections(data);
    } catch (err) {
      console.error('Failed to load elections', err);
    }
  };

  const loadElectionDetails = async (electionId) => {
    try {
      const token = localStorage.getItem('token');
      const [candidatesRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/candidates/election/${electionId}`),
        fetch(`${API_URL}/elections/${electionId}/stats`, { headers: { 'Authorization': `Bearer ${token}` }})
      ]);
      const candidatesData = await candidatesRes.json();
      const statsData = await statsRes.json();
      setCandidates(candidatesData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load election details', err);
    }
  };

  const handleVote = async (candidateId) => {
    if (!window.confirm('Are you sure you want to cast your vote?')) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/votes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ electionId: selectedElection.id, candidateId: candidateId })
      });
      const data = await response.json();
      if (response.ok) {
        setToast({ message: 'Vote cast successfully! 🎉', type: 'success' });
        loadElectionDetails(selectedElection.id);
      } else {
        setToast({ message: data.message || 'Failed to cast vote', type: 'error' });
      }
    } catch (err) {
      setToast({ message: 'Server error. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (selectedElection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <button onClick={() => setSelectedElection(null)} className="text-blue-600 hover:text-blue-700 font-semibold">← Back to Elections</button>
            <button onClick={onLogout} className="flex items-center gap-2 text-gray-600 hover:text-gray-800"><LogOut className="w-5 h-5" />Logout</button>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">{selectedElection.title}</h2>
            <p className="text-gray-600 mb-6">{selectedElection.description}</p>
            {stats && (
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4"><div className="text-blue-600 font-semibold">Total Votes</div><div className="text-2xl font-bold text-gray-800">{stats.totalVotes}</div></div>
                <div className="bg-purple-50 rounded-lg p-4"><div className="text-purple-600 font-semibold">Candidates</div><div className="text-2xl font-bold text-gray-800">{stats.totalCandidates}</div></div>
                <div className="bg-green-50 rounded-lg p-4"><div className="text-green-600 font-semibold">Status</div><div className="text-2xl font-bold text-gray-800">{stats.hasVoted ? '✓ Voted' : 'Pending'}</div></div>
              </div>
            )}
            {stats?.hasVoted && <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3"><CheckCircle className="w-6 h-6 text-green-600" /><span className="text-green-800 font-semibold">You have already voted in this election</span></div>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
                <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                  <img src={candidate.imageUrl || 'https://i.pravatar.cc/300'} alt={candidate.name} className="w-32 h-32 rounded-full border-4 border-white object-cover" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{candidate.name}</h3>
                  <p className="text-sm text-blue-600 font-semibold mb-3">{candidate.party}</p>
                  <p className="text-gray-600 text-sm mb-4">{candidate.bio}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-600" /><span className="text-gray-700 font-semibold">{candidate.voteCount} votes</span></div>
                  </div>
                  <button onClick={() => handleVote(candidate.id)} disabled={stats?.hasVoted || loading} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed">{stats?.hasVoted ? 'Already Voted' : 'Vote Now'}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4"><Logo size="md" /><div><h1 className="text-3xl font-bold text-gray-800">Voter Dashboard</h1><p className="text-gray-600">Welcome, {user.username}!</p></div></div>
          <button onClick={onLogout} className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow hover:shadow-lg transition-all"><LogOut className="w-5 h-5" />Logout</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {elections.map((election) => (
            <div key={election.id} onClick={() => { setSelectedElection(election); loadElectionDetails(election.id); }} className="bg-white rounded-xl shadow-lg p-6 cursor-pointer transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center"><Vote className="w-6 h-6 text-white" /></div>
                <div className="flex-1"><h3 className="text-lg font-bold text-gray-800">{election.title}</h3><span className="text-xs text-green-600 font-semibold">Active</span></div>
              </div>
              <p className="text-gray-600 text-sm mb-4">{election.description}</p>
              <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg font-semibold hover:shadow-lg transition-all">View & Vote</button>
            </div>
          ))}
        </div>
        {elections.length === 0 && <div className="text-center py-12"><Vote className="w-16 h-16 text-gray-400 mx-auto mb-4" /><p className="text-gray-600 text-lg">No active elections at the moment</p></div>}
      </div>
    </div>
  );
};

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('elections');
  const [elections, setElections] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (activeTab === 'elections') {
        const response = await fetch(`${API_URL}/elections`, { headers: { 'Authorization': `Bearer ${token}` }});
        const data = await response.json();
        setElections(data);
      } else if (activeTab === 'candidates') {
        const response = await fetch(`${API_URL}/candidates`, { headers: { 'Authorization': `Bearer ${token}` }});
        const data = await response.json();
        setCandidates(data);
      }
    } catch (err) {
      console.error('Failed to load data', err);
    }
  };

  const handleCreateElection = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/elections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setToast({ message: 'Election created successfully!', type: 'success' });
        setShowModal(false);
        loadData();
        setFormData({});
      }
    } catch (err) {
      setToast({ message: 'Failed to create election', type: 'error' });
    }
  };

  const handleCreateCandidate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setToast({ message: 'Candidate added successfully!', type: 'success' });
        setShowModal(false);
        loadData();
        setFormData({});
      }
    } catch (err) {
      setToast({ message: 'Failed to add candidate', type: 'error' });
    }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;
    try {
      const token = localStorage.getItem('token');
      const endpoint = type === 'election' ? 'elections' : 'candidates';
      const response = await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }});
      if (response.ok) {
        setToast({ message: `${type} deleted successfully!`, type: 'success' });
        loadData();
      }
    } catch (err) {
      setToast({ message: `Failed to delete ${type}`, type: 'error' });
    }
  };

  const openModal = (type) => {
    setModalType(type);
    setFormData({});
    setShowModal(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4"><Logo size="md" /><div><h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1><p className="text-gray-600 text-sm">Manage elections and candidates</p></div></div>
            <button onClick={onLogout} className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all"><LogOut className="w-5 h-5" />Logout</button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-4 mb-8">
          <button onClick={() => setActiveTab('elections')} className={`px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === 'elections' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50'}`}><BarChart3 className="w-5 h-5 inline mr-2" />Elections</button>
          <button onClick={() => setActiveTab('candidates')} className={`px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === 'candidates' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50'}`}><Users className="w-5 h-5 inline mr-2" />Candidates</button>
        </div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{activeTab === 'elections' ? 'Elections' : 'Candidates'}</h2>
          <button onClick={() => openModal(activeTab === 'elections' ? 'election' : 'candidate')} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all">+ Add New</button>
        </div>
        {activeTab === 'elections' && (
          <div className="grid grid-cols-1 gap-6">
            {elections.map((election) => (
              <div key={election.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">{election.title}</h3>
                    <p className="text-gray-600 mb-4">{election.description}</p>
                    <div className="flex gap-4 text-sm">
                      <span className={`px-3 py-1 rounded-full ${election.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{election.isActive ? 'Active' : 'Inactive'}</span>
                      <span className="text-gray-500">{new Date(election.startDate).toLocaleDateString()} - {new Date(election.endDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(election.id, 'election')} className="text-red-600 hover:text-red-700 font-semibold">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'candidates' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
                <div className="h-32 bg-gradient-to-br from-blue-400 to-purple-500"></div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{candidate.name}</h3>
                  <p className="text-sm text-blue-600 font-semibold mb-3">{candidate.party}</p>
                  <p className="text-gray-600 text-sm mb-4">{candidate.bio}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">{candidate.voteCount} votes</span>
                    <button onClick={() => handleDelete(candidate.id, 'candidate')} className="text-red-600 hover:text-red-700 text-sm font-semibold">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full animate-slide-up">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Add New {modalType === 'election' ? 'Election' : 'Candidate'}</h3>
            <form onSubmit={modalType === 'election' ? handleCreateElection : handleCreateCandidate} className="space-y-4">
              {modalType === 'election' ? (
                <>
                  <input type="text" placeholder="Election Title" value={formData.title || ''} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                  <textarea placeholder="Description" value={formData.description || ''} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" rows="3" required />
                  <input type="datetime-local" value={formData.startDate || ''} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                  <input type="datetime-local" value={formData.endDate || ''} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                </>
              ) : (
                <>
                  <input type="text" placeholder="Candidate Name" value={formData.name || ''} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                  <input type="text" placeholder="Party" value={formData.party || ''} onChange={(e) => setFormData({...formData, party: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                  <textarea placeholder="Bio" value={formData.bio || ''} onChange={(e) => setFormData({...formData, bio: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" rows="3" required />
                  <input type="number" placeholder="Election ID" value={formData.electionId || ''} onChange={(e) => setFormData({...formData, electionId: parseInt(e.target.value)})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" required />
                  <input type="url" placeholder="Image URL (optional)" value={formData.imageUrl || ''} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none" />
                </>
              )}
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-all">Cancel</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  if (user.role === 'ADMIN') {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return <VoterDashboard user={user} onLogout={handleLogout} />;
}