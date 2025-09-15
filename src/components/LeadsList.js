// src/components/LeadsList.js
import React from 'react';

const LeadsList = ({ leads }) => {
  if (!leads || leads.length === 0) {
    return <p>No leads to display.</p>;
  }

  return (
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
  );
};

export default LeadsList;