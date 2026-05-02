import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton,
  Divider, Avatar, Menu, MenuItem, Tooltip
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import AgricultureIcon from '@mui/icons-material/Agriculture'
import PetsIcon from '@mui/icons-material/Pets'
import BusinessIcon from '@mui/icons-material/Business'
import PeopleIcon from '@mui/icons-material/People'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import SellIcon from '@mui/icons-material/Sell'
import SecurityIcon from '@mui/icons-material/Security'
import LandscapeIcon from '@mui/icons-material/Landscape'
import GrassIcon from '@mui/icons-material/Grass'
import LogoutIcon from '@mui/icons-material/Logout'

const DRAWER_WIDTH = 240

const menuItems = [
  {
    grupo: 'Gestión',
    items: [
      { label: 'Establecimientos', path: '/establecimientos', icon: <BusinessIcon /> },
      { label: 'Tambos', path: '/tambos', icon: <AgricultureIcon /> },
      { label: 'Campos', path: '/campos', icon: <LandscapeIcon /> },
      { label: 'Animales', path: '/animales', icon: <PetsIcon /> },
      { label: 'Razas', path: '/razas', icon: <PetsIcon /> },
      { label: 'Categorías Animales', path: '/categorias', icon: <PetsIcon /> },
    ]
  },
  {
    grupo: 'Contabilidad',
    items: [
      { label: 'Clientes', path: '/clientes', icon: <PeopleIcon /> },
      { label: 'Proveedores', path: '/proveedores', icon: <LocalShippingIcon /> },
      { label: 'Ventas', path: '/ventas', icon: <SellIcon /> },
      { label: 'Compras', path: '/compras', icon: <ShoppingCartIcon /> },
      { label: 'Cajas', path: '/cajas', icon: <AccountBalanceIcon /> },
    ]
  },
  {
    grupo: 'Seguridad',
    items: [
      { label: 'Usuarios', path: '/usuarios', icon: <SecurityIcon /> },
    ]
  },
]

export default function Layout({ children }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)

  const handleLogout = () => {
    setAnchorEl(null)
    logout()
    navigate('/login')
  }

  const drawer = (
    <Box display="flex" flexDirection="column" height="100%">
      <Toolbar>
        <Box display="flex" alignItems="center" gap={1}>
          <img src="/logo.png" alt="SAGTA" style={{ width: 32, height: 32, objectFit: 'contain' }} />
          <Typography variant="h6" color="primary" fontWeight="bold">
            SAGTA
          </Typography>
        </Box>
      </Toolbar>
      <Divider />

      <Box flex={1}>
        {menuItems.map((grupo) => (
          <Box key={grupo.grupo}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ px: 2, pt: 2, pb: 0.5, display: 'block', fontWeight: 600 }}
            >
              {grupo.grupo.toUpperCase()}
            </Typography>
            <List dense>
              {grupo.items.map((item) => (
                <ListItem key={item.path} disablePadding>
                  <ListItemButton
                    selected={location.pathname === item.path}
                    onClick={() => { navigate(item.path); setMobileOpen(false) }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
            <Divider />
          </Box>
        ))}
      </Box>

      {/* Cerrar sesión al final del menú */}
      <Box>
        <Divider />
        <List dense>
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout} sx={{ color: 'error.main' }}>
              <ListItemIcon sx={{ minWidth: 36, color: 'error.main' }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Cerrar sesión" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit" edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Sistema de Gestión Agropecuaria
          </Typography>
          <Tooltip title="Cuenta">
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} color="inherit">
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>A</Avatar>
            </IconButton>
          </Tooltip>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem onClick={handleLogout}>Cerrar sesión</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH, flexShrink: 0,
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
        }}
      >
        {drawer}
      </Drawer>

      <Drawer
        variant="temporary" open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
      >
        {drawer}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        {children}
      </Box>
    </Box>
  )
}