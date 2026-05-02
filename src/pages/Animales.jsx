import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogTitle, DialogContent,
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

const sexoOpciones = [
  { value: 'H', label: 'Hembra' },
  { value: 'M', label: 'Macho' },
]

const formVacio = {
  anim_nombre: '',
  anim_sexo: '',
  anim_numero: '',
  anim_fecha_nacimiento: '',
  anim_observaciones: '',
  raza: '',
  categoria: '',
}

function formatearFecha(fecha) {
  if (!fecha) return ''
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}`
}

function SeccionTitulo({ titulo }) {
  return (
    <Box sx={{
      background: '#e3f2fd',
      borderLeft: '3px solid #1565c0',
      px: 1.5, py: 1,
      mb: 2,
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

export default function Animales() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: animales, isLoading } = useQuery({
    queryKey: ['animales'],
    queryFn: () => api.get('/api/gestion/animales/').then(r => r.data),
  })

  const { data: razas } = useQuery({
    queryKey: ['razas'],
    queryFn: () => api.get('/api/gestion/razas/').then(r => r.data),
  })

  const { data: categorias } = useQuery({
    queryKey: ['categorias'],
    queryFn: () => api.get('/api/gestion/categorias/').then(r => r.data),
  })

  const crearMutation = useMutation({
    mutationFn: (data) => api.post('/api/gestion/animales/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['animales'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Animal creado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data
        ? JSON.stringify(err.response.data)
        : 'Error al crear el animal.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/gestion/animales/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['animales'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Animal actualizado correctamente.', severity: 'success' })
    },
    onError: (err) => {
      const msg = err.response?.data
        ? JSON.stringify(err.response.data)
        : 'Error al actualizar el animal.'
      setSnackbar({ open: true, msg, severity: 'error' })
    }
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/gestion/animales/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['animales'])
      setSnackbar({ open: true, msg: 'Animal eliminado.', severity: 'success' })
    },
  })

  const abrirCrear = () => {
    setEditando(null)
    setForm(formVacio)
    setDialogOpen(true)
  }

  const abrirEditar = (animal) => {
    setEditando(animal)
    setForm({
      anim_nombre: animal.anim_nombre || '',
      anim_sexo: animal.anim_sexo || '',
      anim_numero: animal.anim_numero || '',
      anim_fecha_nacimiento: animal.anim_fecha_nacimiento || '',
      anim_observaciones: animal.anim_observaciones || '',
      raza: animal.raza || '',
      categoria: animal.categoria || '',
    })
    setDialogOpen(true)
  }

  const cerrarDialog = () => {
    setDialogOpen(false)
    setEditando(null)
    setForm(formVacio)
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = () => {
    const payload = {
      ...form,
      anim_numero: form.anim_numero ? parseInt(form.anim_numero) : null,
      raza: form.raza || null,
      categoria: form.categoria || null,
      anim_fecha_nacimiento: form.anim_fecha_nacimiento || null,
    }
    if (editando) {
      editarMutation.mutate({ id: editando.anim_id, data: payload })
    } else {
      crearMutation.mutate(payload)
    }
  }

  const columnas = [
    { field: 'anim_numero', headerName: 'Número', width: 90 },
    { field: 'anim_nombre', headerName: 'Nombre', width: 150 },
    {
      field: 'anim_sexo', headerName: 'Sexo', width: 90,
      valueFormatter: (v) => v === 'H' ? 'Hembra' : v === 'M' ? 'Macho' : ''
    },
    { field: 'raza_nombre', headerName: 'Raza', width: 150 },
    { field: 'categoria_nombre', headerName: 'Categoría', width: 150 },
    {
      field: 'anim_fecha_nacimiento', headerName: 'Nacimiento', width: 120,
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
              if (window.confirm('¿Eliminar este animal?')) {
                eliminarMutation.mutate(params.row.anim_id)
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
          <Typography variant="h5">Animales</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>
            Nuevo Animal
          </Button>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}>
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={animales?.results || animales || []}
            columns={columnas}
            getRowId={(row) => row.anim_id}
            pageSizeOptions={[20, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            autoHeight
            disableRowSelectionOnClick
          />
        )}

        <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>

          <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
            <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
              {editando ? 'Editar Animal' : 'Nuevo Animal'}
            </Typography>
          </Box>

          <DialogContent sx={{ px: 3, py: 3 }}>

            <SeccionTitulo titulo="IDENTIFICACIÓN" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 3 }}>
              <Campo label="Nombre">
                <TextField
                  name="anim_nombre"
                  value={form.anim_nombre}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                  placeholder="Nombre del animal"
                />
              </Campo>
              <Campo label="Número de caravana">
                <TextField
                  name="anim_numero"
                  type="number"
                  value={form.anim_numero}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                  placeholder="Ej: 406"
                />
              </Campo>
            </Box>

            <SeccionTitulo titulo="CARACTERÍSTICAS" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
              <Campo label="Sexo">
                <TextField
                  select
                  name="anim_sexo"
                  value={form.anim_sexo}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="">Sin especificar</MenuItem>
                  {sexoOpciones.map(op => (
                    <MenuItem key={op.value} value={op.value}>{op.label}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Raza">
                <TextField
                  select
                  name="raza"
                  value={form.raza}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="">Sin raza</MenuItem>
                  {razas?.map(r => (
                    <MenuItem key={r.raza_id} value={r.raza_id}>{r.raza_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Categoría">
                <TextField
                  select
                  name="categoria"
                  value={form.categoria}
                  onChange={handleChange}
                  size="small"
                  fullWidth
                >
                  <MenuItem value="">Sin categoría</MenuItem>
                  {categorias?.map(c => (
                    <MenuItem key={c.cate_id} value={c.cate_id}>{c.cate_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 2, mb: 1 }}>
              <Campo label="Fecha de nacimiento">
                <DatePicker
                  value={form.anim_fecha_nacimiento ? dayjs(form.anim_fecha_nacimiento) : null}
                  onChange={(newValue) => {
                    setForm({
                      ...form,
                      anim_fecha_nacimiento: newValue ? newValue.format('YYYY-MM-DD') : ''
                    })
                  }}
                  format="DD/MM/YYYY"
                  slotProps={{
                    textField: { size: 'small', fullWidth: true }
                  }}
                />
              </Campo>
              <Campo label="Observaciones">
                <TextField
                  name="anim_observaciones"
                  value={form.anim_observaciones}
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