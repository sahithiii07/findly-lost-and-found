
import { useState, useEffect } from 'react'
import './App.css'

function findMatches(lostItem, foundReports) {
  return foundReports.map((foundItem) => {
    let score = 0

    if (lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
      score += 40
    }

    if (
      lostItem.itemName.toLowerCase().includes(foundItem.itemName.toLowerCase()) ||
      foundItem.itemName.toLowerCase().includes(lostItem.itemName.toLowerCase())
    ) {
      score += 30
    }

    if (lostItem.location.toLowerCase() === foundItem.location.toLowerCase()) {
      score += 20
    }

    const lostWords = lostItem.description.toLowerCase().split(' ')
    const foundWords = foundItem.description.toLowerCase().split(' ')

    const commonWords = lostWords.filter(
      (word) => word.length > 3 && foundWords.includes(word)
    )

    if (commonWords.length > 0) {
      score += 10
    }

    return { ...foundItem, score }
  }).filter((item) => item.score >= 40)
}

function App() {
  const [reportType, setReportType] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [filterCategory, setFilterCategory] = useState('All')

  // Reports are loaded from LocalStorage
  const [reports, setReports] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('findlyReports')) || []
    } catch {
      return []
    }
  })

  // Separate state for the report currently being edited
  const [editingReport, setEditingReport] = useState(null)

  useEffect(() => {
    localStorage.setItem('findlyReports', JSON.stringify(reports))
  }, [reports])

  // Open the edit popup
  function handleEdit(report) {
    setEditingReport({ ...report })
  }

  // Update fields inside the popup
  function handleEditChange(event) {
    const { name, value } = event.target

    setEditingReport((previousReport) => ({
      ...previousReport,
      [name]: value
    }))
  }

  // Save edited report
  function handleSaveEdit(event) {
    event.preventDefault()

    if (!editingReport.itemName.trim()) {
      alert('Please enter an item name.')
      return
    }

    setReports((previousReports) =>
      previousReports.map((item) =>
        item.id === editingReport.id
          ? {
              ...editingReport,
              itemName: editingReport.itemName.trim(),
              location: editingReport.location.trim(),
              description: editingReport.description.trim(),
              contact: editingReport.contact.trim()
            }
          : item
      )
    )

    setEditingReport(null)
    alert('Report updated successfully!')
  }

  function handleDelete(reportId) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this report?'
    )

    if (confirmDelete) {
      setReports((previousReports) =>
        previousReports.filter((item) => item.id !== reportId)
      )
    }
  }

  function handleRecover(reportId) {
    setReports((previousReports) =>
      previousReports.map((item) =>
        item.id === reportId
          ? { ...item, status: 'Recovered' }
          : item
      )
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.target)

    const newReport = {
      id: Date.now(),
      type: reportType,
      itemName: formData.get('itemName').trim(),
      category: formData.get('category'),
      description: formData.get('description').trim(),
      location: formData.get('location').trim(),
      date: formData.get('date'),
      contact: formData.get('contact').trim(),
      verificationDetail: formData.get('verificationDetail') || '',
      status: 'Pending'
    }

    setReports((previousReports) => [
      ...previousReports,
      newReport
    ])

    event.target.reset()
    setReportType('')

    alert('Your report has been submitted successfully!')
  }

  const lostReports = reports.filter(
    (report) => report.type === 'Lost'
  )

  const foundReports = reports.filter(
    (report) => report.type === 'Found'
  )

  const filteredReports = reports.filter((report) => {
    const matchesSearch = report.itemName
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const matchesType =
      filterType === 'All' || report.type === filterType

    const matchesCategory =
      filterCategory === 'All' ||
      report.category === filterCategory

    return matchesSearch && matchesType && matchesCategory
  })

  const matches = lostReports.map((lostItem) => ({
    lostItem,
    matches: findMatches(lostItem, foundReports)
  })).filter((entry) => entry.matches.length > 0)

  const totalReports = reports.length
  const totalLost = lostReports.length
  const totalFound = foundReports.length

  const totalRecovered = reports.filter(
    (report) => report.status === 'Recovered'
  ).length

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          🔎 Findly<span>.</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#how">How it works</a>
          <a href="#my-reports">My Reports</a>
        </div>

        <a href="#report-form" className="nav-button">
          Get Started →
        </a>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hero-content">

          <div className="tag">
            ✨ SMART LOST & FOUND
          </div>

          <h1>
            Lost something?
            <br />
            <span>Let's find it.</span>
          </h1>

          <p>
            Finding your lost belongings shouldn't be difficult.
            Findly connects lost and found items to help reunite
            people with what matters.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-button"
              onClick={() => {
                setReportType('Lost')
                document.getElementById('report-form').scrollIntoView()
              }}
            >
              I Lost Something →
            </button>

            <button
              className="secondary-button"
              onClick={() => {
                setReportType('Found')
                document.getElementById('report-form').scrollIntoView()
              }}
            >
              I Found Something
            </button>
          </div>

          <div className="trust-text">
            🔒 Smart matching • Safe recovery • Simple process
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle">
            <div className="search-icon">🔍</div>
            <div className="floating-item item-one">👛</div>
            <div className="floating-item item-two">🎧</div>
            <div className="floating-item item-three">📱</div>
            <div className="floating-item item-four">🔑</div>
          </div>

          <div className="match-card">
            <span>✨</span>
            <div>
              <strong>Smart Matching</strong>
              <small>Helping lost items find their way home</small>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard */}
      <section className="dashboard">
        <div className="section-heading">
          <span>FINDLY OVERVIEW</span>
          <h2>Your Dashboard</h2>
          <p>A quick overview of all reported items.</p>
        </div>

        <div className="report-cards">
          <div className="report-card">
            <div className="card-icon">📋</div>
            <h3>Total Reports</h3>
            <h2>{totalReports}</h2>
          </div>

          <div className="report-card">
            <div className="card-icon">🔍</div>
            <h3>Lost Items</h3>
            <h2>{totalLost}</h2>
          </div>

          <div className="report-card">
            <div className="card-icon">🎁</div>
            <h3>Found Items</h3>
            <h2>{totalFound}</h2>
          </div>

          <div className="report-card">
            <div className="card-icon">✅</div>
            <h3>Recovered Items</h3>
            <h2>{totalRecovered}</h2>
          </div>
        </div>
      </section>

      {/* Report Options */}
      <section className="reports">
        <div className="section-heading">
          <span>GET STARTED</span>
          <h2>How can we help you?</h2>
          <p>Choose what you want to do today.</p>
        </div>

        <div className="report-cards">
          <div className="report-card">
            <div className="card-icon">🔍</div>
            <h3>I lost something</h3>
            <p>Tell us what you lost so we can help find it.</p>

            <button onClick={() => {
              setReportType('Lost')
              document.getElementById('report-form').scrollIntoView()
            }}>
              Report Lost Item →
            </button>
          </div>

          <div className="report-card">
            <div className="card-icon">🎁</div>
            <h3>I found something</h3>
            <p>Report an item you found and help its owner.</p>

            <button onClick={() => {
              setReportType('Found')
              document.getElementById('report-form').scrollIntoView()
            }}>
              Report Found Item →
            </button>
          </div>
        </div>
      </section>

      {/* Reporting Form */}
      <section className="form-section" id="report-form">
        <div className="section-heading">
          <span>SUBMIT A REPORT</span>
          <h2>Tell us about the item</h2>
          <p>Fill in the details below.</p>
        </div>

        {reportType ? (
          <form className="report-form" onSubmit={handleSubmit}>
            <h3>{reportType} Item Report</h3>

            <label>Item Name</label>
            <input
              type="text"
              name="itemName"
              placeholder="Example: Black wallet"
              required
            />

            <label>Category</label>
            <select name="category" required defaultValue="">
              <option value="" disabled>Select a category</option>
              <option>Electronics</option>
              <option>Wallets and Bags</option>
              <option>Clothing</option>
              <option>Documents</option>
              <option>Keys</option>
              <option>Jewellery</option>
              <option>Other</option>
            </select>

            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item. Include its colour, brand or other details."
              required
            />

            {reportType === 'Lost' && (
              <>
                <label>Private Ownership Verification Detail</label>
                <textarea
                  name="verificationDetail"
                  placeholder="Enter a detail only the real owner would know."
                  required
                />
                <small>
                  This detail is stored in this browser and is not
                  displayed on report cards. It is not securely protected.
                </small>
              </>
            )}

            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Where was it lost or found?"
              required
            />

            <label>Date</label>
            <input type="date" name="date" required />

            <label>Contact Details</label>
            <input
              type="text"
              name="contact"
              placeholder="Your phone number or email"
              required
            />

            <button type="submit">Submit Report →</button>

            <button
              type="button"
              className="cancel-button"
              onClick={() => setReportType('')}
            >
              Cancel
            </button>
          </form>
        ) : (
          <p className="choose-message">
            Choose "I Lost Something" or "I Found Something" above
            to open the reporting form.
          </p>
        )}
      </section>

      {/* Submitted Reports */}
      <section className="my-reports" id="my-reports">
        <div className="search-controls">
          <input
            type="text"
            placeholder="🔍 Search by item name..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
          >
            <option value="All">All Reports</option>
            <option value="Lost">Lost Items</option>
            <option value="Found">Found Items</option>
          </select>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Wallets and Bags">Wallets and Bags</option>
            <option value="Clothing">Clothing</option>
            <option value="Documents">Documents</option>
            <option value="Keys">Keys</option>
            <option value="Jewellery">Jewellery</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="section-heading">
          <span>FINDLY RECORDS</span>
          <h2>Submitted Reports</h2>
          <p>Reports saved on this browser.</p>
        </div>

        {reports.length === 0 ? (
          <p className="choose-message">
            No reports yet. Be the first to submit one!
          </p>
        ) : filteredReports.length === 0 ? (
          <p className="choose-message">
            No reports match your search or filters.
          </p>
        ) : (
          <div className="report-cards">
            {filteredReports.map((report) => (
              <div className="report-card" key={report.id}>
                <div className="card-icon">
                  {report.type === 'Lost' ? '🔍' : '🎁'}
                </div>

                <span className="report-type">
                  {report.type} Item
                </span>

                <h3>{report.itemName}</h3>

                <p><strong>Category:</strong> {report.category}</p>
                <p><strong>Description:</strong> {report.description}</p>
                <p><strong>Location:</strong> {report.location}</p>
                <p><strong>Date:</strong> {report.date}</p>
                <p><strong>Contact:</strong> {report.contact}</p>
                <p><strong>Status:</strong> {report.status || 'Pending'}</p>

                <div className="report-actions">
                  <button
                    onClick={() => handleRecover(report.id)}
                    disabled={report.status === 'Recovered'}
                  >
                    {report.status === 'Recovered'
                      ? '✓ Recovered'
                      : 'Mark as Recovered'}
                  </button>

                  <button onClick={() => handleEdit(report)}>
                    ✏️ Edit Report
                  </button>

                  <button onClick={() => handleDelete(report.id)}>
                    🗑️ Delete Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Report Popup */}
      {editingReport && (
        <div className="edit-overlay">
          <form className="edit-modal" onSubmit={handleSaveEdit}>
            <h2>Edit Report</h2>
            <p>Update the details of your submitted report.</p>

            <label>Item Name</label>
            <input
              type="text"
              name="itemName"
              value={editingReport.itemName}
              onChange={handleEditChange}
              required
            />

            <label>Category</label>
            <select
              name="category"
              value={editingReport.category}
              onChange={handleEditChange}
              required
            >
              <option>Electronics</option>
              <option>Wallets and Bags</option>
              <option>Clothing</option>
              <option>Documents</option>
              <option>Keys</option>
              <option>Jewellery</option>
              <option>Other</option>
            </select>

            <label>Description</label>
            <textarea
              name="description"
              value={editingReport.description}
              onChange={handleEditChange}
              required
            />

            <label>Location</label>
            <input
              type="text"
              name="location"
              value={editingReport.location}
              onChange={handleEditChange}
              required
            />

            <label>Date</label>
            <input
              type="date"
              name="date"
              value={editingReport.date}
              onChange={handleEditChange}
              required
            />

            <label>Contact Details</label>
            <input
              type="text"
              name="contact"
              value={editingReport.contact}
              onChange={handleEditChange}
              required
            />

            {editingReport.type === 'Lost' && (
              <>
                <label>Private Ownership Verification Detail</label>
                <textarea
                  name="verificationDetail"
                  value={editingReport.verificationDetail || ''}
                  onChange={handleEditChange}
                />
              </>
            )}

            <div className="edit-buttons">
              <button type="submit">Save Changes</button>

              <button
                type="button"
                className="cancel-button"
                onClick={() => setEditingReport(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Possible Matches */}
      <section className="matches-section" id="matches">
        <div className="section-heading">
          <span>SMART MATCHING</span>
          <h2>Possible Matches</h2>
          <p>Findly compares lost and found reports.</p>
        </div>

        {matches.length === 0 ? (
          <p className="choose-message">
            No possible matches yet. Submit similar lost and found reports.
          </p>
        ) : (
          <div className="report-cards">
            {matches.map(({ lostItem, matches: foundMatches }) => (
              <div className="report-card" key={lostItem.id}>
                <h3>Lost: {lostItem.itemName}</h3>

                {foundMatches.map((found) => (
                  <div key={found.id}>
                    <p>Possible found item: {found.itemName}</p>
                    <p>Match score: {found.score}%</p>
                    <p>Location: {found.location}</p>
                    <p><strong>Contact:</strong> {found.contact}</p>
                    <p><strong>Date Found:</strong> {found.date}</p>
                    <p>🔐 Ownership verification required before handover.</p>
                    <p>
                      <strong>Safety:</strong> Verify ownership before
                      collecting the item.
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="how-section" id="how">
        <div className="section-heading">
          <span>THE PROCESS</span>
          <h2>Finding things, made easier.</h2>
        </div>

        <div className="steps">
          <div className="step">
            <div>📝</div>
            <h3>01. Report</h3>
            <p>Submit details about your lost or found item.</p>
          </div>

          <div className="step">
            <div>🤖</div>
            <h3>02. Match</h3>
            <p>Find potential matches for lost and found items.</p>
          </div>

          <div className="step">
            <div>🤝</div>
            <h3>03. Recover</h3>
            <p>Verify ownership and safely recover your belongings.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <h2>Findly<span>.</span></h2>
        <p>Lost today. Found tomorrow.</p>
        <small>© 2026 Findly. Built with care.</small>
      </footer>

    </div>
  )
}

export default App
