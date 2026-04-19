from flask import Flask, request, jsonify
from flask_cors import CORS
from model.classifier import EmergencyClassifier
import datetime
import uuid
import os

app = Flask(__name__)
# Allow CORS for all domains for hackathon MVP
CORS(app)

classifier = EmergencyClassifier()

# In-memory database for MVP
incidents = []

@app.route('/api/report', methods=['POST'])
def report_emergency():
    data = request.json
    if not data or 'text' not in data:
        return jsonify({"error": "No text provided"}), 400
        
    report_text = data['text']
    location = data.get('location', 'Unknown')
    reporter = data.get('reporter', 'Guest')
    
    # Run through NLP classifier
    classification = classifier.classify(report_text)
    
    # Create incident record
    incident = {
        "id": str(uuid.uuid4())[:8],
        "timestamp": datetime.datetime.now().isoformat(),
        "reporter": reporter,
        "location": location,
        "original_text": report_text,
        "status": "Active",
        **classification
    }
    
    incidents.append(incident)
    
    return jsonify({
        "message": "Alert sent to staff",
        "incident": incident
    })

@app.route('/api/incidents', methods=['GET'])
def get_incidents():
    # Return incidents sorted by newest first
    return jsonify({
        "incidents": list(reversed(incidents))
    })

@app.route('/api/incidents/<incident_id>/status', methods=['PUT'])
def update_incident_status(incident_id):
    data = request.json
    new_status = data.get('status')
    
    for incident in incidents:
        if incident['id'] == incident_id:
            incident['status'] = new_status
            return jsonify({"message": "Status updated", "incident": incident})
            
    return jsonify({"error": "Incident not found"}), 404

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port)
