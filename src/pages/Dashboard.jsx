import { Box, Typography } from '@mui/material'

export default function Dashboard() {
  return (
    <Box sx={{
      position: 'fixed',
      top: 64, left: 240, right: 0, bottom: 0,
      backgroundImage: 'url(/fondo.png)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      textAlign: 'center',
      '&::before': {
        content: '""', position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.35)',
      }
    }}>
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <img
          src="/logo.png"
          alt="SAGTA"
          style={{
            width: 220, height: 220, objectFit: 'contain',
            marginBottom: 24,
            filter: 'drop-shadow(0 0 20px white)',
          }}
        />
        <Typography variant="h3" fontWeight={700} sx={{ color: 'white', textShadow: '0 2px 8px rgba(0,0,0,0.5)', mb: 1 }}>
          Bienvenido a SAGTA
        </Typography>
        <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.9)', textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
          Sistema de Gestión Agropecuaria
        </Typography>
      </Box>
    </Box>
  )
}