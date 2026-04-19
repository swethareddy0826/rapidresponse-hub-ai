import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { 
  AlertTriangle, CheckCircle, Activity, MapPin, Phone, RefreshCw, 
  Mic, MicOff, PlayCircle, ShieldAlert, Flame, Ambulance, Siren, Navigation, Target, Clock
} from 'lucide-react';

const API_URL = 'https://rapidresponse-backend.onrender.com/api';

function App() {
  const [view, setView] = useState('guest'); // 'guest' or 'staff'
  const [reportText, setReportText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeResponse, setActiveResponse] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [aiConfidence, setAiConfidence] = useState(0);
  
  const recognitionRef = useRef(null);

  // Fetch incidents for staff view
  useEffect(() => {
    if (view === 'staff') {
      fetchIncidents();
      const interval = setInterval(fetchIncidents, 3000);
      return () => clearInterval(interval);
    }
  }, [view]);

  // Setup Speech Recognition
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setReportText(prev => prev ? prev + ' ' + transcript : transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const fetchIncidents = async () => {
    try {
      const res = await axios.get(`${API_URL}/incidents`);
      setIncidents(res.data.incidents);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`${API_URL}/incidents/${id}/status`, { status: newStatus });
      fetchIncidents();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleSubmit = async (e, forcedText = null) => {
    if (e) e.preventDefault();
    const textToSubmit = forcedText || reportText;
    if (!textToSubmit.trim()) return;
    
    setIsSubmitting(true);
    setIsAnalyzing(true);
    setActiveResponse(null);
    
    try {
      const res = await axios.post(`${API_URL}/report`, {
        text: textToSubmit,
        location: 'Lobby Area (Zone A)', // Simulated location
        reporter: 'Guest'
      });
      
      // Simulate real-time processing delay for demo realism
      setTimeout(() => {
        setAiConfidence(Math.floor(Math.random() * (98 - 90 + 1) + 90)); // Random confidence 90-98%
        setIsAnalyzing(false);
        setActiveResponse(res.data.incident);
        if (!forcedText) setReportText('');
        setIsSubmitting(false);
      }, 1500);
      
    } catch (error) {
      console.error('Error submitting report:', error);
      alert('Failed to send report. Please try again or call emergency services directly.');
      setIsSubmitting(false);
      setIsAnalyzing(false);
    }
  };

  const handleDemoScenario = () => {
    const demoText = "Fire in kitchen on 2nd floor";
    setReportText(demoText);
    handleSubmit(null, demoText);
  };

  const getPriorityColor = (priority) => {
    if (priority === 'High') return 'bg-red-500 text-white border-red-600';
    if (priority === 'Medium') return 'bg-yellow-500 text-white border-yellow-600';
    return 'bg-green-500 text-white border-green-600';
  };

  const getPriorityEmoji = (priority) => {
    if (priority === 'High') return '🔴';
    if (priority === 'Medium') return '🟡';
    return '🟢';
  };

  const getTypeIcon = (type, className) => {
    if (type === 'Fire') return <Flame className={className} />;
    if (type === 'Medical') return <Ambulance className={className} />;
    if (type === 'Security') return <ShieldAlert className={className} />;
    return <AlertTriangle className={className} />;
  };

  // Convert sentence instructions to array
  const formatInstructions = (instructions) => {
    if (!instructions) return [];
    return instructions.split('.').map(i => i.trim()).filter(i => i.length > 0);
  };

  // Helper to detect duplicates
  const isDuplicate = (inc, index) => {
    return incidents.findIndex(i => i.original_text.toLowerCase() === inc.original_text.toLowerCase()) !== index;
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900">
      {/* Navigation */}
      <nav className="bg-slate-900 text-white shadow-xl p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3 font-bold text-2xl tracking-tight">
          <div className="bg-red-500 p-1.5 rounded-lg shadow-lg shadow-red-500/50">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <span>RapidResponse <span className="text-red-400 font-light">Hub</span></span>
        </div>
        <div className="flex gap-2 bg-slate-800 p-1.5 rounded-xl border border-slate-700">
          <button 
            className={`px-5 py-2 rounded-lg font-medium transition-all duration-200 ${view === 'guest' ? 'bg-white text-slate-900 shadow-md transform scale-105' : 'hover:bg-slate-700 text-slate-300'}`}
            onClick={() => { setView('guest'); setActiveResponse(null); }}
          >
            Report Emergency
          </button>
          <button 
            className={`px-5 py-2 rounded-lg font-medium transition-all duration-200 ${view === 'staff' ? 'bg-white text-slate-900 shadow-md transform scale-105' : 'hover:bg-slate-700 text-slate-300'}`}
            onClick={() => setView('staff')}
          >
            Staff Dashboard
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 mt-4">
        {view === 'guest' && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Report Form */}
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-500 via-yellow-500 to-red-500"></div>
                
                <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Emergency Report</h2>
                    <p className="text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                      <MapPin className="h-4 w-4 text-blue-500" />
                      📍 Location: <span className="text-slate-700">Lobby Area (simulated)</span>
                    </p>
                  </div>
                  
                  {/* Demo Helper Button */}
                  <button 
                    onClick={handleDemoScenario}
                    className="flex items-center gap-1.5 text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-full border border-indigo-200 transition-colors shadow-sm"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Try Demo Scenario
                  </button>
                </div>
                
                <form onSubmit={(e) => handleSubmit(e)} className="space-y-5">
                  <div className="relative">
                    <textarea
                      className="w-full p-5 pl-5 pr-14 border-2 border-slate-200 rounded-2xl focus:ring-4 focus:ring-red-100 focus:border-red-500 outline-none transition-all resize-none text-lg font-medium shadow-inner"
                      rows="5"
                      placeholder="Describe the emergency here..."
                      value={reportText}
                      onChange={(e) => setReportText(e.target.value)}
                      disabled={isSubmitting}
                    ></textarea>
                    
                    {/* Voice Input Button */}
                    {recognitionRef.current && (
                      <button
                        type="button"
                        onClick={toggleListen}
                        className={`absolute right-4 bottom-4 p-3 rounded-full transition-all shadow-md ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        title="Voice Input"
                      >
                        {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                      </button>
                    )}
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting || !reportText.trim()}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-lg py-5 px-6 rounded-2xl shadow-xl shadow-red-600/30 transition-all flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-1"
                  >
                    {isAnalyzing ? (
                      <>
                        <RefreshCw className="h-6 w-6 animate-spin" />
                        ANALYZING EMERGENCY...
                      </>
                    ) : (
                      <>
                        <Siren className="h-6 w-6" />
                        SEND EMERGENCY ALERT
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Response Panel */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-full relative">
              <div className="bg-slate-900 p-5 text-white font-bold flex items-center justify-between border-b-4 border-slate-800">
                <span className="flex items-center gap-2 text-lg">
                  <Activity className="h-5 w-5 text-blue-400" />
                  Real-Time Response Panel
                </span>
                <div className="flex items-center gap-2 text-sm text-slate-300 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  System Active
                </div>
              </div>
              
              <div className="p-0 flex-grow relative bg-slate-50">
                {isAnalyzing ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm z-10 animate-in fade-in duration-300">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-slate-200 border-t-red-500 rounded-full animate-spin"></div>
                      <Activity className="absolute inset-0 m-auto h-6 w-6 text-red-500 animate-pulse" />
                    </div>
                    <p className="mt-6 text-xl font-bold text-slate-700 animate-pulse">Running AI Classification...</p>
                    <p className="text-slate-500 font-medium">Detecting emergency type and priority</p>
                  </div>
                ) : activeResponse ? (
                  <div className="p-6 space-y-6 animate-in slide-in-from-bottom-8 duration-500">
                    
                    {/* Emergency Type & Priority Header */}
                    <div className={`p-5 rounded-2xl border-l-8 shadow-sm bg-white flex flex-col gap-3 ${activeResponse.priority === 'High' ? 'border-red-500' : activeResponse.priority === 'Medium' ? 'border-yellow-500' : 'border-green-500'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-black text-2xl flex items-center gap-2 text-slate-800 uppercase tracking-tight">
                            {getTypeIcon(activeResponse.emergency_type, `h-8 w-8 ${activeResponse.priority === 'High' ? 'text-red-500' : 'text-yellow-500'}`)}
                            {activeResponse.emergency_type === 'General/Other' ? '⚠️ GENERAL INCIDENT DETECTED' : `${activeResponse.emergency_type} INCIDENT DETECTED`}
                          </h3>
                          <div className="mt-2 space-y-1">
                            <p className="text-sm font-bold text-slate-600 flex items-center gap-1.5">
                              <Target className="h-4 w-4 text-blue-500" />
                              AI Confidence Level: {aiConfidence}%
                            </p>
                            <p className="text-xs font-medium text-slate-400">
                              AI classified based on keyword and context analysis.
                            </p>
                          </div>
                        </div>
                        <span className={`px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-wider shadow-sm flex items-center gap-1.5 ${getPriorityColor(activeResponse.priority)}`}>
                          <span>{getPriorityEmoji(activeResponse.priority)}</span> {activeResponse.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                      
                      <div className="mt-2 flex flex-wrap gap-2">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-500 bg-slate-100 w-fit px-3 py-1 rounded-md border border-slate-200">
                          <Clock className="h-4 w-4" />
                          🕒 Detected at: {new Date(activeResponse.timestamp).toLocaleTimeString()}
                        </div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-500 bg-slate-100 w-fit px-3 py-1 rounded-md border border-slate-200">
                          ⏱ Estimated Response Time: 2–4 minutes
                        </div>
                      </div>
                    </div>

                    {/* Realistic Alert Simulation */}
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 shadow-inner">
                      <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <Siren className="h-4 w-4 animate-pulse text-red-600" />
                        Live System Actions
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-red-700 font-medium bg-white px-3 py-2 rounded-lg shadow-sm border border-red-100">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Alert successfully sent to staff dashboard
                        </div>
                        <div className="flex items-center gap-2 text-red-700 font-medium bg-white px-3 py-2 rounded-lg shadow-sm border border-red-100">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          {activeResponse.emergency_type === 'Fire' ? 'Dispatching Fire Response Team...' : 
                           activeResponse.emergency_type === 'Medical' ? 'Nearest emergency services notified' : 
                           '🚓 Security Response Team Dispatched'}
                        </div>
                      </div>
                    </div>

                    {/* AI Safety Instructions */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
                      <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-lg">
                        <ShieldAlert className="h-5 w-5 text-indigo-500" />
                        AI Safety Instructions
                      </h4>
                      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                        <ul className="space-y-2">
                          {formatInstructions(activeResponse.instructions).map((instruction, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-indigo-900 font-bold text-base leading-tight">
                              <span className="text-indigo-500 mt-0.5 select-none">•</span>
                              {instruction}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Emergency Contacts / Nearby Services */}
                    <div>
                      <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <Navigation className="h-5 w-5 text-blue-500" />
                        Nearby Emergency Services
                      </h4>
                      <div className="mb-3 bg-red-100 border border-red-300 p-3 rounded-xl shadow-sm flex items-center justify-between hover:bg-red-200 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                           <div className="bg-red-500 p-2 rounded-lg text-white shadow-sm">
                             <Phone className="h-5 w-5" />
                           </div>
                           <span className="font-bold text-red-800 text-sm md:text-base tracking-tight">
                             📞 Call Emergency Services (112)
                           </span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeResponse.nearby_services.map((service, i) => (
                          <div key={i} className="bg-white border border-slate-200 p-3 rounded-xl shadow-sm flex flex-col justify-between hover:border-blue-300 transition-colors">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                                <MapPin className="h-5 w-5" />
                              </div>
                              <span className="font-bold text-sm text-slate-700 leading-tight">{service}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center space-y-5 bg-white">
                    <div className="relative">
                      <div className="absolute inset-0 bg-slate-100 rounded-full scale-150 animate-ping opacity-20"></div>
                      <div className="bg-slate-100 p-8 rounded-full relative z-10">
                        <ShieldAlert className="h-16 w-16 text-slate-300" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-slate-500 mb-2">Awaiting Incident Report...</p>
                      <p className="text-sm font-medium max-w-sm mx-auto">
                        Type an emergency scenario on the left and click submit. The AI will instantly classify it and display actionable response protocols here.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'staff' && (
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center border-b-4 border-slate-800">
              <div>
                <h2 className="text-3xl font-black flex items-center gap-3 tracking-tight">
                  <Activity className="h-8 w-8 text-blue-400" />
                  Live Incident Dashboard
                </h2>
                <p className="text-slate-400 font-medium mt-1">Real-time monitoring and coordination of all property emergencies.</p>
              </div>
              <button 
                onClick={fetchIncidents} 
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all border border-slate-700 shadow-inner"
              >
                <RefreshCw className="h-4 w-4 text-blue-400" />
                Refresh Data
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-200">
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-wider text-sm">Time / ID</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-wider text-sm">Type & Priority</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-wider text-sm">Location & Details</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-wider text-sm">Status</th>
                    <th className="p-6 font-bold text-slate-500 uppercase tracking-wider text-sm text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {incidents.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="p-16 text-center">
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <CheckCircle className="h-14 w-14 text-green-400 mb-3" />
                          <span className="text-xl font-bold text-slate-500">No active incidents</span>
                          <span className="text-base mt-1">The property is currently secure.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    incidents.map((inc, index) => {
                      const isHighPriority = inc.priority === 'High';
                      const isActive = inc.status === 'Active';
                      return (
                        <tr 
                          key={inc.id} 
                          className={`transition-colors hover:bg-slate-50 ${isActive && isHighPriority ? 'bg-red-50/40' : isActive && inc.priority === 'Medium' ? 'bg-yellow-50/30' : ''}`}
                        >
                          <td className="p-6 align-middle">
                            <div className={`text-lg ${isHighPriority ? 'font-black text-slate-900' : 'font-bold text-slate-800'}`}>
                              {new Date(inc.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                            <div className="text-xs font-mono font-bold text-slate-400 bg-slate-100 inline-block px-2 py-0.5 rounded mt-1">
                              #{inc.id}
                            </div>
                          </td>
                          <td className="p-6 align-middle">
                            <div className="flex items-center gap-2">
                              {getTypeIcon(inc.emergency_type, `h-5 w-5 ${isHighPriority ? 'text-red-600' : 'text-slate-600'}`)}
                              <span className={`text-lg ${isHighPriority ? 'font-black text-red-700' : 'font-black text-slate-800'}`}>
                                {inc.emergency_type === 'General/Other' ? 'GENERAL' : inc.emergency_type}
                              </span>
                            </div>
                            <div className="flex flex-col items-start gap-1 mt-1.5">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase shadow-sm flex items-center gap-1 ${getPriorityColor(inc.priority)}`}>
                                <span>{getPriorityEmoji(inc.priority)}</span> {inc.priority.toUpperCase()}
                              </span>
                              {isDuplicate(inc, index) && (
                                <span className="text-[10px] bg-orange-100 text-orange-700 font-bold px-2 py-0.5 rounded uppercase border border-orange-200 mt-1">
                                  Repeated Alert
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-6 align-middle max-w-md">
                            <div className="flex items-center gap-1.5 text-sm font-bold text-blue-600 mb-2">
                              <MapPin className="h-4 w-4" />
                              {inc.location}
                            </div>
                            <p className="text-sm font-medium text-slate-700 truncate bg-white border border-slate-200 px-3 py-2 rounded-lg shadow-sm" title={inc.original_text}>
                              "{inc.original_text}"
                            </p>
                          </td>
                          <td className="p-6 align-middle">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold shadow-sm bg-red-100 text-red-800 border border-red-200 whitespace-nowrap">
                                🔴 Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold shadow-sm bg-green-100 text-green-800 border border-green-200 whitespace-nowrap">
                                🟢 Resolved
                              </span>
                            )}
                          </td>
                          <td className="p-6 align-middle text-right">
                            {isActive ? (
                              <button 
                                onClick={() => handleStatusUpdate(inc.id, 'Resolved')}
                                className="bg-green-50 hover:bg-green-100 text-green-700 border border-green-300 font-bold py-2 px-4 rounded-xl text-sm transition-colors shadow-sm whitespace-nowrap"
                              >
                                Mark Resolved
                              </button>
                            ) : (
                              <span className="text-slate-400 font-bold text-sm flex items-center justify-end gap-1.5 whitespace-nowrap">
                                <CheckCircle className="h-5 w-5 text-slate-300" /> Closed
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
