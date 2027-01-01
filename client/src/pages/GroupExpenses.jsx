
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api';

function GroupExpenses() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const groupResponse = await fetch(`${API_URL}/groups`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const groupData = await groupResponse.json();

        if (!groupResponse.ok) {
          throw new Error(groupData.message || 'Unable to load groups');
        }

        const currentGroup = groupData.groups.find(
          item => item._id === id
        );

        if (!currentGroup) {
          throw new Error('Group not found');
        }

        setGroup(currentGroup);
        setPaidBy(currentGroup.members[0] || '');

        const expenseResponse = await fetch(
          `${API_URL}/groups/${id}/expenses`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const expenseData = await expenseResponse.json();

        if (!expenseResponse.ok) {
          throw new Error(expenseData.message || 'Unable to load expenses');
        }

        setExpenses(expenseData.expenses || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      loadData();
    }
  }, [id, token]);

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setPaidBy(group?.members[0] || '');
    setEditingId(null);
  };

  const saveExpense = async (e) => {
    e.preventDefault();
    setError('');

    if (!description.trim() || !paidBy) {
      setError('Please enter all expense details.');
      return;
    }

    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }

    const expenseData = {
      description: description.trim(),
      amount: Number(amount),
      paidBy
    };

    try {
      const url = editingId
        ? `${API_URL}/groups/${id}/expenses/${editingId}`
        : `${API_URL}/groups/${id}/expenses`;

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(expenseData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save expense');
      }

      if (editingId) {
        setExpenses(prev =>
          prev.map(item =>
            item._id === editingId ? data.expense : item
          )
        );
      } else {
        setExpenses(prev => [data.expense, ...prev]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    }
  };

  const editExpense = (expense) => {
    setEditingId(expense._id);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setPaidBy(expense.paidBy);
    setError('');
  };

  const deleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/groups/${id}/expenses/${expenseId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete expense');
      }

      setExpenses(prev =>
        prev.filter(item => item._id !== expenseId)
      );

      if (editingId === expenseId) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const totalSpent = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const equalShare = group?.members.length
    ? totalSpent / group.members.length
    : 0;

  const balances = (group?.members || []).map(member => {
    const paid = expenses
      .filter(expense => expense.paidBy === member)
      .reduce((total, expense) => total + Number(expense.amount), 0);

    return {
      name: member,
      paid,
      balance: paid - equalShare
    };
  });

  if (loading) {
    return <p className="empty-message">Loading group...</p>;
  }

  if (!group) {
    return (
      <div className="container">
        <p className="auth-error">{error || 'Group not found.'}</p>
        <button onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <h1>Split<span>Easy</span></h1>
        <button onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </header>

      <main className="container">
        <section className="welcome">
          <h2>{group.name} 👥</h2>
          <p>Manage expenses for this group.</p>
          <p>Members: {group.members.join(', ')}</p>
        </section>

        <section className="card">
          <div className="section-heading">
            <div>
              <h2>{editingId ? '✏️ Edit Expense' : '💰 Add Expense'}</h2>
              <p>Enter the shared expense details.</p>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <form className="expense-form" onSubmit={saveExpense}>
            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                placeholder="e.g. Dinner, Travel"
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Paid By</label>
              <select
                value={paidBy}
                onChange={e => setPaidBy(e.target.value)}
                required
              >
                {group.members.map(member => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="expense-btn">
              {editingId ? 'Update Expense' : '+ Add Expense'}
            </button>

            {editingId && (
              <button type="button" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </form>
        </section>

        <section className="card">
          <div className="section-heading">
            <div>
              <h2>📋 Expense List</h2>
              <p>All group expenses.</p>
            </div>
            <span className="count">{expenses.length} Expenses</span>
          </div>

          {expenses.length === 0 ? (
            <p className="empty-message">No expenses added yet.</p>
          ) : (
            <div className="expense-list">
              {expenses.map(expense => (
                <div className="expense-item" key={expense._id}>
                  <div className="expense-info">
                    <h3>{expense.description}</h3>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <strong>
                    ₹{Number(expense.amount).toFixed(2)}
                  </strong>

                  <button
                    className="expense-btn"
                    onClick={() => editExpense(expense)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card total-card">
          <h2>💜 Total Expenses</h2>
          <h1>₹{totalSpent.toFixed(2)}</h1>
          <p>
            Equal share per person: ₹{equalShare.toFixed(2)}
          </p>
        </section>

        <section className="card">
          <h2>💸 Balance Summary</h2>

          <div className="balance-list">
            {balances.map(person => (
              <div className="balance-item" key={person.name}>
                <div>
                  <h3>{person.name}</h3>
                  <p>Paid: ₹{person.paid.toFixed(2)}</p>
                </div>

                <div className="balance-details">
                  {person.balance > 0.01 ? (
                    <span className="get-money">
                      Gets ₹{person.balance.toFixed(2)}
                    </span>
                  ) : person.balance < -0.01 ? (
                    <span className="owe-money">
                      Owes ₹{Math.abs(person.balance).toFixed(2)}
                    </span>
                  ) : (
                    <span className="settled">Settled ✓</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <p>Made with 💜 | SplitEasy © 2026</p>
      </footer>
    </div>
  );
}

export default GroupExpenses;
