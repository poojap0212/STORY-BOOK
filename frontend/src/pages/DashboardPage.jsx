import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mic, MicOff, ChevronDown, Wand2, BookOpen, Trash2, LogOut, Volume2, X, Play, Pause, Square } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { generateStory, listStories, deleteStory } from '../api/client'

const GENRES = ['Fantasy', 'Adventure', 'Mystery', 'Romance', 'Sci-Fi', 'Fairy Tale', 'Horror', 'Comedy']

const AGE_ICONS = { child: '🧒', teen: '🧑', adult: '🧓' }
const STORY_ICONS = ['📖', '🌟', '🐉', '🧙', '🌙', '⚔️', '🧜', '🦄', '🔮', '🌊']
const LANGUAGES = [
  { value: 'English', label: 'English', icon: '🇬🇧', langCode: 'en-US' },
  { value: 'Hindi', label: 'Hindi', icon: '🇮🇳', langCode: 'hi-IN' },
  { value: 'Marathi', label: 'Marathi', icon: '🇮🇳', langCode: 'mr-IN' },
]

function getStoryIcon(id) {
  return STORY_ICONS[id % STORY_ICONS.length]
}

function StoryReader({ story, onClose }) {
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [speed, setSpeed] = useState(1)
  const utteranceRef = useRef(null)

  const [voices, setVoices] = useState([])

  useEffect(() => {
    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices())
    }
    loadVoices()
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }
  }, [])

  const startSpeech = useCallback(() => {
    if (!window.speechSynthesis) return toast.error('TTS not supported')
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(`${story.title}. ${story.content}`)
    
    const target = LANGUAGES.find(l => l.value === story.language) || LANGUAGES[0]
    utterance.lang = target.langCode

    // Priority voice selection
    let selectedVoice = voices.find(v => v.lang === target.langCode && v.name.toLowerCase().includes('female')) ||
                        voices.find(v => v.lang === target.langCode && v.name.toLowerCase().includes('google')) ||
                        voices.find(v => v.lang === target.langCode) ||
                        voices.find(v => v.lang.startsWith(target.langCode.split('-')[0])) ||
                        voices.find(v => v.name.includes('Google US English'))

    if (selectedVoice) {
      utterance.voice = selectedVoice
      utterance.lang = selectedVoice.lang // Force override to voice lang
    }

    utterance.rate = speed * 0.9
    utterance.onend = () => { setSpeaking(false); setPaused(false) }
    utterance.onerror = () => { setSpeaking(false); setPaused(false) }
    
    utteranceRef.current = utterance
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
    setPaused(false)
  }, [story, speed, voices])

  const pauseResume = () => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause()
      setPaused(true)
    } else if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    }
  }

  const stopSpeech = () => {
    window.speechSynthesis.cancel()
    setSpeaking(false)
    setPaused(false)
  }

  useEffect(() => () => window.speechSynthesis.cancel(), [])

  const formatted = (story.content || '').split('\n\n').map((para, i) => (
    <p key={i}>{para}</p>
  ))

  return (
    <div className="reader-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="reader-card">
        <div className="reader-header">
          <button className="reader-close" onClick={onClose}><X size={16} /></button>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
            {story.genre && <span className="story-badge badge-genre">{story.genre}</span>}
            <span className={`story-badge badge-${story.age_group}`}>{AGE_ICONS[story.age_group]} {story.age_group}</span>
            <span className="story-badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--clr-text-muted)' }}>🌐 {story.language}</span>
          </div>
          <h2 className="reader-title">{story.title}</h2>
        </div>

        <div className="tts-player">
          {!speaking ? (
            <button id="tts-play" className={`tts-btn ${speaking && !paused ? 'active' : ''}`} onClick={startSpeech}>
              <Play size={16} /> Listen to Story
            </button>
          ) : (
            <>
              <button className={`tts-btn ${paused ? '' : 'pause active'}`} onClick={pauseResume}>
                {paused ? <><Play size={16} /> Resume</> : <><Pause size={16} /> Pause</>}
              </button>
              <button className="tts-btn pause" onClick={stopSpeech}>
                <Square size={16} /> Stop
              </button>
            </>
          )}
          <div className="tts-speed">
            <Volume2 size={14} />
            <span>Speed:</span>
            {[0.75, 1, 1.25, 1.5].map((s) => (
              <button
                key={s}
                className={`speed-btn ${speed === s ? 'active' : ''}`}
                onClick={() => { setSpeed(s); if (speaking) { stopSpeech(); setTimeout(startSpeech, 100) } }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="reader-body">
          <div className="story-text">{formatted}</div>
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { user, logoutUser } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('text') // 'text' | 'voice'
  const [prompt, setPrompt] = useState('')
  const [genre, setGenre] = useState(null)
  const [language, setLanguage] = useState('English')
  const [generating, setGenerating] = useState(false)
  const [stories, setStories] = useState([])
  const [loadingStories, setLoadingStories] = useState(true)
  const [selectedStory, setSelectedStory] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])

  // Load stories
  useEffect(() => {
    listStories()
      .then((res) => setStories(res.data))
      .catch(() => toast.error('Failed to load stories'))
      .finally(() => setLoadingStories(false))
  }, [])

  // Voice recognition
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioUrl(URL.createObjectURL(blob))
        setIsRecording(false)
        toast.success('Recording saved! You can now listen and verify.')
      }

      mediaRecorder.start()
      setIsRecording(true)
      setAudioBlob(null)
      setAudioUrl(null)
    } catch (err) {
      toast.error('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
    }
  }

  const handleGenerate = async () => {
    if (mode === 'text' && !prompt.trim()) return toast.error('Please enter a story idea!')
    if (mode === 'voice' && !audioBlob) return toast.error('Please record your idea first!')
    
    setGenerating(true)
    const formData = new FormData()
    if (mode === 'text') {
      formData.append('prompt', prompt.trim())
    } else {
      formData.append('audio', audioBlob, 'recording.webm')
    }
    if (genre) formData.append('genre', genre)
    formData.append('language', language)

    try {
      const res = await generateStory(formData)
      const newStory = res.data
      setStories((prev) => [newStory, ...prev])
      toast.success('Your story is ready! ✨')
      setPrompt('')
      setAudioBlob(null)
      setAudioUrl(null)
      setSelectedStory(newStory)
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Story generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this story?')) return
    try {
      await deleteStory(id)
      setStories((prev) => prev.filter((s) => s.id !== id))
      toast.success('Story deleted')
    } catch {
      toast.error('Failed to delete story')
    }
  }

  const handleLogout = () => {
    logoutUser()
    navigate('/signin')
    toast.success('Logged out!')
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div className="app-layout">
      {/* Navbar */}
      <nav className="navbar">
        <a href="/dashboard" className="navbar-brand">
          <span className="nav-logo">📖</span>
          <span className="nav-name">StoryBook</span>
        </a>
        <div className="navbar-right">
          <div className="user-chip">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            {user?.name?.split(' ')[0]}
          </div>
          <button id="logout-btn" className="btn btn-ghost" onClick={handleLogout} style={{ padding: '8px 14px', fontSize: '13px' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        {/* Hero */}
        <div className="hero">
          <div className="hero-badge">
            <span>✨</span> AI-Powered Storyteller
          </div>
          <h1>
            Create <span className="gradient-text">Magical Stories</span><br />
            Just For You
          </h1>
          <p>
            Speak or type your idea — our AI crafts a personalized story perfectly tuned for {AGE_ICONS[user?.age_group] || '✨'} <strong>{user?.age_group || 'you'}</strong>
          </p>
        </div>

        {/* Story Creator */}
        <div className="creator-card">
          <h2>🪄 Create a New Story</h2>
          <p className="subtitle">What story shall we craft today?</p>

          {/* Input Mode Tabs */}
          <div className="input-mode-tabs">
            <button
              id="tab-text"
              className={`tab-btn ${mode === 'text' ? 'active' : ''}`}
              onClick={() => setMode('text')}
            >
              ✏️ Type Your Idea
            </button>
            <button
              id="tab-voice"
              className={`tab-btn ${mode === 'voice' ? 'active' : ''}`}
              onClick={() => setMode('voice')}
            >
              🎙️ Speak Your Idea
            </button>
          </div>

          {/* Text Input */}
          {mode === 'text' && (
            <textarea
              id="story-prompt"
              className="story-textarea"
              placeholder="e.g. A young dragon who is afraid of fire discovers a hidden talent that saves his village…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          )}

          {/* Voice Input */}
          {mode === 'voice' && (
            <div className="voice-recorder">
              <button
                id="mic-btn"
                className={`mic-btn ${isRecording ? 'recording' : ''}`}
                onClick={isRecording ? stopRecording : startRecording}
              >
                {isRecording ? <MicOff size={30} /> : <Mic size={30} />}
              </button>
              <p className="voice-status">
                {isRecording ? '🔴 Recording… tap to stop' : audioUrl ? '✅ Recording ready! Verify below.' : '🎙️ Tap the microphone to start speaking'}
              </p>
              
              {audioUrl && (
                <div className="audio-preview">
                  <audio src={audioUrl} controls />
                  <button className="btn btn-danger" onClick={() => { setAudioBlob(null); setAudioUrl(null) }} style={{ padding: '8px' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Genre & Language Row */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '16px' }}>
            {/* Genre Selector */}
            <div style={{ flex: 2, minWidth: '240px' }}>
              <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>Choose a Genre (optional)</label>
              <div className="genre-chips">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    id={`genre-${g.toLowerCase()}`}
                    className={`genre-chip ${genre === g ? 'active' : ''}`}
                    onClick={() => setGenre(genre === g ? null : g)}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Language Selector */}
            <div style={{ flex: 1, minWidth: '240px' }}>
              <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>Tell the story in…</label>
              <div className="genre-chips">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.value}
                    className={`genre-chip lang-chip ${language === l.value ? 'active' : ''}`}
                    onClick={() => setLanguage(l.value)}
                    style={{ fontSize: '13px' }}
                  >
                    <span style={{ marginRight: '6px' }}>{l.icon}</span> {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button
            id="generate-btn"
            className="btn btn-primary"
            style={{ marginTop: '24px', maxWidth: '320px' }}
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating
              ? <><span className="spinner" /> <span className="generating-text">Crafting your story…</span></>
              : <><Wand2 size={18} /> Generate Story</>
            }
          </button>
        </div>

        {/* Story Library */}
        <div>
          <div className="section-header">
            <h2 className="section-title">📚 Your Story Library</h2>
            <span style={{ fontSize: '14px', color: 'var(--clr-text-muted)' }}>
              {stories.length} {stories.length === 1 ? 'story' : 'stories'}
            </span>
          </div>

          <div className="stories-grid">
            {loadingStories ? (
              <div className="loading-story">
                <div className="story-spinner" />
                <p>Loading your stories…</p>
              </div>
            ) : stories.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📜</div>
                <h3>No stories yet</h3>
                <p>Create your first magical story above!</p>
              </div>
            ) : (
              stories.map((story) => (
                <div
                  key={story.id}
                  className="story-card"
                  id={`story-card-${story.id}`}
                  onClick={() => setSelectedStory(story)}
                >
                  <div className="story-icon">{getStoryIcon(story.id)}</div>
                  <div className="story-title">{story.title}</div>
                  <div className="story-meta">
                    {story.genre && <span className="story-badge badge-genre">{story.genre}</span>}
                    <span className={`story-badge badge-${story.age_group}`}>
                      {AGE_ICONS[story.age_group]} {story.age_group}
                    </span>
                    <span className="story-date">{formatDate(story.created_at)}</span>
                    <button
                      className="btn btn-danger"
                      id={`delete-story-${story.id}`}
                      onClick={(e) => handleDelete(story.id, e)}
                      style={{ marginLeft: 'auto', padding: '4px 10px' }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Story Reader Modal */}
      {selectedStory && (
        <StoryReader story={selectedStory} onClose={() => setSelectedStory(null)} />
      )}
    </div>
  )
}
