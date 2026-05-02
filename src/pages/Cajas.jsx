import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogContent,
  DialogActions, TextField, MenuItem, Alert, Snackbar,
  CircularProgress, IconButton, Tooltip, Chip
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
  establecimiento: '',
  caja_fecha_inicio: '',
  caja_fecha_fin: '',
  caja_observaciones: '',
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

function formatearFecha(fecha) {
  if (!fecha) return ''
  return dayjs(fecha).format('DD/MM/YYYY')
}

export default function Cajas() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: cajas, isLoading } = useQuery({
    queryKey: ['cajas'],
    queryFn: () => api.get('/api/contabilidad/cajas/').then(r => r.data),
  })

  const { data: establecimientos } = useQuery({
    queryKey: ['establecimientos'],
    queryFn: () => api.get('/api/gestion/establecimientos/').then(r => r.data),
  })

  const crearMutation = useMutation({
    mutationFn: (data) => api.post('/api/contabilidad/cajas/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cajas'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Caja creada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear.', severity: 'error' })
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/contabilidad/cajas/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['cajas'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Caja actualizada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al actualizar.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/contabilidad/cajas/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['cajas'])
      setSnackbar({ open: true, msg: 'Caja eliminada.', severity: 'success' })
    },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setDialogOpen(true) }
  const abrirEditar = (caja) => {
    setEditando(caja)
    setForm({
      establecimiento: caja.establecimiento || '',
      caja_fecha_inicio: caja.caja_fecha_inicio ? caja.caja_fecha_inicio.split('T')[0] : '',
      caja_fecha_fin: caja.caja_fecha_fin ? caja.caja_fecha_fin.split('T')[0] : '',
      caja_observaciones: caja.caja_observaciones || '',
    })
    setDialogOpen(true)
  }
  const cerrarDialog = () => { setDialogOpen(false); setEditando(null); setForm(formVacio) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = () => {
    const payload = {
      establecimiento: form.establecimiento || null,
      caja_fecha_inicio: form.caja_fecha_inicio || null,
      caja_fecha_fin: form.caja_fecha_fin || null,
      caja_observaciones: form.caja_observaciones || null,
    }
    if (editando) editarMutation.mutate({ id: editando.caja_id, data: payload })
    else crearMutation.mutate(payload)
  }

  const columnas = [
    { field: 'establecimiento_nombre', headerName: 'Establecimiento', width: 200 },
    {
      field: 'caja_fecha_inicio', headerName: 'Fecha inicio', width: 130,
      valueFormatter: (v) => formatearFecha(v)
    },
    {
      field: 'caja_fecha_fin', headerName: 'Fecha fin', width: 130,
      valueFormatter: (v) => formatearFecha(v)
    },
    {
      field: 'esta_abierta', headerName: 'Estado', width: 110,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Abierta' : 'Cerrada'}
          color={params.value ? 'success' : 'default'}
          size="small"
        />
      )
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
              if (window.confirm('¿Eliminar esta caja?')) eliminarMutation.mutate(params.row.caja_id)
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
          <Typography variant="h5">Cajas</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nueva Caja</Button>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
        ) : (
          <DataGrid
            rows={cajas?.results || cajas || []}
            columns={columnas}
            getRowId={(row) => row.caja_id}
            pageSizeOptions={[20, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            autoHeight
            disableRowSelectionOnClick
          />
        )}

        <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
          <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
            <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
              {editando ? 'Editar Caja' : 'Nueva Caja'}
            </Typography>
          </Box>
          <DialogContent sx={{ px: 3, py: 3 }}>
            <SeccionTitulo titulo="DATOS DE LA CAJA" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
              <Campo label="Establecimiento">
                <TextField
                  select name="establecimiento"
                  value={form.establecimiento}
                  onChange={handleChange}
                  size="small" fullWidth
                >
                  <MenuItem value="">Seleccionar...</MenuItem>
                  {(establecimientos?.results || establecimientos || []).map(e => (
                    <MenuItem key={e.estb_id} value={e.estb_id}>{e.estb_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Fecha inicio">
                <DatePicker
                  value={form.caja_fecha_inicio ? dayjs(form.caja_fecha_inicio) : null}
                  onChange={(v) => setForm({ ...form, caja_fecha_inicio: v ? v.format('YYYY-MM-DD') : '' })}
                  format="DD/MM/YYYY"
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Campo>
              <Campo label="Fecha fin (opcional)">
                <DatePicker
                  value={form.caja_fecha_fin ? dayjs(form.caja_fecha_fin) : null}
                  onChange={(v) => setForm({ ...form, caja_fecha_fin: v ? v.format('YYYY-MM-DD') : '' })}
                  format="DD/MM/YYYY"
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Campo>
            </Box>
            <Campo label="Observaciones">
              <TextField
                name="caja_observaciones"
                value={form.caja_observaciones}
                onChange={handleChange}
                size="small" fullWidth multiline rows={2}
                placeholder="Observaciones adicionales"
              />
            </Campo>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2, gap: 1.5, justifyContent: 'flex-end', borderTop: '0.5px solid', borderColor: 'divider' }}>
            <Button variant="contained" onClick={handleSubmit}
              disabled={crearMutation.isPending || editarMutation.isPending} sx={{ minWidth: 120 }}>
              {crearMutation.isPending || editarMutation.isPending
                ? <CircularProgress size={20} color="inherit" />
                : editando ? 'Guardar cambios' : 'Crear'}
            </Button>
            <Button onClick={cerrarDialog} variant="outlined" sx={{ minWidth: 120 }}>Cancelar</Button>
          </DialogActions>
        </Dialog>

        <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.msg}</Alert>
        </Snackbar>
      </Box>
    </LocalizationProvider>
  )
}