import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogContent,
  DialogActions, TextField, Alert, Snackbar,
  CircularProgress, IconButton, Tooltip
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import api from '../api/axios'

const formVacio = { raza_nombre: '', raza_observaciones: '' }

function Campo({ label, children }) {
  return (
    <Box display="flex" flexDirection="column" gap={0.5}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
      {children}
    </Box>
  )
}

export default function Razas() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: razas, isLoading } = useQuery({
    queryKey: ['razas'],
    queryFn: () => api.get('/api/gestion/razas/').then(r => r.data),
  })

  const crearMutation = useMutation({
    mutationFn: (data) => api.post('/api/gestion/razas/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['razas'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Raza creada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear.', severity: 'error' })
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/gestion/razas/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['razas'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Raza actualizada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al actualizar.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/gestion/razas/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['razas'])
      setSnackbar({ open: true, msg: 'Raza eliminada.', severity: 'success' })
    },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setDialogOpen(true) }
  const abrirEditar = (r) => {
    setEditando(r)
    setForm({ raza_nombre: r.raza_nombre || '', raza_observaciones: r.raza_observaciones || '' })
    setDialogOpen(true)
  }
  const cerrarDialog = () => { setDialogOpen(false); setEditando(null); setForm(formVacio) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const handleSubmit = () => {
    if (editando) editarMutation.mutate({ id: editando.raza_id, data: form })
    else crearMutation.mutate(form)
  }

  const columnas = [
    { field: 'raza_nombre', headerName: 'Nombre', width: 250 },
    { field: 'raza_observaciones', headerName: 'Observaciones', flex: 1 },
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
              if (window.confirm('¿Eliminar esta raza?')) eliminarMutation.mutate(params.row.raza_id)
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
        <Typography variant="h5">Razas</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nueva Raza</Button>
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
      ) : (
        <DataGrid
          rows={razas?.results || razas || []}
          columns={columnas}
          getRowId={(row) => row.raza_id}
          pageSizeOptions={[20, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
          autoHeight
          disableRowSelectionOnClick
        />
      )}

      <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="sm" fullWidth>
        <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
            {editando ? 'Editar Raza' : 'Nueva Raza'}
          </Typography>
        </Box>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Box display="flex" flexDirection="column" gap={3}>
            <Campo label="Nombre">
              <TextField name="raza_nombre" value={form.raza_nombre} onChange={handleChange} size="small" fullWidth placeholder="Nombre de la raza" />
            </Campo>
            <Campo label="Observaciones">
              <TextField name="raza_observaciones" value={form.raza_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={3} placeholder="Observaciones adicionales" />
            </Campo>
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