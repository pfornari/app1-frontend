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

const formVacio = { cate_nombre: '', cate_observaciones: '' }

function Campo({ label, children }) {
  return (
    <Box display="flex" flexDirection="column" gap={0.5}>
      <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
      {children}
    </Box>
  )
}

export default function Categorias() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: categorias, isLoading } = useQuery({
    queryKey: ['categorias'],
    queryFn: () => api.get('/api/gestion/categorias/').then(r => r.data),
  })

  const crearMutation = useMutation({
    mutationFn: (data) => api.post('/api/gestion/categorias/', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['categorias'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Categoría creada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear.', severity: 'error' })
  })

  const editarMutation = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/api/gestion/categorias/${id}/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['categorias'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Categoría actualizada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al actualizar.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/gestion/categorias/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['categorias'])
      setSnackbar({ open: true, msg: 'Categoría eliminada.', severity: 'success' })
    },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setDialogOpen(true) }
  const abrirEditar = (c) => {
    setEditando(c)
    setForm({ cate_nombre: c.cate_nombre || '', cate_observaciones: c.cate_observaciones || '' })
    setDialogOpen(true)
  }
  const cerrarDialog = () => { setDialogOpen(false); setEditando(null); setForm(formVacio) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const handleSubmit = () => {
    if (editando) editarMutation.mutate({ id: editando.cate_id, data: form })
    else crearMutation.mutate(form)
  }

  const columnas = [
    { field: 'cate_nombre', headerName: 'Nombre', width: 250 },
    { field: 'cate_observaciones', headerName: 'Observaciones', flex: 1 },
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
              if (window.confirm('¿Eliminar esta categoría?')) eliminarMutation.mutate(params.row.cate_id)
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
        <Typography variant="h5">Categorías de Animales</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nueva Categoría</Button>
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
      ) : (
        <DataGrid
          rows={categorias?.results || categorias || []}
          columns={columnas}
          getRowId={(row) => row.cate_id}
          pageSizeOptions={[20, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
          autoHeight
          disableRowSelectionOnClick
        />
      )}

      <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="sm" fullWidth>
        <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>
            {editando ? 'Editar Categoría' : 'Nueva Categoría'}
          </Typography>
        </Box>
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Box display="flex" flexDirection="column" gap={3}>
            <Campo label="Nombre">
              <TextField name="cate_nombre" value={form.cate_nombre} onChange={handleChange} size="small" fullWidth placeholder="Nombre de la categoría" />
            </Campo>
            <Campo label="Observaciones">
              <TextField name="cate_observaciones" value={form.cate_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={3} placeholder="Observaciones adicionales" />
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