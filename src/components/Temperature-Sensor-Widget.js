import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './login-widget.js';
import { token } from './login-widget.js';

class TempHumidityWidget extends LitElement {
  static properties = {
    temperatureData: { type: Array },
    id: { type: String },
  };

  static BASE_URL = "https://comp2110-portal.stevecassidy.net/home/sensors/";

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: stretch;
      background: rgba(0, 0, 0, 0.7);
      color: #fff;
      border-radius: 16px;
      margin-top: -50px;
      padding: 24px 20px 20px 20px;
      max-width: 400px;
      min-width: 250px;
      width: 1000px;
    }
      
    h3 {
      margin-top: 10px;
      margin-bottom: 18px;
      text-align: center;
      font-size: 25px;
    }

    .stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: 18px;
      font-size: 18px; 
    }

    .MinMax {
      color: #b0b0b0;
      font-size: 15px;
      margin-left: 6px;
    }

    ul {
      list-style-type: none;
      padding: 0;
      margin: 0;
    }

    li {
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: rgba(255,255,255,0.07);
      border-radius: 8px;
      margin-bottom: 12px;
      padding: 10px 12px;
    }

    .item span {
      font-weight: 500;
      font-size: 16px; 
    }

    .temp {
      font-size: 18px; 
      font-weight: 600;
      color: #fff;
      margin-left: 6px;
    }
  `;

  constructor() {
    super();
    this.id = "206";
    this.temperatureData = [];
  }

  connectedCallback() {
    super.connectedCallback();

    this.fetchSensorData(this.id);

    window.addEventListener('sensor-created', (e) => {
      console.log('New sensor received:', e.detail);
      this.id = e.detail.id;
      this.fetchSensorData(this.id);
    });
  }

  fetchSensorData(id) {
    const url = TempHumidityWidget.BASE_URL + id;

    fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })
      .then(response => response.json())
      .then(data => {
        this.temperatureData = data.data;
        this.requestUpdate();
      })
      .catch(err => {
        console.error(`Error fetching data for sensor ID ${id}:`, err);
      });
  }

  localnearesthour() {
    const currentHour = new Date().getHours();
    return this.temperatureData.filter(entry => {
      const entryHour = new Date(entry.timestamp).getHours();
      return entryHour === currentHour;
    });
  }

  getTodayTemps() {
    const today = new Date();
    return this.temperatureData.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      return (
        entryDate.getFullYear() === today.getFullYear() &&
        entryDate.getMonth() === today.getMonth() &&
        entryDate.getDate() === today.getDate()
      );
    });
  }

  getMinMaxToday() {
    const todayTemps = this.getTodayTemps();
    if (todayTemps.length === 0) return { min: '--', max: '--' };
    const temps = todayTemps.map(e => e.temperature);
    return {
      min: Math.min(...temps).toFixed(2),
      max: Math.max(...temps).toFixed(2),
    };
  }

  render() {
    const nearestHourData = this.localnearesthour();
    const { min, max } = this.getMinMaxToday();

    return html`
      <h3>Temperature & Humidity</h3>
      <div class="stats">
        <div>
          <span class="MinMax">Min Today:</span>
          <span class="temp">${min}°C</span>
        </div>
        <div>
          <span class="MinMax">Max Today:</span>
          <span class="temp">${max}°C</span>
        </div>
      </div>
      <ul>
        ${nearestHourData.map(
          entry => html`
            <li>
              <div class="item">
                <span>Temperature:</span>
                <span class="value">${entry.temperature.toFixed(2)}°C</span>
              </div>
              <div class="item">
                <span>Humidity:</span>
                <span class="value">${entry.humidity.toFixed(2)}%</span>
              </div>
              <div class="item">
                <span>Time:</span>
                <span class="value">${new Date(entry.timestamp).toLocaleString()}</span>
              </div>
            </li>
          `
        )}
      </ul>
    `;
  }
}

customElements.define('temperature-widget', TempHumidityWidget);
