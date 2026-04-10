import api from './client'

export const sectionsApi = {
  getAll:  ()         => api.get('/sections').then(r => r.data),
  create:  (data)     => api.post('/sections', data).then(r => r.data),
  update:  (id, data) => api.patch(`/sections/${id}`, data).then(r => r.data),
  delete:  (id)       => api.delete(`/sections/${id}`).then(r => r.data),
}

export const tasksApi = {
  getByDate: (date)     => api.get('/tasks', { params: { date } }).then(r => r.data),
  create:    (data)     => api.post('/tasks', data).then(r => r.data),
  update:    (id, data) => api.patch(`/tasks/${id}`, data).then(r => r.data),
  delete:    (id)       => api.delete(`/tasks/${id}`).then(r => r.data),
  carry:     (data)     => api.post('/tasks/carry', data).then(r => r.data),
}

export const logsApi = {
  save:   (date)              => api.post('/logs/save', { date }).then(r => r.data),
  getRange: (from, to)        => api.get('/logs', { params: { from, to } }).then(r => r.data),
}

export const statsApi = {
  get: (range) => api.get('/stats', { params: { range } }).then(r => r.data),
}
