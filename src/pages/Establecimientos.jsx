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
  estb_nombre: '',
  cuit: '',
  estb_direccion: '',
  estb_codigo_postal: '',
  estb_telefono: '',
  localidad: '',
  estb_contacto_nya: '',
  estb_contacto_telefono: '',
  estb_contacto_email: '',
  estb_contacto_celular: '',
  estb_observaciones: '',
  provincia: '',
}

function SeccionTitulo({ titulo }) {
  return (
    <Box sx={{
      background: '#e3f2fd',
      borderLeft: '3px solid #1565c0',
      px: 1.5, py: 1, mb: 2,
      borderRadius: '0 4px 4px 0',
    }}>
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#0d47a1', letterSpacing: 0.5 }}>
        {titulo}
      </Typography>
    </Box>
  )
}

function Campo({ label, children }) {
  return (
    <Box display="flex" flexDirection="column" gap={0.5}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>
        {label}
      </Typography>
      {children}
    </Box>
  )
}

export default function Establecimientos() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: establecimientos, isLoading } = useQuery({
    queryKey: ['establecimientos'],
    queryFn: () => api.get('/api/gestion/establecimientos/').then(r => r.data),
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
    mutationFn: (data) => api.post('/api/gestion/establecimientos/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['establecimientos'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Establecimiento creado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Error al crear.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/gestion/establecimientos/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['establecimientos'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Establecimiento actualizado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Error al actualizar.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/gestion/establecimientos/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['establecimientos'])
      setSnackbar({ open: true, msg: 'Establecimiento eliminado.', severity: 'success' })
    },
  })

  const abrirCrear = () => {
    setEditando(null)
    setForm(formVacio)
    setDialogOpen(true)
  }

  const abrirEditar = (estb) => {
    setEditando(estb)
    setForm({
      estb_nombre: estb.estb_nombre || '',
      cuit: estb.cuit || '',
      estb_direccion: estb.estb_direccion || '',
      estb_codigo_postal: estb.estb_codigo_postal || '',
      estb_telefono: estb.estb_telefono || '',
      localidad: estb.localidad || '',
      estb_contacto_nya: estb.estb_contacto_nya || '',
      estb_contacto_telefono: estb.estb_contacto_telefono || '',
      estb_contacto_email: estb.estb_contacto_email || '',
      estb_contacto_celular: estb.estb_contacto_celular || '',
      estb_observaciones: estb.estb_observaciones || '',
      provincia: '',
    })
    setDialogOpen(true)
  }

  const cerrarDialog = () => {
    setDialogOpen(false)
    setEditando(null)
    setForm(formVacio)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (name === 'provincia') {
      setForm({ ...form, provincia: value, localidad: '' })
    } else {
      setForm({ ...form, [name]: value })
    }
  }

  const handleSubmit = () => {
    const payload = {
      estb_nombre: form.estb_nombre,
      cuit: form.cuit || null,
      estb_direccion: form.estb_direccion || null,
      estb_codigo_postal: form.estb_codigo_postal || null,
      estb_telefono: form.estb_telefono || null,
      localidad: form.localidad || null,
      estb_contacto_nya: form.estb_contacto_nya || null,
      estb_contacto_telefono: form.estb_contacto_telefono || null,
      estb_contacto_email: form.estb_contacto_email || null,
      estb_contacto_celular: form.estb_contacto_celular || null,
      estb_observaciones: form.estb_observaciones || null,
    }
    if (editando) {
      editarMutation.mutate({ id: editando.estb_id, data: payload })
    } else {
      crearMutation.mutate(payload)
    }
  }

  const columnas = [
    { field: 'estb_nombre', headerName: 'Nombre', width: 200 },
    { field: 'cuit', headerName: 'CUIT', width: 150 },
    { field: 'localidad_nombre', headerName: 'Localidad', width: 150 },
    { field: 'estb_telefono', headerName: 'Teléfono', width: 130 },
    { field: 'estb_email', headerName: 'Email', width: 180 },
    {
      field: 'acciones', headerName: 'Acciones', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Editar">
            <IconButton size="small" onClick={() => abrirEditar(params.row)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" onClick={() => {
              if (window.confirm('¿Eliminar este establecimiento?')) {
                eliminarMutation.mutate(params.row.estb_id)
              }
            }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Establecimientos</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
          Nuevo Establecimiento
        </Button>
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <DataGrid
          rows={establecimientos?.results || establecimientos || []}
          columns={columnas}
          getRowId={(row) => row.estb_id}
          pageSizeOptions={[20, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
          autoHeight
          disableRowSelectionOnClick
        />
      )}

      <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
        <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
            {editando ? 'Editar Establecimiento' : 'Nuevo Establecimiento'}
          </Typography>
        </Box>

        <DialogContent sx={{ px: 3, py: 3 }}>

          <SeccionTitulo titulo="IDENTIFICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 2, mb: 3 }}>
            <Campo label="Nombre">
              <TextField
                name="estb_nombre"
                value={form.estb_nombre}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Nombre del establecimiento"
              />
            </Campo>
            <Campo label="CUIT">
              <TextField
                name="cuit"
                value={form.cuit}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="XX-XXXXXXXX-X"
              />
            </Campo>
          </Box>

          <SeccionTitulo titulo="UBICACIÓN" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Dirección">
              <TextField
                name="estb_direccion"
                value={form.estb_direccion}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Dirección"
              />
            </Campo>
            <Campo label="Provincia">
              <TextField
                select
                name="provincia"
                value={form.provincia}
                onChange={handleChange}
                size="small"
                fullWidth
              >
                <MenuItem value="">Seleccionar...</MenuItem>
                {provincias?.map(p => (
                  <MenuItem key={p.prvi_id} value={p.prvi_id}>{p.prvi_nombre}</MenuItem>
                ))}
              </TextField>
            </Campo>
            <Campo label="Localidad">
              <TextField
                select
                name="localidad"
                value={form.localidad}
                onChange={handleChange}
                size="small"
                fullWidth
                disabled={!form.provincia}
              >
                <MenuItem value="">Seleccionar...</MenuItem>
                {localidades?.map(l => (
                  <MenuItem key={l.loca_id} value={l.loca_id}>{l.loca_nombre}</MenuItem>
                ))}
              </TextField>
            </Campo>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
            <Campo label="Código Postal">
              <TextField
                name="estb_codigo_postal"
                value={form.estb_codigo_postal}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="2300"
              />
            </Campo>
            <Campo label="Teléfono">
              <TextField
                name="estb_telefono"
                value={form.estb_telefono}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Teléfono"
              />
            </Campo>
          </Box>

          <SeccionTitulo titulo="CONTACTO" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
            <Campo label="Nombre y Apellido">
              <TextField
                name="estb_contacto_nya"
                value={form.estb_contacto_nya}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Contacto"
              />
            </Campo>
            <Campo label="Teléfono">
              <TextField
                name="estb_contacto_telefono"
                value={form.estb_contacto_telefono}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Teléfono contacto"
              />
            </Campo>
            <Campo label="Email">
              <TextField
                name="estb_contacto_email"
                value={form.estb_contacto_email}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="email@ejemplo.com"
              />
            </Campo>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2, mb: 1 }}>
            <Campo label="Celular">
              <TextField
                name="estb_contacto_celular"
                value={form.estb_contacto_celular}
                onChange={handleChange}
                size="small"
                fullWidth
                placeholder="Celular contacto"
              />
            </Campo>
            <Campo label="Observaciones">
              <TextField
                name="estb_observaciones"
                value={form.estb_observaciones}
                onChange={handleChange}
                size="small"
                fullWidth
                multiline
                rows={2}
                placeholder="Observaciones adicionales"
              />
            </Campo>
          </Box>

        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, gap: 1.5, justifyContent: 'flex-end', borderTop: '0.5px solid', borderColor: 'divider' }}>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={crearMutation.isPending || editarMutation.isPending}
            sx={{ minWidth: 120 }}
          >
            {crearMutation.isPending || editarMutation.isPending
              ? <CircularProgress size={20} color="inherit" />
              : editando ? 'Guardar cambios' : 'Crear'
            }
          </Button>
          <Button onClick={cerrarDialog} variant="outlined" sx={{ minWidth: 120 }}>
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.msg}
        </Alert>
      </Snackbar>
    </Box>
  )
}