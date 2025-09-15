// src/App.js
import React, { useState, useEffect } from 'react';

function App() {
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await fetch('/api/leads');
        const data = await response.json();
        setLeads(data);
        console.log("Leads fetched successfully:", data);
      } catch (error) {
        console.error('Failed to fetch leads:', error);
      }
    };

    fetchLeads(); // Initial fetch on component mount
    const intervalId = setInterval(fetchLeads, 5000); // Poll every 5 seconds
    return () => clearInterval(intervalId); // Cleanup
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Facebook Leads Dashboard</h1>
      {leads.length === 0 ? (
        <p>No leads to display.</p>
      ) : (
        <div>
          <h2>Recently Captured Leads</h2>
          <ul>
            {leads.map(lead => (
              <li key={lead.id} style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
                <h3>Lead ID: {lead.id}</h3>
                <p><strong>Created Time:</strong> {new Date(lead.created_time).toLocaleString()}</p>
                {lead.field_data && lead.field_data.length > 0 && (
                  <div>
                    <h4>Submitted Information:</h4>
                    <ul>
                      {lead.field_data.map((field, index) => (
                        <li key={index}>
                          <strong>{field.name}:</strong> {field.values.join(', ')}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;