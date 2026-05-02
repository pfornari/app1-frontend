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

const filaAnimalVacia = { animal: '', cade_peso_compra: '', unidad: '', cade_precio_compra: '' }
const filaCultivoVacia = { cultivo: '', ccde_cantidad: '', unidad: '', ccde_precio_compra: '' }

const formVacio = {
  establecimiento: '', proveedor: '', comp_fecha: '', comp_observaciones: '',
  detalles_animal: [{ ...filaAnimalVacia }],
  detalles_cultivo: [{ ...filaCultivoVacia }],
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

export default function Compras() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState(formVacio)
  const [tab, setTab] = useState(0)
  const [snackbar, setSnackbar] = useState({ open: false, msg: '', severity: 'success' })

  const { data: compras, isLoading } = useQuery({
    queryKey: ['compras'],
    queryFn: () => api.get('/api/contabilidad/compras/').then(r => r.data),
  })

  const { data: establecimientos } = useQuery({
    queryKey: ['establecimientos'],
    queryFn: () => api.get('/api/gestion/establecimientos/').then(r => r.data),
  })

  const { data: proveedores } = useQuery({
    queryKey: ['proveedores'],
    queryFn: () => api.get('/api/contabilidad/proveedores/').then(r => r.data),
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
      const compra = await api.post('/api/contabilidad/compras/', {
        establecimiento: data.establecimiento,
        proveedor: data.proveedor || null,
        comp_fecha: data.comp_fecha,
        comp_observaciones: data.comp_observaciones || null,
      })
      const compId = compra.data.comp_id
      for (const d of data.detalles_animal.filter(d => d.animal)) {
        await api.post('/api/contabilidad/compras-animal-detalle/', {
          compra: compId, animal: d.animal,
          cade_peso_compra: d.cade_peso_compra || null,
          unidad: d.unidad || null,
          cade_precio_compra: d.cade_precio_compra || null,
        })
      }
      for (const d of data.detalles_cultivo.filter(d => d.cultivo)) {
        await api.post('/api/contabilidad/compras-cultivo-detalle/', {
          compra: compId, cultivo: d.cultivo,
          ccde_cantidad: d.ccde_cantidad || null,
          unidad: d.unidad || null,
          ccde_precio_compra: d.ccde_precio_compra || null,
        })
      }
      return compra
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['compras'])
      cerrarDialog()
      setSnackbar({ open: true, msg: 'Compra creada correctamente.', severity: 'success' })
    },
    onError: () => setSnackbar({ open: true, msg: 'Error al crear la compra.', severity: 'error' })
  })

  const eliminarMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/contabilidad/compras/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['compras'])
      setSnackbar({ open: true, msg: 'Compra eliminada.', severity: 'success' })
    },
  })

  const abrirCrear = () => { setForm(formVacio); setTab(0); setDialogOpen(true) }
  const cerrarDialog = () => { setDialogOpen(false); setForm(formVacio); setTab(0) }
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

  const handleDetalleCultivo = (idx, field, value) => {
    const detalles = [...form.detalles_cultivo]
    detalles[idx] = { ...detalles[idx], [field]: value }
    setForm({ ...form, detalles_cultivo: detalles })
  }
  const agregarFilaCultivo = () => setForm({ ...form, detalles_cultivo: [...form.detalles_cultivo, { ...filaCultivoVacia }] })
  const eliminarFilaCultivo = (idx) => {
    const detalles = form.detalles_cultivo.filter((_, i) => i !== idx)
    setForm({ ...form, detalles_cultivo: detalles.length ? detalles : [{ ...filaCultivoVacia }] })
  }

  const handleSubmit = () => crearMutation.mutate(form)

  const columnas = [
    { field: 'establecimiento_nombre', headerName: 'Establecimiento', width: 200 },
    { field: 'proveedor_nombre', headerName: 'Proveedor', width: 180 },
    {
      field: 'comp_fecha', headerName: 'Fecha', width: 120,
      valueFormatter: (v) => v ? dayjs(v).format('DD/MM/YYYY') : ''
    },
    {
      field: 'acciones', headerName: 'Acciones', width: 120, sortable: false,
      renderCell: (params) => (
        <Box>
          <Tooltip title="Ver detalle">
            <IconButton size="small" onClick={() => setSnackbar({ open: true, msg: 'Edición de compras próximamente.', severity: 'info' })}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Eliminar">
            <IconButton size="small" color="error" onClick={() => {
              if (window.confirm('¿Eliminar esta compra?')) eliminarMutation.mutate(params.row.comp_id)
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
          <Typography variant="h5">Compras</Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCrear}>Nueva Compra</Button>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" mt={4}><CircularProgress /></Box>
        ) : (
          <DataGrid
            rows={compras?.results || compras || []}
            columns={columnas}
            getRowId={(row) => row.comp_id}
            pageSizeOptions={[20, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 20 } } }}
            autoHeight
            disableRowSelectionOnClick
          />
        )}

        <Dialog open={dialogOpen} onClose={cerrarDialog} maxWidth="md" fullWidth>
          <Box sx={{ background: '#0d47a1', px: 3, py: 1.5 }}>
            <Typography sx={{ color: 'white', fontWeight: 600, fontSize: '1.1rem' }}>Nueva Compra</Typography>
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
              <Campo label="Proveedor">
                <TextField select name="proveedor" value={form.proveedor} onChange={handleChange} size="small" fullWidth>
                  <MenuItem value="">Sin proveedor</MenuItem>
                  {(proveedores?.results || proveedores || []).map(p => (
                    <MenuItem key={p.prov_id} value={p.prov_id}>{p.prov_nombre}</MenuItem>
                  ))}
                </TextField>
              </Campo>
              <Campo label="Fecha">
                <DatePicker
                  value={form.comp_fecha ? dayjs(form.comp_fecha) : null}
                  onChange={(v) => setForm({ ...form, comp_fecha: v ? v.format('YYYY-MM-DD') : '' })}
                  format="DD/MM/YYYY"
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                />
              </Campo>
            </Box>
            <Box mb={3}>
              <Campo label="Observaciones">
                <TextField name="comp_observaciones" value={form.comp_observaciones} onChange={handleChange} size="small" fullWidth multiline rows={2} placeholder="Observaciones adicionales" />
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
                        <TableCell sx={{ fontWeight: 600, fontSize: 11, width: 110 }}>Peso compra</TableCell>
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
                            <TextField value={fila.cade_peso_compra} onChange={(e) => handleDetalleAnimal(idx, 'cade_peso_compra', e.target.value)} size="small" fullWidth type="number" placeholder="0" />
                          </TableCell>
                          <TableCell>
                            <TextField select value={fila.unidad} onChange={(e) => handleDetalleAnimal(idx, 'unidad', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">-</MenuItem>
                              {listaUnidades.map(u => <MenuItem key={u.unid_id} value={u.unid_id}>{u.unid_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.cade_precio_compra} onChange={(e) => handleDetalleAnimal(idx, 'cade_precio_compra', e.target.value)} size="small" fullWidth type="number" placeholder="0.00" />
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
                      {form.detalles_cultivo.map((fila, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            <TextField select value={fila.cultivo} onChange={(e) => handleDetalleCultivo(idx, 'cultivo', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">Seleccionar...</MenuItem>
                              {listaCultivos.map(c => <MenuItem key={c.cult_id} value={c.cult_id}>{c.cult_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.ccde_cantidad} onChange={(e) => handleDetalleCultivo(idx, 'ccde_cantidad', e.target.value)} size="small" fullWidth type="number" placeholder="0" />
                          </TableCell>
                          <TableCell>
                            <TextField select value={fila.unidad} onChange={(e) => handleDetalleCultivo(idx, 'unidad', e.target.value)} size="small" fullWidth>
                              <MenuItem value="">-</MenuItem>
                              {listaUnidades.map(u => <MenuItem key={u.unid_id} value={u.unid_id}>{u.unid_nombre}</MenuItem>)}
                            </TextField>
                          </TableCell>
                          <TableCell>
                            <TextField value={fila.ccde_precio_compra} onChange={(e) => handleDetalleCultivo(idx, 'ccde_precio_compra', e.target.value)} size="small" fullWidth type="number" placeholder="0.00" />
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" color="error" onClick={() => eliminarFilaCultivo(idx)}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
                <Button onClick={agregarFilaCultivo} variant="outlined" size="small" fullWidth sx={{ borderStyle: 'dashed', color: '#1565c0', borderColor: '#1565c0' }}>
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