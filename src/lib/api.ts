const API_URL = '/api';

export const api = {
  async login(nip: string, password: string) {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nip, password })
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    localStorage.setItem('lancar_token', data.token);
    return data;
  },

  async getMe() {
    const token = localStorage.getItem('lancar_token');
    if (!token) return null;
    const res = await fetch(`${API_URL}/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      localStorage.removeItem('lancar_token');
      return null;
    }
    return res.json();
  },

  async getSkps() {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/skps`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async createSkp(year: number, rhk: any) {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/skps`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ year, rhk })
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  async updateSkp(id: number, status: string, review_note: string) {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/skps/${id}`, {
      method: 'PATCH',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ status, review_note })
    });
    return res.json();
  },

  async getActivities() {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/activities`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async createActivity(data: any) {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/activities`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getStats() {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async getNotifications() {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async markNotificationRead(id: number) {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  async analyzeSkp(base64Data: string, mimeType: string) {
    const token = localStorage.getItem('lancar_token');
    const res = await fetch(`${API_URL}/analyze-skp`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ base64Data, mimeType })
    });
    if (!res.ok) {
      const message = await res.text();
      throw new Error(message || "Gagal menganalisis SKP");
    }
    return res.json();
  },

  logout() {
    localStorage.removeItem('lancar_token');
  }
};
