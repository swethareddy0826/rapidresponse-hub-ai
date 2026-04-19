import re

class EmergencyClassifier:
    def __init__(self):
        # Keyword dictionaries for classification
        self.categories = {
            "Fire": [r"\bfire\b", r"\bsmoke\b", r"\bflames?\b", r"\bburning\b", r"\bexplosion\b"],
            "Medical": [r"\bmedical\b", r"\bheart attack\b", r"\bfainting\b", r"\bcollapsed?\b", r"\bleeding\b", r"\bchoking\b", r"\binjured\b", r"\bunconscious\b", r"\bbreathing\b"],
            "Security": [r"\bsecurity\b", r"\bintruder\b", r"\bgun\b", r"\bweapon\b", r"\bfight\b", r"\bassault\b", r"\btheft\b", r"\brobbery\b", r"\bthreat\b"]
        }
        
        self.severity_indicators = {
            "High": [r"\bimmediate\b", r"\bsevere\b", r"\bdeath\b", r"\bgun\b", r"\bheart attack\b", r"\bunconscious\b", r"\bexplosion\b", r"\bhuge fire\b"],
            "Medium": [r"\binjured\b", r"\bbleeding\b", r"\bfight\b", r"\bsmoke\b"],
            # Default to Low if nothing specific matches
        }

    def classify(self, text):
        text_lower = text.lower()
        
        # Determine category
        detected_category = "General/Other"
        max_matches = 0
        
        for category, patterns in self.categories.items():
            matches = sum(1 for p in patterns if re.search(p, text_lower))
            if matches > max_matches:
                max_matches = matches
                detected_category = category
                
        # Determine priority
        priority = "Low"
        if any(re.search(p, text_lower) for p in self.severity_indicators["High"]):
            priority = "High"
        elif any(re.search(p, text_lower) for p in self.severity_indicators["Medium"]):
            priority = "Medium"
        elif detected_category in ["Fire", "Security"]:
            priority = "High" # Default high for fire/security if no specific keyword lowers it
            
        # Get actions and instructions
        instructions, suggested_actions, nearby = self._get_response_data(detected_category, priority)
        
        return {
            "emergency_type": detected_category,
            "priority": priority,
            "instructions": instructions,
            "suggested_actions": suggested_actions,
            "nearby_services": nearby
        }
        
    def _get_response_data(self, category, priority):
        instructions = "Stay calm and wait for staff assistance."
        suggested_actions = ["Notify reception"]
        nearby = ["👤 Staff Assistance Dispatched"]
        
        if category == "Fire":
            instructions = "Evacuate immediately using the nearest stairs. Do NOT use elevators."
            suggested_actions = ["Trigger fire alarm", "Evacuate floor", "Call Emergency Services (112)"]
            nearby = ["City Central Fire Station (0.5 miles)", "Hospital ER (1.2 miles)"]
        elif category == "Medical":
            instructions = "Do not move the person unless in immediate danger. Check breathing."
            suggested_actions = ["Bring AED/First Aid Kit", "Clear the area", "Call Ambulance"]
            nearby = ["City General Hospital (1.2 miles)", "Urgent Care (0.8 miles)"]
        elif category == "Security":
            instructions = "Move to a safe location and lock doors if possible. Do not confront."
            suggested_actions = ["Lockdown area", "Alert hotel security", "Call Police"]
            nearby = ["Local Police Precinct (0.9 miles)", "On-site Security Desk (Lobby)"]
            
        if priority == "High":
            suggested_actions.insert(0, "IMMEDIATE DISPATCH REQUIRED")
            
        return instructions, suggested_actions, nearby

# Example usage
if __name__ == "__main__":
    clf = EmergencyClassifier()
    print(clf.classify("Fire in kitchen on 2nd floor!"))
    print(clf.classify("A guest collapsed in the lobby, looks like a heart attack."))
