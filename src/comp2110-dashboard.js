import {LitElement, html, css} from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './components/widget-block.js';
import './components/widget-column.js';
import './components/ad-widget.js';
import './components/login-widget.js';
import './components/Temperature-Sensor-Widget.js';
import './components/Shopping-List-Widget.js';
import './components/weather-widget.js';
import './components/sensor-widget.js';

class Comp2110Dashboard extends LitElement {
  static properties = {
    header: { type: String },
  }

  static styles = css`
    :host {
      min-height: 100vh;   
      font-size: 14pt;
      color: #1a2b42;
      max-width: 960px;
      margin: 0 auto;
      text-align: center;
      background-color: lightgoldenrodyellow;
    }

    header {
      background-color: rgba(0, 0, 0, 0.5);
      color: white;
      display: flex; 
      justify-content: space-between; 
      align-items: center;
      padding: 10px 20px; 
      font-size: 10px;
      font-weight: bold;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      z-index: 3;
    }

    header h1 {
      margin: 0; 
      font-size: 18px; 
      text-align: left;
    }

    login-widget {
      margin-right: 100px; 
    }

    main {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 100px; 
    }

    .app-footer {
      font-size: calc(12px + 0.5vmin);
      align-items: center;
      color: white;
    }

    .app-footer a {
      margin-left: 5px;
    }
  `;

  constructor() {
    super();
    this.header = 'COMP2110 Home Automation';
  }

  render() {
    return html`
      <header>
        <h1>${this.header}</h1>
        <login-widget></login-widget>
      </header>

      <main>
        <widget-column header>
          
          <Shopping-List-Widget></Shopping-List-Widget>
        </widget-column>  
        <widget-column header>
        <temperature-widget></temperature-widget>
          
          <sensor-dashboard-widget></sensor-dashboard-widget>
        </widget-column>  
        <widget-column header>

          <ad-widget></ad-widget>
          <weather-widget></weather-widget>
        </widget-column>
      </main>

      <p class="app-footer">
        A product of the COMP2110 Web Development Collective &copy; 2025
      </p>
    `;
  }
}

customElements.define('comp2110-dashboard', Comp2110Dashboard);