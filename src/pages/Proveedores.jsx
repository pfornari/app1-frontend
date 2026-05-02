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
  prov_nombre: '', cuit: '', prov_direccion: '', prov_codigo_postal: '',
  prov_telefono: '', prov_email: '', localidad: '', provincia: '',
  prov_contacto_nya: '', prov_contacto_telefono: '',
  prov_contacto_celular: '', prov_contacto_email: '', prov_observaciones: '',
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

export default function Proveedores() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: proveedores, isLoading } = useQuery({
    queryKey: ['proveedores'],
    queryFn: () => api.get('/api/contabilidad/proveedores/').then(r => r.data),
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
    mutationFn: (data) => api.post('/api/contabilidad/proveedores/', data),
    onSuccess: () => { queryClient.invalidateQueries(['proveedores']); cerrarDialog(); setSnackbar({ open: true, msg: 'Proveedor creado correctamente.', severity: 'success' }) },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear.', severity: 'error' })
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/contabilidad/proveedores/${id}/`, data),
    onSuccess: () => { queryClient.invalidateQueries(['proveedores']); cerrarDialog(); setSnackbar({ open: true, msg: 'Proveedor actualizado correctamente.', severity: 'success' }) },
    onError: () => setSnackbar({ open: true, msg: 'Error al actualizar.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/contabilidad/proveedores/${id}/`),
    onSuccess: () => { queryClient.invalidateQueries(['proveedores']); setSnackbar({ open: true, msg: 'Proveedor eliminado.', severity: 'success' }) },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setDialogOpen(true) }
  const abrirEditar = (p) => {
    setEditando(p)
    setForm({
      prov_nombre: p.prov_nombre || '', cuit: p.cuit || '',
      prov_direccion: p.prov_direccion || '', prov_codigo_postal: p.prov_codigo_postal || '',
      prov_telefono: p.prov_telefono || '', prov_email: p.prov_email || '',
      localidad: p.localidad || '', provincia: '',
      prov_contacto_nya: p.prov_contacto_nya || '', prov_contacto_telefono: p.prov_contacto_telefono || '',
      prov_contacto_celular: p.prov_contacto_celular || '', prov_contacto_email: p.prov_contacto_email || '',
      prov_observaciones: p.prov_observaciones || '',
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
      prov_nombre: form.prov_nombre, cuit: form.cuit || null,
      prov_direccion: form.prov_direccion || null, prov_codigo_postal: form.prov_codigo_postal || null,
      prov_telefono: form.prov_telefono || null, prov_email: form.prov_email || null,
      localidad: form.localidad || null,
      prov_contacto_nya: form.prov_contacto_nya || null, prov_contacto_telefono: form.prov_contacto_telefono || null,
      prov_contacto_celular: form.prov_contacto_celular || null, prov_contacto_email: form.prov_contacto_email || null,
      prov_observaciones: form.prov_observaciones || null,
    }
    if (editando) editarMutation.mutate({ id: editando.prov_id, data: payload })
    else crearMutation.mutate(payload)
  }

  const columnas = [
    { field: 'prov_nombre', headerName: 'Nombre', width: 200 },
    { field: 'cuit', headerName: 'CUIT', width: 140 },
    { field: 'localidad_nombre', headerName: 'Localidad', width: 150 },
    { field: 'prov_telefono', headerName: 'Teléfono', width: 130 },
    { field: 'prov_email', headerName: 'Email', width: 180 },
    {
      field: 'acciones', headerName: 'Acciones', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Editar"><IconButton size="small" onClick={() => abrirEditar(params.row)}><EditIcon fontSize="small" /></IconButton></Tooltip>
          <Tooltip title="Eliminar"><IconButton size="small" color="error" onClick={() => { if (window.confirm('¿Eliminar este proveedor?')) eliminarMutation.mutate(params.row.prov_id) }}><DeleteIcon fontSize="small" /></IconButton></Tooltip>
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Proveedores</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nuevo Proveedor</Button>
      </Box>
      {isLoading ? <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box> : (
        <DataGrid rows={proveedores?.results || proveedores || []} columns={columnas} getRowId={(row) => row.prov_id}
          pageSizeOptions={[20, 50]} initialState={{ pagination: { paginationModel: { pageSize: 20 } } }} autoHeight disableRowSelectionOnClick />
      )}

      <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
        <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>{editando ? 'Editar Proveedor' : 'Nuevo Proveedor'}</Typography>
        </Box>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <SeccionTitulo titulo="IDENTIFICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 2, mb: 3 }}>
            <Campo label="Nombre"><TextField name="prov_nombre" value={form.prov_nombre} onChange={handleChange} size="small" fullWidth placeholder="Nombre del proveedor" /></Campo>
            <Campo label="CUIT"><TextField name="cuit" value={form.cuit} onChange={handleChange} size="small" fullWidth placeholder="XX-XXXXXXXX-X" /></Campo>
          </Box>

          <SeccionTitulo titulo="UBICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Dirección"><TextField name="prov_direccion" value={form.prov_direccion} onChange={handleChange} size="small" fullWidth placeholder="Dirección" /></Campo>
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
            <Campo label="Código Postal"><TextField name="prov_codigo_postal" value={form.prov_codigo_postal} onChange={handleChange} size="small" fullWidth placeholder="2300" /></Campo>
            <Campo label="Teléfono"><TextField name="prov_telefono" value={form.prov_telefono} onChange={handleChange} size="small" fullWidth placeholder="Teléfono" /></Campo>
            <Campo label="Email"><TextField name="prov_email" value={form.prov_email} onChange={handleChange} size="small" fullWidth placeholder="email@ejemplo.com" /></Campo>
          </Box>

          <SeccionTitulo titulo="CONTACTO" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Nombre y Apellido"><TextField name="prov_contacto_nya" value={form.prov_contacto_nya} onChange={handleChange} size="small" fullWidth placeholder="Contacto" /></Campo>
            <Campo label="Teléfono"><TextField name="prov_contacto_telefono" value={form.prov_contacto_telefono} onChange={handleChange} size="small" fullWidth placeholder="Teléfono contacto" /></Campo>
            <Campo label="Email"><TextField name="prov_contacto_email" value={form.prov_contacto_email} onChange={handleChange} size="small" fullWidth placeholder="email@ejemplo.com" /></Campo>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2, mb: 1 }}>
            <Campo label="Celular"><TextField name="prov_contacto_celular" value={form.prov_contacto_celular} onChange={handleChange} size="small" fullWidth placeholder="Celular contacto" /></Campo>
            <Campo label="Observaciones"><TextField name="prov_observaciones" value={form.prov_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={2} placeholder="Observaciones adicionales" /></Campo>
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