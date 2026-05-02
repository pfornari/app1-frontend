import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box, Typography, Button, Dialog, DialogContent, DialogActions,
  TextField, MenuItem, Alert, Snackbar, CircularProgress,
  IconButton, Tooltip, Tabs, Tab, Table, TableHead,
  TableRow, TableCell, TableBody, Paper
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'
import api from '../api/axios'

const filaAnimalVacia = { animal: '', vade_peso_venta: '', unidad: '', vade_precio_venta: '' }
const filaCosechaVacia = { cultivo: '', vcde_cantidad: '', unidad: '', vcde_precio_venta: '' }

const formVacio = {
  establecimiento: '', cliente: '', vent_fecha: '', vent_observaciones: '',
  detalles_animal: [{ ...filaAnimalVacia }],
  detalles_cosecha: [{ ...filaCosechaVacia }],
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

export default function Ventas() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(formVacio)
  const [tab, setTab] = useState(0)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: ventas, isLoading } = useQuery({
    queryKey: ['ventas'],
    queryFn: () => api.get('/api/contabilidad/ventas/').then(r => r.data),
  })

  const { data: establecimientos } = useQuery({
    queryKey: ['establecimientos'],
    queryFn: () => api.get('/api/gestion/establecimientos/').then(r => r.data),
  })

  const { data: clientes } = useQuery({
    queryKey: ['clientes'],
    queryFn: () => api.get('/api/contabilidad/clientes/').then(r => r.data),
  })

  const { data: animales } = useQuery({
    queryKey: ['animales'],
    queryFn: () => api.get('/api/gestion/animales/').then(r => r.data),
  })

  const { data: cultivos } = useQuery({
    queryKey: ['cultivos'],
    queryFn: () => api.get('/api/gestion/cultivos/').then(r => r.data),
  })

  const { data: unidades } = useQuery({
    queryKey: ['unidades'],
    queryFn: () => api.get('/api/catalogos/unidades/').then(r => r.data),
  })

  const crearMutation = useMutation({
    mutationFn: async (data) => {
      const venta = await api.post('/api/contabilidad/ventas/', {
        establecimiento: data.establecimiento,
        cliente: data.cliente || null,
        vent_fecha: data.vent_fecha,
        vent_observaciones: data.vent_observaciones || null,
      })
      const ventId = venta.data.vent_id
      for (const d of data.detalles_animal.filter(d => d.animal)) {
        await api.post('/api/contabilidad/ventas-animal-detalle/', {
          venta: ventId, animal: d.animal,
          vade_peso_venta: d.vade_peso_venta || null,
          unidad: d.unidad || null,
          vade_precio_venta: d.vade_precio_venta || null,
        })
      }
      for (const d of data.detalles_cosecha.filter(d => d.cultivo)) {
        await api.post('/api/contabilidad/ventas-cosecha-detalle/', {
          venta: ventId, cultivo: d.cultivo,
          vcde_cantidad: d.vcde_cantidad || null,
          unidad: d.unidad || null,
          vcde_precio_venta: d.vcde_precio_venta || null,
        })
      }
      return venta
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['ventas'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Venta creada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear la venta.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/contabilidad/ventas/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['ventas'])
      setSnackbar({ open: true, msg: 'Venta eliminada.', severity: 'success' })
    },
  })

  const abrirCrear = () => { setEditando(null); setForm(formVacio); setTab(0); setDialogOpen(true) }
  const cerrarDialog = () => { setDialogOpen(false); setEditando(null); setForm(formVacio); setTab(0) }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleDetalleAnimal = (idx, field, value) => {
    const detalles = [...form.detalles_animal]
    detalles[idx] = { ...detalles[idx], [field]: value }
    setForm({ ...form, detalles_animal: detalles })
  }

  const agregarFilaAnimal = () => setForm({ ...form, detalles_animal: [...form.detalles_animal, { ...filaAnimalVacia }] })
  const eliminarFilaAnimal = (idx) => {
    const detalles = form.detalles_animal.filter((_, i) => i !== idx)
    setForm({ ...form, detalles_animal: detalles.length ? detalles : [{ ...filaAnimalVacia }] })
  }

  const handleDetalleCosecha = (idx, field, value) => {
    const detalles = [...form.detalles_cosecha]
    detalles[idx] = { ...detalles[idx], [field]: value }
    setForm({ ...form, detalles_cosecha: detalles })
  }

  const agregarFilaCosecha = () => setForm({ ...form, detalles_cosecha: [...form.detalles_cosecha, { ...filaCosechaVacia }] })
  const eliminarFilaCosecha = (idx) => {
    const detalles = form.detalles_cosecha.filter((_, i) => i !== idx)
    setForm({ ...form, detalles_cosecha: detalles.length ? detalles : [{ ...filaCosechaVacia }] })
  }

  const handleSubmit = () => crearMutation.mutate(form)

  const columnas = [
    { field: 'establecimiento_nombre', headerName: 'Establecimiento', width: 200 },
    { field: 'cliente_nombre', headerName: 'Cliente', width: 180 },
    {
      field: 'vent_fecha', headerName: 'Fecha', width: 120,
      valueFormatter: (v) => v ? dayjs(v).format('DD/MM/YYYY') : ''
    },
    {
      field: 'acciones', headerName: 'Acciones', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Ver detalle">
            <IconButton size="small" onClick={() => setSnackbar({ open: true, msg: 'Edición de ventas próximamente.', severity: 'info' })}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" onClick={() => {
              if (window.confirm('¿Eliminar esta venta?')) eliminarMutation.mutate(params.row.vent_id)
            }}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ]

  const listaAnimales = animales?.results || animales || []
  const listaCultivos = cultivos?.results || cultivos || []
  const listaUnidades = unidades?.results || unidades || []

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5">Ventas</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nueva Venta</Button>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
        ) : (
          <DataGrid
            rows={ventas?.results || ventas || []}
            columns={columnas}
            getRowId={(row) => row.vent_id}
            pageSizeOptions={[20, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            autoHeight
            disableRowSelectionOnClick
          />
        )}

        <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
          <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
            <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>Nueva Venta</Typography>
          </Box>
          <DialogContent sx={{ px: 3, py: 3 }}>

            <SeccionTitulo titulo="ENCABEZADO" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 2, mb: 2 }}>
              <Campo label="Establecimiento">
                <TextField select name="establecimiento" value={form.establecimiento} onChange={handleChange} size="small" fullWidth>
                  <MenuItem value="">Seleccionar...</MenuItem>
                  {(establecimientos?.results || establecimientos || []).map(e => (
                    <MenuItem key={e.estb_id} value={e.estb_id}>{e.estb_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Cliente">
                <TextField select name="cliente" value={form.cliente} onChange={handleChange} size="small" fullWidth>
                  <MenuItem value="">Sin cliente</MenuItem>
                  {(clientes?.results || clientes || []).map(c => (
                    <MenuItem key={c.clie_id} value={c.clie_id}>{c.clie_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Fecha">
                <DatePicker
                  value={form.vent_fecha ? dayjs(form.vent_fecha) : null}
                  onChange={(v) => setForm({ ...form, vent_fecha: v ? v.format('YYYY-MM-DD') : '' })}
                  format="DD/MM/YYYY"
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Campo>
            </Box>
            <Box mb={3}>
              <Campo label="Observaciones">
                <TextField name="vent_observaciones" value={form.vent_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={2} placeholder="Observaciones adicionales" />
              </Campo>
            </Box>

            <SeccionTitulo titulo="DETALLES" />
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Tab label="Animales" />
              <Tab label="Cultivos" />
            </Tabs>

            {tab === 0 && (
              <Box>
                <Paper variant="outlined" sx={{ overflow: 'hidden', mb: 1 }}>
                  <Table size="small">
                    <TableHead sx={{ background: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11 }}>Animal</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Peso venta</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Unidad</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Precio/u</TableCell>
                        <TableCell sx={{ width: 40 }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {form.detalles_animal.map((fila, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <TextField select value={fila.animal} onChange={(e) => handleDetalleAnimal(idx, 'animal', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">Seleccionar...</MenuItem>
                              {listaAnimales.map(a => <MenuItem key={a.anim_id} value={a.anim_id}>{a.anim_nombre || `Animal #${a.anim_numero}`}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.vade_peso_venta} onChange={(e) => handleDetalleAnimal(idx, 'vade_peso_venta', e.target.value)} size="small" fullWidth type="number" placeholder="0" />
                          </TableCell>
                          <TableCell>
                            <TextField select value={fila.unidad} onChange={(e) => handleDetalleAnimal(idx, 'unidad', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">-</MenuItem>
                              {listaUnidades.map(u => <MenuItem key={u.unid_id} value={u.unid_id}>{u.unid_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.vade_precio_venta} onChange={(e) => handleDetalleAnimal(idx, 'vade_precio_venta', e.target.value)} size="small" fullWidth type="number" placeholder="0.00" />
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => eliminarFilaAnimal(idx)}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
                <Button onClick={agregarFilaAnimal} variant="outlined" size="small" fullWidth sx={{ borderStyle: 'dashed', color: '#1565c0', borderColor: '#1565c0' }}>
                  + Agregar animal
                </Button>
              </Box>
            )}

            {tab === 1 && (
              <Box>
                <Paper variant="outlined" sx={{ overflow: 'hidden', mb: 1 }}>
                  <Table size="small">
                    <TableHead sx={{ background: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11 }}>Cultivo</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Cantidad</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Unidad</TableCell>
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Precio/u</TableCell>
                        <TableCell sx={{ width: 40 }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {form.detalles_cosecha.map((fila, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <TextField select value={fila.cultivo} onChange={(e) => handleDetalleCosecha(idx, 'cultivo', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">Seleccionar...</MenuItem>
                              {listaCultivos.map(c => <MenuItem key={c.cult_id} value={c.cult_id}>{c.cult_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.vcde_cantidad} onChange={(e) => handleDetalleCosecha(idx, 'vcde_cantidad', e.target.value)} size="small" fullWidth type="number" placeholder="0" />
                          </TableCell>
                          <TableCell>
                            <TextField select value={fila.unidad} onChange={(e) => handleDetalleCosecha(idx, 'unidad', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">-</MenuItem>
                              {listaUnidades.map(u => <MenuItem key={u.unid_id} value={u.unid_id}>{u.unid_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.vcde_precio_venta} onChange={(e) => handleDetalleCosecha(idx, 'vcde_precio_venta', e.target.value)} size="small" fullWidth type="number" placeholder="0.00" />
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => eliminarFilaCosecha(idx)}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
                <Button onClick={agregarFilaCosecha} variant="outlined" size="small" fullWidth sx={{ borderStyle: 'dashed', color: '#1565c0', borderColor: '#1565c0' }}>
                  + Agregar cultivo
                </Button>
              </Box>
            )}

          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2, gap: 1.5, justifyContent: 'flex-end', borderTop: '0.5px solid', borderColor: 'divider' }}>
            <Button variant="contained" onClick={handleSubmit} disabled={crearMutation.isPending} sx={{ minWidth: 120 }}>
              {crearMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Crear'}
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