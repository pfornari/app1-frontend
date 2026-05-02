import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogContent,
  DialogActions, TextField, MenuItem, Alert, Snackbar,
  CircularProgress, IconButton, Tooltip
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import api from '../api/axios'

const formVacio = {
  clie_nombre: '', cuit: '', clie_direccion: '', clie_codigo_postal: '',
  clie_telefono: '', clie_email: '', localidad: '', provincia: '',
  clie_contacto_nya: '', clie_contacto_telefono: '',
  clie_contacto_celular: '', clie_contacto_email: '', clie_observaciones: '',
}

function SeccionTitulo({ titulo }) {
  return (
    <Box sx={{ background: '#e3f2fd', borderLeft: '3px solid #1565c0', px: 1.5, py: 1, mb: 2, borderRadius: '0 4px 4px 0' }}>
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#0d47a1', letterSpacing: 0.5 }}>{titulo}</Typography>
    </Box>
  )
}

function Campo({ label, children }) {
  return (
    <Box display="flex" flexDirection="column" gap={0.5}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
      {children}
    </Box>
  )
}

export default function Clientes() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: clientes, isLoading } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/api/contabilidad/clientes/').then(r => r.data),
  })

  const { data: provincias } = useQuery({
    queryKey: ['provincias'],
    queryFn: () => api.get('/api/catalogos/provincias/').then(r => r.data),
  })

  const { data: localidades } = useQuery({
    queryKey: ['localidades', form.provincia],
    queryFn: () => api.get(`/api/catalogos/localidades/?provincia=${form.provincia}`).then(r => r.data),
    enabled: !!form.provincia,
  })

  const crearMutation = useMutation({
    mutationFn: (data) => api.post('/api/contabilidad/clientes/', data),
    onSuccess: () => { queryClient.invalidateQueries(['clientes']); cerrarDialog(); setSnackbar({ open: true, msg: 'Cliente creado correctamente.', severity: 'success' }) },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear.', severity: 'error' })
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/contabilidad/clientes/${id}/`, data),
    onSuccess: () => { queryClient.invalidateQueries(['clientes']); cerrarDialog(); setSnackbar({ open: true, msg: 'Cliente actualizado correctamente.', severity: 'success' }) },
    onError: () => setSnackbar({ open: true, msg: 'Error al actualizar.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/contabilidad/clientes/${id}/`),
    onSuccess: () => { queryClient.invalidateQueries(['clientes']); setSnackbar({ open: true, msg: 'Cliente eliminado.', severity: 'success' }) },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setDialogOpen(true) }
  const abrirEditar = (c) => {
    setEditando(c)
    setForm({
      clie_nombre: c.clie_nombre || '', cuit: c.cuit || '',
      clie_direccion: c.clie_direccion || '', clie_codigo_postal: c.clie_codigo_postal || '',
      clie_telefono: c.clie_telefono || '', clie_email: c.clie_email || '',
      localidad: c.localidad || '', provincia: '',
      clie_contacto_nya: c.clie_contacto_nya || '', clie_contacto_telefono: c.clie_contacto_telefono || '',
      clie_contacto_celular: c.clie_contacto_celular || '', clie_contacto_email: c.clie_contacto_email || '',
      clie_observaciones: c.clie_observaciones || '',
    })
    setDialogOpen(true)
  }
  const cerrarDialog = () => { setDialogOpen(false); setEditando(null); setForm(formVacio) }
  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'provincia') setForm({ ...form, provincia: value, localidad: '' })
    else setForm({ ...form, [name]: value })
  }
  const handleSubmit = () => {
    const payload = {
      clie_nombre: form.clie_nombre, cuit: form.cuit || null,
      clie_direccion: form.clie_direccion || null, clie_codigo_postal: form.clie_codigo_postal || null,
      clie_telefono: form.clie_telefono || null, clie_email: form.clie_email || null,
      localidad: form.localidad || null,
      clie_contacto_nya: form.clie_contacto_nya || null, clie_contacto_telefono: form.clie_contacto_telefono || null,
      clie_contacto_celular: form.clie_contacto_celular || null, clie_contacto_email: form.clie_contacto_email || null,
      clie_observaciones: form.clie_observaciones || null,
    }
    if (editando) editarMutation.mutate({ id: editando.clie_id, data: payload })
    else crearMutation.mutate(payload)
  }

  const columnas = [
    { field: 'clie_nombre', headerName: 'Nombre', width: 200 },
    { field: 'cuit', headerName: 'CUIT', width: 140 },
    { field: 'localidad_nombre', headerName: 'Localidad', width: 150 },
    { field: 'clie_telefono', headerName: 'Teléfono', width: 130 },
    { field: 'clie_email', headerName: 'Email', width: 180 },
    {
      field: 'acciones', headerName: 'Acciones', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Editar"><IconButton size="small" onClick={() => abrirEditar(params.row)}><EditIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={() => { if (window.confirm('¿Eliminar este cliente?')) eliminarMutation.mutate(params.row.clie_id) }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Clientes</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nuevo Cliente</Button>
      </Box>
      {isLoading ? <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box> : (
        <DataGrid rows={clientes?.results || clientes || []} columns={columnas} getRowId={(row) => row.clie_id}
          pageSizeOptions={[20, 50]} initialState={{ pagination: { paginationModel: { pageSize: 20 } } }} autoHeight disableRowSelectionOnClick />
      )}

      <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
        <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>{editando ? 'Editar Cliente' : 'Nuevo Cliente'}</Typography>
        </Box>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <SeccionTitulo titulo="IDENTIFICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 2, mb: 3 }}>
            <Campo label="Nombre"><TextField name="clie_nombre" value={form.clie_nombre} onChange={handleChange} size="small" fullWidth placeholder="Nombre del cliente" /></Campo>
            <Campo label="CUIT"><TextField name="cuit" value={form.cuit} onChange={handleChange} size="small" fullWidth placeholder="XX-XXXXXXXX-X" /></Campo>
          </Box>

          <SeccionTitulo titulo="UBICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Dirección"><TextField name="clie_direccion" value={form.clie_direccion} onChange={handleChange} size="small" fullWidth placeholder="Dirección" /></Campo>
            <Campo label="Provincia">
              <TextField select name="provincia" value={form.provincia} onChange={handleChange} size="small" fullWidth>
                <MenuItem value="">Seleccionar...</MenuItem>
                {provincias?.map(p => <MenuItem key={p.prvi_id} value={p.prvi_id}>{p.prvi_nombre}</MenuItem>)}
              </TextField>
            </Campo>
            <Campo label="Localidad">
              <TextField select name="localidad" value={form.localidad} onChange={handleChange} size="small" fullWidth disabled={!form.provincia}>
                <MenuItem value="">Seleccionar...</MenuItem>
                {localidades?.map(l => <MenuItem key={l.loca_id} value={l.loca_id}>{l.loca_nombre}</MenuItem>)}
              </TextField>
            </Campo>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 3 }}>
            <Campo label="Código Postal"><TextField name="clie_codigo_postal" value={form.clie_codigo_postal} onChange={handleChange} size="small" fullWidth placeholder="2300" /></Campo>
            <Campo label="Teléfono"><TextField name="clie_telefono" value={form.clie_telefono} onChange={handleChange} size="small" fullWidth placeholder="Teléfono" /></Campo>
            <Campo label="Email"><TextField name="clie_email" value={form.clie_email} onChange={handleChange} size="small" fullWidth placeholder="email@ejemplo.com" /></Campo>
          </Box>

          <SeccionTitulo titulo="CONTACTO" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Nombre y Apellido"><TextField name="clie_contacto_nya" value={form.clie_contacto_nya} onChange={handleChange} size="small" fullWidth placeholder="Contacto" /></Campo>
            <Campo label="Teléfono"><TextField name="clie_contacto_telefono" value={form.clie_contacto_telefono} onChange={handleChange} size="small" fullWidth placeholder="Teléfono contacto" /></Campo>
            <Campo label="Email"><TextField name="clie_contacto_email" value={form.clie_contacto_email} onChange={handleChange} size="small" fullWidth placeholder="email@ejemplo.com" /></Campo>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2, mb: 1 }}>
            <Campo label="Celular"><TextField name="clie_contacto_celular" value={form.clie_contacto_celular} onChange={handleChange} size="small" fullWidth placeholder="Celular contacto" /></Campo>
            <Campo label="Observaciones"><TextField name="clie_observaciones" value={form.clie_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={2} placeholder="Observaciones adicionales" /></Campo>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1.5, justifyContent: 'flex-end', borderTop: '0.5px solid', borderColor: 'divider' }}>
          <Button variant="contained" onClick={handleSubmit} disabled={crearMutation.isPending || editarMutation.isPending} sx={{ minWidth: 120 }}>
            {crearMutation.isPending || editarMutation.isPending ? <CircularProgress size={20} color="inherit" /> : editando ? 'Guardar cambios' : 'Crear'}
          </Button>
          <Button onClick={cerrarDialog} variant="outlined" sx={{ minWidth: 120 }}>Cancelar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.msg}</Alert>
      </Snackbar>
    </Box>
  )
}