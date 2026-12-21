
import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [friends, setFriends] = useState(() => {
  const savedFriends = localStorage.getItem('splitEasyFriends')

  return savedFriends
    ? JSON.parse(savedFriends)
    : ['Rasika', 'Aman', 'Riya']
})
  const [newFriend, setNewFriend] = useState('')

  const [expenses, setExpenses] = useState(() => {
  const savedExpenses = localStorage.getItem('splitEasyExpenses')
  return savedExpenses
    ? JSON.parse(savedExpenses)
    : []
})
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('Rasika')

 
useEffect(() => {
  localStorage.setItem(
    'splitEasyFriends',
    JSON.stringify(friends)
  )
}, [friends])

useEffect(() => {
  localStorage.setItem(
    'splitEasyExpenses',
    JSON.stringify(expenses)
  )
}, [expenses])

  // Add Friend
  const addFriend = (e) => {
    e.preventDefault()
    const name = newFriend.trim()

    if (!name) return
    if (friends.length >= 6) {
      alert('Maximum 6 friends allowed!')
      return
    }
    if (friends.some(friend => friend.toLowerCase() === name.toLowerCase())) {
      alert('Friend already exists!')
      return
    }

    setFriends([...friends, name])
    setNewFriend('')
  }

  // Remove Friend
  const removeFriend = (name) => {
    if (friends.length <= 2) {
      alert('At least 2 friends are required!')
      return
    }

    if (expenses.some(expense => expense.paidBy === name)) {
      alert('This friend has recorded expenses. Delete those expenses first.')
      return
    }

    setFriends(friends.filter(friend => friend !== name))
    if (paidBy === name) {
      setPaidBy(friends.find(friend => friend !== name))
    }
  }

  // Add Expense
  const addExpense = (e) => {
    e.preventDefault()

    if (!description.trim()) {
      alert('Please enter expense description!')
      return
    }

    if (!amount || Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      alert('Please enter a valid amount!')
      return
    }

    const newExpense = {
      id: Date.now(),
      description: description.trim(),
      amount: Number(amount),
      paidBy: paidBy
    }

    setExpenses([...expenses, newExpense])
    setDescription('')
    setAmount('')
  }

  // Delete Expense
  const deleteExpense = (id) => {
    setExpenses(expenses.filter(expense => expense.id !== id))
  }

  // Calculate total
  const totalSpent = expenses.reduce(
    (total, expense) => total + expense.amount, 0
  )

  const equalShare = friends.length > 0
    ? totalSpent / friends.length
    : 0
  
  // Calculate each friend's balance
  const balances = friends.map((friend) => {
    const paid = expenses
      .filter((expense) => expense.paidBy === friend)
      .reduce((total, expense) => total + expense.amount, 0)

    const share = equalShare
    const balance = Math.round((paid - share) * 100) / 100

    return {
      name: friend,
      paid,
      share,
      balance
    }
  })

  // Separate debtors and creditors
  const debtors = balances
    .filter((person) => person.balance < -0.01)
    .map((person) => ({
      name: person.name,
      amount: -person.balance
    }))

  const creditors = balances
    .filter((person) => person.balance > 0.01)
    .map((person) => ({
      name: person.name,
      amount: person.balance
    }))

  // Calculate who pays whom
  const settlements = []
  let debtorIndex = 0
  let creditorIndex = 0

  while (
    debtorIndex < debtors.length &&
    creditorIndex < creditors.length
  ) {
    const amount = Math.min(
      debtors[debtorIndex].amount,
      creditors[creditorIndex].amount
    )

    settlements.push({
      from: debtors[debtorIndex].name,
      to: creditors[creditorIndex].name,
      amount: Math.round(amount * 100) / 100
    })

    debtors[debtorIndex].amount =
      Math.round((debtors[debtorIndex].amount - amount) * 100) / 100

    creditors[creditorIndex].amount =
      Math.round((creditors[creditorIndex].amount - amount) * 100) / 100

    if (debtors[debtorIndex].amount < 0.01) {
      debtorIndex++
    }

    if (creditors[creditorIndex].amount < 0.01) {
      creditorIndex++
    }
  }


  return (
    <div className="app">

      <header className="navbar">
        <h1>Split<span>Easy</span></h1>
        <p>Split expenses, not friendships! 💜</p>
      </header>

      <main className="container">

        <section className="welcome">
          <h2>Welcome to SplitEasy 👋</h2>
          <p>Manage shared expenses with your friends easily.</p>
        </section>

        {/* Friends Group */}
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>👥 Your Group</h2>
              <p>Add your friends to start splitting.</p>
            </div>
            <span className="count">{friends.length}/6 Members</span>
          </div>

          <form className="friend-form" onSubmit={addFriend}>
            <input
              type="text"
              placeholder="Enter friend's name"
              value={newFriend}
              onChange={(e) => setNewFriend(e.target.value)}
              disabled={friends.length >= 6}
            />
            <button type="submit" disabled={friends.length >= 6}>
              + Add Friend
            </button>
          </form>

          <div className="friend-list">
            {friends.map((friend) => (
              <div className="friend-item" key={friend}>
                <div className="friend-avatar">
                  {friend.charAt(0).toUpperCase()}
                </div>
                <span>{friend}</span>
                <button
                  className="remove-btn"
                  onClick={() => removeFriend(friend)}
                  aria-label={`Remove ${friend}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Expense Form */}
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>💰 Add Expense</h2>
              <p>Record your shared expenses here.</p>
            </div>
          </div>

          <form className="expense-form" onSubmit={addExpense}>

            <div className="form-group">
              <label>Expense Description</label>
              <input
                type="text"
                placeholder="e.g. Dinner, Shopping, Travel"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Paid By</label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
              >
                {friends.map(friend => (
                  <option key={friend} value={friend}>
                    {friend}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="expense-btn">
              + Add Expense
            </button>

          </form>
        </section>

        {/* Expense List */}
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>📋 Expense List</h2>
              <p>All your recorded expenses.</p>
            </div>
            <span className="count">
              {expenses.length} Expenses
            </span>
          </div>

          {expenses.length === 0 ? (
            <p className="empty-message">
              No expenses added yet. Add your first expense! 💜
            </p>
          ) : (
            <div className="expense-list">
              {expenses.map(expense => (
                <div className="expense-item" key={expense.id}>
                  <div className="expense-info">
                    <h3>{expense.description}</h3>
                    <p>Paid by {expense.paidBy}</p>
                  </div>

                  <strong>
                    ₹{expense.amount.toFixed(2)}
                  </strong>

                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense.id)}
                    aria-label="Delete expense"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Total */}
        <section className="card total-card">
          <h2>💜 Total Expenses</h2>
          <h1>₹{totalSpent.toFixed(2)}</h1>
          <p>
            Equal share per person: ₹{equalShare.toFixed(2)}
          </p>
        </section>

        {/* Balance Summary */}
        <section className="card">
          <div className="section-heading">
            <div>
              <h2>💸 Balance Summary</h2>
              <p>See who owes whom.</p>
            </div>
          </div>

          <div className="balance-list">
            {balances.map((person) => (
              <div className="balance-item" key={person.name}>
                <div>
                  <h3>{person.name}</h3>
                  <p>
                    Paid: ₹{person.paid.toFixed(2)}
                  </p>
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
                    <span className="settled">
                      Settled ✓
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="settlement-section">
            <h3>🤝 Who Pays Whom?</h3>

            {settlements.length === 0 ? (
              <p className="empty-message">
                Everyone is settled! 🎉
              </p>
            ) : (
              settlements.map((item, index) => (
                <div className="settlement-item" key={index}>
                  <span>{item.from}</span>
                  <span className="arrow">→</span>
                  <span>{item.to}</span>
                  <strong>
                    ₹{item.amount.toFixed(2)}
                  </strong>
                </div>
              ))
            )}
          </div>
        </section>


      </main>

      <footer>
        <p>Made with 💜 | SplitEasy © 2026</p>
      </footer>

    </div>
  )
}

export default App
