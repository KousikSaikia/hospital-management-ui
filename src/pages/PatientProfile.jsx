import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import {
  Stethoscope,
  Calendar,
  ClipboardList,
  FileText,
  Image,
  AlertCircle,
  Save,
  Plus,
  Clock,
  ExternalLink,
  ChevronLeft,
  Edit2,
} from 'lucide-react'

const PatientProfile = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin, isDoctor } = useAuth()

  const [patient, setPatient] = useState(null)
  const [visits, setVisits] = useState([])
  const [activeTab, setActiveTab] = useState('OP') // 'IP' or 'OP'
  const [activeVisit, setActiveVisit] = useState(null)
  const [view, setView] = useState('visits') // 'visits' | 'history'
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Notes state
  const [noteContent, setNoteContent] = useState('')
  const [notes, setNotes] = useState([])

  // Prescription state
  const [prescriptionMedicines, setPrescriptionMedicines] = useState([{ medicine_name: '', dosage: '', frequency: '', days: '', instructions: '' }])
  const [prescriptionInstructions, setPrescriptionInstructions] = useState('')
  const [prescriptions, setPrescriptions] = useState([])

  // Image upload state
  const [selectedFile, setSelectedFile] = useState(null)
  const [images, setImages] = useState([])

  useEffect(() => {
    loadPatient()
    loadVisits()
  }, [id, activeTab])

  const loadPatient = async () => {
    try {
      const response = await api.get(`/patients/${id}`)
      setPatient(response.data)
    } catch (err) {
      setError('Failed to load patient')
    }
  }

  const loadVisits = async () => {
    try {
      const response = await api.get(`/visits/?patient_id=${id}&visit_type=${activeTab}`)
      setVisits(response.data)
    } catch (err) {
      console.error('Failed to load visits', err)
    } finally {
      setLoading(false)
    }
  }

  const loadVisitDetails = async (visitId) => {
    setActiveVisit(visitId)
    try {
      const [notesRes, prescRes, imagesRes] = await Promise.all([
        api.get(`/notes/?visit_id=${visitId}`),
        api.get(`/prescriptions/?visit_id=${visitId}`),
        api.get(`/images/?visit_id=${visitId}`),
      ])
      setNotes(notesRes.data)
      setPrescriptions(prescRes.data)
      setImages(imagesRes.data)
    } catch (err) {
      console.error('Failed to load visit details', err)
    }
  }

  const handleAddVisit = () => {
    navigate(`/patients/${id}/visits/new`)
  }

  const handleAddNote = async () => {
    if (!noteContent.trim() || !activeVisit) return
    try {
      await api.post('/notes/', { visit_id: activeVisit, content: noteContent })
      setNoteContent('')
      const response = await api.get(`/notes/?visit_id=${activeVisit}`)
      setNotes(response.data)
    } catch (err) {
      setError('Failed to add note')
    }
  }

  const handleAddPrescription = async () => {
    if (!activeVisit) return
    try {
      const medicines = prescriptionMedicines.filter(m => m.medicine_name.trim())
      await api.post('/prescriptions/', {
        visit_id: activeVisit,
        medicines,
        general_instructions: prescriptionInstructions,
      })
      setPrescriptionMedicines([{ medicine_name: '', dosage: '', frequency: '', days: '', instructions: '' }])
      setPrescriptionInstructions('')
      const response = await api.get(`/prescriptions/?visit_id=${activeVisit}`)
      setPrescriptions(response.data)
    } catch (err) {
      setError('Failed to add prescription')
    }
  }

  const handleImageChange = (e) => {
    setSelectedFile(e.target.files[0])
  }

  const handleUploadImage = async () => {
    if (!selectedFile || !activeVisit) return
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      await api.post(`/images/upload?visit_id=${activeVisit}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setSelectedFile(null)
      const response = await api.get(`/images/?visit_id=${activeVisit}`)
      setImages(response.data)
    } catch (err) {
      setError('Failed to upload image')
    }
  }

  const canWrite = patient?.assigned_doctor_id === user?.id || isAdmin

  const ipVisits = visits.filter(v => v.visit_type === 'IP')
  const opVisits = visits.filter(v => v.visit_type === 'OP')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900">Patient not found</h2>
          <button onClick={() => navigate('/patients')} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded">Back to Patients</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <button
                onClick={() => navigate('/patients')}
                className="text-gray-500 hover:text-blue-600 flex items-center gap-2 mb-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back to Patients
              </button>
              <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
              <p className="text-gray-600">
                Age: {patient.age} | {patient.gender} | Phone: {patient.phone}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                patient.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {patient.status}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                Assigned Dr.
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6" role="alert">
            <AlertCircle className="w-5 h-5 mr-2 inline" /> {error}
          </div>
        )}

        {/* View Tabs: Visits | History */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setView('visits')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              view === 'visits'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Visits
          </button>
          <button
            onClick={() => setView('history')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              view === 'history'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Full History
          </button>
        </div>

        {view === 'visits' ? (
          <>
            {/* IP / OP Tabs */}
            <div className="mb-6">
              <div className="flex w-full max-w-md border rounded-lg bg-white shadow-sm">
                <button
                  onClick={() => setActiveTab('OP')}
                  className={`flex-1 py-2 px-4 text-sm font-medium transition-colors border-r border-gray-200 ${
                    activeTab === 'OP'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Out Patient (OP)
                </button>
                <button
                  onClick={() => setActiveTab('IP')}
                  className={`flex-1 py-2 px-4 text-sm font-medium transition-colors ${
                    activeTab === 'IP'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  In Patient (IP)
                </button>
              </div>
            </div>

            {/* Visits List */}
            <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900">
                  {activeTab === 'OP' ? 'Out Patient Visits' : 'In Patient Visits'}
                </h2>
                {canWrite && (
                  <button
                    onClick={handleAddVisit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> New Visit
                  </button>
                )}
              </div>

              <div className="divide-y divide-gray-200">
                {visits.length === 0 ? (
                  <div className="px-6 py-8 text-center text-gray-500">
                    <Calendar className="w-8 h-8 mx-auto mb-3 text-gray-300" />
                    <p>No {activeTab === 'OP' ? 'outpatient' : 'inpatient'} visits yet.</p>
                  </div>
                ) : (
                  visits.map((visit) => (
                    <div
                      key={visit.id}
                      className="px-6 py-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                      onClick={() => loadVisitDetails(visit.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            Visit #{visit.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(visit.admission_date).toLocaleDateString()} •
                            {visit.visit_type} •
                            {visit.diagnosis ? `Diagnosis: ${visit.diagnosis}` : 'No diagnosis'}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          visit.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {visit.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          // History View - merged timeline
          <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Complete Patient History</h2>
              <p className="text-sm text-gray-600 mt-1">All visits, notes, prescriptions, and images across IP and OP</p>
            </div>
            <div className="divide-y divide-gray-200">
              {/* Will be populated from history endpoint */}
              <div className="px-6 py-8 text-center text-gray-500">
                <Clock className="w-8 h-8 mx-auto mb-3 text-gray-300" />
                <p>History timeline coming from merged IP + OP records</p>
              </div>
            </div>
          </div>
        )}

        {/* Visit Details Panel (when a visit is selected) */}
        {activeVisit && (
          <div className="mt-8 bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Visit Details #{activeVisit.slice(0, 8)}
                </h2>
                <button
                  onClick={() => setActiveVisit(null)}
                  className="text-gray-500 hover:text-blue-600 ml-4"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="px-6 py-6">
              {/* Notes Section */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" /> Clinical Notes
                </h3>

                {canWrite && (
                  <div className="mb-4">
                    <textarea
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Add clinical notes..."
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-3 min-h-[80px] text-sm"
                      rows={3}
                    />
                  </div>
                )}

                <div className="flex justify-between items-center mb-2">
                  <button
                    onClick={handleAddNote}
                    disabled={!noteContent.trim() || !canWrite || !activeVisit}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-4 h-4 mr-2" /> Add Note
                  </button>
                  <span className="text-xs text-gray-500">
                    {notes.length} note(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {notes.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No notes yet.</p>
                  ) : (
                    notes.map((note) => (
                      <div key={note.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                        <p className="text-gray-700 mb-2">{note.content}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            {new Date(note.created_at).toLocaleString()}
                          </span>
                          <span className="text-xs text-gray-500 capitalize">
                            Dr. Note
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Prescriptions Section */}
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-green-600" /> Prescriptions
                </h3>

                {canWrite && (
                  <div className="mb-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {prescriptionMedicines.map((med, index) => (
                        <input
                          key={index}
                          type="text"
                          placeholder="Medicine"
                          value={med.medicine_name}
                          onChange={(e) => {
                            const newMeds = [...prescriptionMedicines]
                            newMeds[index].medicine_name = e.target.value
                            setPrescriptionMedicines(newMeds)
                          }}
                          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-2 text-sm"
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {prescriptionMedicines.map((med, index) => (
                        <input
                          key={index}
                          type="text"
                          placeholder="Dosage"
                          value={med.dosage}
                          onChange={(e) => {
                            const newMeds = [...prescriptionMedicines]
                            newMeds[index].dosage = e.target.value
                            setPrescriptionMedicines(newMeds)
                          }}
                          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-2 text-sm"
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {prescriptionMedicines.map((med, index) => (
                        <input
                          key={index}
                          type="text"
                          placeholder="Frequency"
                          value={med.frequency}
                          onChange={(e) => {
                            const newMeds = [...prescriptionMedicines]
                            newMeds[index].frequency = e.target.value
                            setPrescriptionMedicines(newMeds)
                          }}
                          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-2 text-sm"
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      {prescriptionMedicines.map((med, index) => (
                        <input
                          key={index}
                          type="text"
                          placeholder="Days"
                          value={med.days}
                          onChange={(e) => {
                            const newMeds = [...prescriptionMedicines]
                            newMeds[index].days = e.target.value
                            setPrescriptionMedicines(newMeds)
                          }}
                          className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-2 text-sm"
                        />
                      ))}
                    </div>
                    <textarea
                      placeholder="General instructions..."
                      value={prescriptionInstructions}
                      onChange={(e) => setPrescriptionInstructions(e.target.value)}
                      className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 block p-2 min-h-[60px] text-sm"
                    />
                  </div>
                )}

                <div className="flex justify-between items-center mb-2">
                  <button
                    onClick={handleAddPrescription}
                    disabled={!canWrite || !activeVisit}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-4 h-4 mr-2" /> Add Prescription
                  </button>
                  <span className="text-xs text-gray-500">
                    {prescriptions.length} prescription(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {prescriptions.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No prescriptions yet.</p>
                  ) : (
                    prescriptions.map((presc) => (
                      <div key={presc.id} className="p-4 bg-green-50 rounded-lg border border-green-100">
                        <p className="text-gray-700 mb-2">
                          {presc.medicines.map((m, i) => (
                            <span key={i} className="block">
                              • {m.medicine_name} - {m.dosage}, {m.frequency} x {m.days} days
                            </span>
                          ))}
                          {presc.general_instructions && (
                            <p className="text-sm text-gray-600 mt-2">{presc.general_instructions}</p>
                          )}
                        </p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-gray-500">
                            {new Date(presc.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Images Section */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Image className="w-5 h-5 text-purple-600" /> Uploaded Images & Reports
                </h3>

                {canWrite && (
                  <div className="mb-4">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleImageChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <button
                      onClick={handleUploadImage}
                      disabled={!selectedFile || !canWrite || !activeVisit}
                      className="mt-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" /> Upload Image
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {images.length === 0 ? (
                    <p className="text-gray-500 text-sm italic">No images uploaded yet.</p>
                  ) : (
                    images.map((img) => (
                      <div key={img.id} className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-100">
                        <div>
                          <p className="text-gray-700 font-medium">{img.original_filename}</p>
                          <p className="text-xs text-gray-500">{img.file_size} bytes</p>
                        </div>
                        <a
                          href={img.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PatientProfile
