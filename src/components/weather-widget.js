import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './login-widget.js';
import { token } from './login-widget.js';

class WeatherWidget extends LitElement {
    static properties = {
        apiWeather: { type: Object },
        forecast: { type: Object },
        sensorTemp: { type: Number }
    };

    static styles = css`
    :host {
        display: block;
        width: 250px;
        height: 500px;
        color: white;
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 8px;
        text-align: center;
        margin-top: 20px;
      }

    p {
        font-size: 1rem;
    }

    h3 {
        margin: 1px;
    }

    h4 {
        text-align: left;
        margin: 10px;
    }

    li {
        padding: 10px 0;
        font-size: 0.8rem;
        display: flex;
        border-bottom: 1px solid #ccc;
        align-items: flex-start;
        width: 90%;
        margin: 0;
    }

    ul {
        list-style-type: none;
        padding: 0 10px;
        margin: 0.5rem 0 0 0;
        text-align: left;
    }
    `;

    constructor() {
        super();
        this.apiWeather = null;
        this.forecast = null;
        this.sensorTemp = null;
    }

    connectedCallback() {
        super.connectedCallback();
        this.currentWeather();
        this.weatherForecast();
        this.weatherCode();
        this.outdoorTemp();
    }

    currentWeather() {
        const lat = -33.87;
        const lon = 151.21;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                this.apiWeather = data.current_weather;
            })
            .catch(error => {
                console.error('Failed to load current weather data', error);
            });
    }

    weatherForecast() {
        const lat = -33.87;
        const lon = 151.21;
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;

        fetch(forecastUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                this.forecast = data.daily;
            })
            .catch(error => {
                console.error('Failed to load forecast data', error);
            });
    }

    weatherCode(code) {
        const map = {
            0: '☀️',
            1: '🌤️',
            2: '⛅',
            3: '☁️',
            45: '🌫️',
            48: '🌫️',
            51: '🌦️',
            53: '🌦️',
            55: '🌧️',
            61: '🌦️',
            63: '🌧️',
            65: '🌧️',
            71: '🌨️',
            73: '🌨️',
            75: '❄️',
            80: '🌧️',
            81: '🌧️',
            82: '🌧️',
            95: '⛈️',
            96: '⛈️',
            99: '⛈️'
        };
        return map[code];
    }

    outdoorTemp() {
        const sensorId = 2057;
        fetch(`https://comp2110-portal.stevecassidy.net/home/sensors/${sensorId}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.data && data.data.length > 0) {
                    this.sensorTemp = data.data[0].temperature;
                    this.requestUpdate();
                }
            })
            .catch(error => {
                console.error('Failed to load sensor data', error);
            });
    }

    render() {
        return html`
            <h3>🌦️ Weather Information</h3>

            ${this.apiWeather ? html`
                <p>🌡️ Current Temperature: ${this.apiWeather.temperature}°C</p>
                <p>💨 Wind Speed: ${this.apiWeather.windspeed} km/h</p>
            ` : html`<p>Loading current weather...</p>`}

            ${this.sensorTemp !== null ? html`
                <p>Outdoor Temperature: ${this.sensorTemp.toFixed(1)}°C</p>
            ` : html`<p>Loading local sensor data...</p>`}

            ${this.forecast ? html`
                <h4>🗓️ 7-Day Forecast</h4>
                <ul>
                  ${this.forecast.time.map((date, i) => html`
                    <li>${date}: ${this.forecast.temperature_2m_min[i]}°C ~ ${this.forecast.temperature_2m_max[i]}°C ${this.weatherCode(this.forecast.weathercode[i])}</li>
                  `)}
                </ul>
            ` : html`<p>Loading forecast data...</p>`}
        `;
    }
}

customElements.define('weather-widget', WeatherWidget);