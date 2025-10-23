import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './login-widget.js';
import { token } from './login-widget.js';

const LOCATIONS = [
  { id: 247, label: "Kitchen" },
  { id: 248, label: "Bedroom" },
  { id: 249, label: "Living Room" },
  { id: 250, label: "Bathroom" },
  { id: 251, label: "Garage" },
  { id: 252, label: "Outdoor" }
];

class SensorDashboardWidget extends LitElement {
  static properties = {
    sensors: { type: Array },
    selectedSensorId: { type: String },
    selectedSensor: { type: Object },
    sensorData: { type: Array },
    label: { type: String },
    type: { type: String },
    location: { type: String },
    status: { type: String },
    message: { type: String }
  };

  static styles = css`
    :host {
      display: block;
      background: rgba(0, 0, 0, 0.6);
      color: white;
      padding: 20px;
      border-radius: 12px;
      font-family: Arial, sans-serif;
      width: 400px;
      height: 650px;
      margin-top:20px;
    }

    h3 {
      margin-top: 0;
      margin-bottom: 8px;
    }

    input, select, button {
      width: 100%;
      padding: 8px;
      margin-bottom: 10px;
      border: none;
      border-radius: 4px;
      font-size: 0.9rem;
      box-sizing: border-box;
    }

    button {
      background-color: #00bcd4;
      color: white;
      cursor: pointer;
    }

    button:hover {
      background-color: #0097a7;
    }

    .section {
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid #444;
    }

    .message {
      font-size: 0.85rem;
      color: lightgreen;
    }

    .error {
      color: #ff6b6b;
    }

    .card {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      padding: 10px;
      margin-top: 10px;
    }

    .card span {
      display: block;
      margin: 6px 0;
    }
  `;

  constructor() {
    super();
    this.sensors = [];
    this.selectedSensorId = '';
    this.selectedSensor = null;
    this.sensorData = [];
    this.label = '';
    this.type = '';
    this.location = '';
    this.status = '';
    this.message = '';
  }

  connectedCallback() {
    super.connectedCallback();
    this.fetchSensors();
  }

  async fetchSensors() {
    try {
      const res = await fetch('https://comp2110-portal.stevecassidy.net/home/sensors', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      this.sensors = data.sensors || [];
    } catch (err) {
      console.error('Error fetching sensors:', err);
    }
  }

  async fetchSensorData(id) {
    try {
      const res = await fetch(`https://comp2110-portal.stevecassidy.net/home/sensors/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      this.sensorData = data.data || [];
    } catch (err) {
      console.error('Error fetching sensor data:', err);
      this.sensorData = [];
    }
  }

  async createSensor() {
    if (!this.label || !this.type || !this.location || !this.status) {
      this.message = '❗ Fill all fields.';
      return;
    }

    const payload = {
      label: this.label.trim(),
      type: this.type.trim(),
      location: this.location,
      status: this.status
    };

    try {
      const res = await fetch('https://comp2110-portal.stevecassidy.net/home/sensors/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`Status ${res.status}`);
      const newSensor = await res.json();

      this.message = `✅ Created: ${newSensor.label}`;
      this.label = '';
      this.type = '';
      this.location = '';
      this.status = '';
      await this.fetchSensors();
      this.selectedSensorId = newSensor.id;
      this.selectedSensor = newSensor;
      this.fetchSensorData(newSensor.id);
    } catch (err) {
      console.error('Sensor creation failed:', err);
      this.message = '❌ Could not create sensor.';
    }
  }

  handleSelect(e) {
    this.selectedSensorId = e.target.value;
    this.selectedSensor = this.sensors.find(s => s.id == this.selectedSensorId);
    this.fetchSensorData(this.selectedSensorId);
  }

  render() {
    const latest = this.sensorData[this.sensorData.length - 1];

    return html`
      <div class="section">
        <h3>Create New Sensor</h3>
        <input type="text" placeholder="Label" .value=${this.label} @input=${e => this.label = e.target.value} />
        <input type="text" placeholder="Type" .value=${this.type} @input=${e => this.type = e.target.value} />
        <select @change=${e => this.location = e.target.value}>
          <option value="">Select Location</option>
          ${LOCATIONS.map(loc => html`<option value="${loc.id}" ?selected=${this.location == loc.id}>${loc.label}</option>`)}
        </select>
        <select @change=${e => this.status = e.target.value}>
          <option value="">Select Status</option>
          <option value="on">On</option>
          <option value="off">Off</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button @click=${this.createSensor}>Create Sensor</button>
        ${this.message ? html`<div class="message ${this.message.includes('❌') ? 'error' : ''}">${this.message}</div>` : ''}
      </div>

      <div class="section">
        <h3>View Sensor Details</h3>
        <select @change=${this.handleSelect}>
          <option value="">Select a sensor</option>
          ${this.sensors.map(s => html`
            <option value="${s.id}" ?selected=${this.selectedSensorId == s.id}>${s.label}</option>
          `)}
        </select>

        ${this.selectedSensor ? html`
          <div class="card">
            <span><strong>ID:</strong> ${this.selectedSensor.id}</span>
            <span><strong>Label:</strong> ${this.selectedSensor.label}</span>
            <span><strong>Type:</strong> ${this.selectedSensor.type}</span>
            <span><strong>Location:</strong> ${this.selectedSensor.location}</span>
            <span><strong>Status:</strong> ${this.selectedSensor.status}</span>
          </div>
        ` : ''}

        ${latest ? html`
          <div class="card">
            <span><strong>Latest Temperature:</strong> ${latest.temperature?.toFixed(2)}°C</span>
            <span><strong>Humidity:</strong> ${latest.humidity?.toFixed(2)}%</span>
            <span><strong>Time:</strong> ${new Date(latest.timestamp).toLocaleString()}</span>
          </div>
        ` : this.selectedSensorId ? html`<div class="message">No recent data found.</div>` : ''}
      </div>
    `;
  }
}

customElements.define('sensor-dashboard-widget', SensorDashboardWidget);
