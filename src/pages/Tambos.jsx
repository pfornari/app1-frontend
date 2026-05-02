import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogContent,
  DialogActions, TextField, MenuItem, Alert, Snackbar,
  CircularProgress, IconButton, Tooltip
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import api from '../api/axios'

const formVacio = {
  tamb_nombre: '',
  establecimiento: '',
  tamb_fecha_establecimiento: '',
  tamb_direccion: '',
  tamb_codigo_postal: '',
  tamb_observaciones: '',
  localidad: '',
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

function formatearFecha(fecha) {
  if (!fecha) return ''
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

export default function Tambos() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: tambos, isLoading } = useQuery({
    queryKey: ['tambos'],
    queryFn: () => api.get('/api/gestion/tambos/').then(r => r.data),
  })

  const { data: establecimientos } = useQuery({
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
    mutationFn: (data) => api.post('/api/gestion/tambos/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tambos'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Tambo creado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Error al crear.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/gestion/tambos/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tambos'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Tambo actualizado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Error al actualizar.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/gestion/tambos/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['tambos'])
      setSnackbar({ open: true, msg: 'Tambo eliminado.', severity: 'success' })
    },
  })

  const abrirCrear = () => {
    setEditando(null)
    setForm(formVacio)
    setDialogOpen(true)
  }

  const abrirEditar = (tambo) => {
    setEditando(tambo)
    setForm({
      tamb_nombre: tambo.tamb_nombre || '',
      establecimiento: tambo.establecimiento || '',
      tamb_fecha_establecimiento: tambo.tamb_fecha_establecimiento || '',
      tamb_direccion: tambo.tamb_direccion || '',
      tamb_codigo_postal: tambo.tamb_codigo_postal || '',
      tamb_observaciones: tambo.tamb_observaciones || '',
      localidad: tambo.localidad || '',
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
      tamb_nombre: form.tamb_nombre,
      establecimiento: form.establecimiento || null,
      tamb_fecha_establecimiento: form.tamb_fecha_establecimiento || null,
      tamb_direccion: form.tamb_direccion || null,
      tamb_codigo_postal: form.tamb_codigo_postal || null,
      tamb_observaciones: form.tamb_observaciones || null,
      localidad: form.localidad || null,
    }
    if (editando) {
      editarMutation.mutate({ id: editando.tamb_id, data: payload })
    } else {
      crearMutation.mutate(payload)
    }
  }

  const columnas = [
    { field: 'tamb_nombre', headerName: 'Nombre', width: 200 },
    { field: 'establecimiento_nombre', headerName: 'Establecimiento', width: 200 },
    { field: 'localidad_nombre', headerName: 'Localidad', width: 150 },
    {
      field: 'tamb_fecha_establecimiento', headerName: 'Fecha Estab.', width: 130,
      valueFormatter: (v) => formatearFecha(v)
    },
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
              if (window.confirm('¿Eliminar este tambo?')) {
                eliminarMutation.mutate(params.row.tamb_id)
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
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Tambos</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
            Nuevo Tambo
          </Button>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}>
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={tambos?.results || tambos || []}
            columns={columnas}
            getRowId={(row) => row.tamb_id}
            pageSizeOptions={[20, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            autoHeight
            disableRowSelectionOnClick
          />
        )}

        <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
          <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
            <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
              {editando ? 'Editar Tambo' : 'Nuevo Tambo'}
            </Typography>
          </Box>

          <DialogContent sx={{ px: 3, py: 3 }}>

            <SeccionTitulo titulo="IDENTIFICACIÓN" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 3 }}>
              <Campo label="Nombre">
                <TextField
                  name="tamb_nombre"
                  value={form.tamb_nombre}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                  placeholder="Nombre del tambo"
                />
              </Campo>
              <Campo label="Establecimiento">
                <TextField
                  select
                  name="establecimiento"
                  value={form.establecimiento}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="">Seleccionar...</MenuItem>
                  {(establecimientos?.results || establecimientos || []).map(e => (
                    <MenuItem key={e.estb_id} value={e.estb_id}>{e.estb_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Fecha de establecimiento">
                <DatePicker
                  value={form.tamb_fecha_establecimiento ? dayjs(form.tamb_fecha_establecimiento) : null}
                  onChange={(newValue) => {
                    setForm({
                      ...form,
                      tamb_fecha_establecimiento: newValue ? newValue.format('YYYY-MM-DD') : ''
                    })
                  }}
                  format="DD/MM/YYYY"
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Campo>
            </Box>

            <SeccionTitulo titulo="UBICACIÓN" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
              <Campo label="Dirección">
                <TextField
                  name="tamb_direccion"
                  value={form.tamb_direccion}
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
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2, mb: 1 }}>
              <Campo label="Código Postal">
                <TextField
                  name="tamb_codigo_postal"
                  value={form.tamb_codigo_postal}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                  placeholder="2300"
                />
              </Campo>
              <Campo label="Observaciones">
                <TextField
                  name="tamb_observaciones"
                  value={form.tamb_observaciones}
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
    </LocalizationProvider>
  )
}