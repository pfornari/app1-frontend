import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Box, TextField, Button, Typography, Alert, CircularProgress } from '@mui/material'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ usua_nombre: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.usua_nombre, form.password)
      navigate('/')
    } catch {
      setError('Usuario o contraseña incorrectos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{
      width: '100vw', height: '100vh',
      backgroundImage: 'url(/fondo.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      '&::before': {
        content: '""', position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.35)',
      }
    }}>
      <Box sx={{
        position: 'relative', zIndex: 1,
        background: 'rgba(255,255,255,0.95)',
        borderRadius: 4, p: 5, width: 380, textAlign: 'center',
      }}>
        <img src="/logo.png" alt="SAGTA" style={{ width: 100, height: 100, objectFit: 'contain', marginBottom: 12, mixBlendMode: 'multiply' }} />
        <Typography variant="h5" color="primary" fontWeight={700} mb={0.5}>SAGTA</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>Sistema de Gestión Agropecuaria</Typography>

        {error && <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField fullWidth label="Usuario" name="usua_nombre" value={form.usua_nombre} onChange={handleChange} margin="normal" required autoFocus />
          <TextField fullWidth label="Contraseña" name="password" type="password" value={form.password} onChange={handleChange} margin="normal" required />
          <Button fullWidth type="submit" variant="contained" size="large" sx={{ mt: 3, py: 1.5, fontWeight: 600 }} disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Ingresar'}
          </Button>
        </form>
      </Box>
    </Box>
  )
}