import { LitElement, html, css } from 'https://cdn.jsdelivr.net/gh/lit/dist@2/core/lit-core.min.js';
import './login-widget.js';
import { token } from './login-widget.js';

class ShoppingListWidget extends LitElement {
    static properties = {
        shoppingList: { type:  Array },
        newItem: { type: String },
        listId: { type: String },
    };

    static BASE_URL = "https://comp2110-portal.stevecassidy.net/lists/1980";

    static styles = css`
        :host {
            display: block;
            width: 230px;
            height: 760px;
            background-color: rgba(0, 0, 0, 0.5);
            color: white;
            padding: 10px;
            margin-top: -135px;
            margin-bottom: 100px;
            border-radius: 8px;  
        }  
                 
       
        ul {
            list-style-type: none;
            padding: 0;
            margin: 0;
        }

        li {
            font-size: 16px;
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 8px;
        }

        li label {
            flex: 1;
            text-align: left;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
            
        input [type="checkbox"] {
            flex-shrink: 0;
        }
    `;

    constructor() {
        super();
        this.shoppingList = [];
        this.newItem = "";
        this.listId = 1980;
        this.fetchShoppingList();
    }

    connectedCallback() {
        super.connectedCallback();
        this.fetchShoppingList();
    }
    
    
        fetchShoppingList() {
            console.log("Loading Shopping List...");
    
            fetch(ShoppingListWidget.BASE_URL, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
            })  
            .then(response => {
                console.log("Response Status:", response.status);
                return response.json();
            })
            .then(data => {
                console.log("Shopping List Data:", data);
                this.shoppingList = data.contents || [];
                this.requestUpdate();
            })
            .catch(error => console.error("Error Loading Shopping List:", error));
        }


    addItem() {
        if (!this.listId || this.newItem.trim() === "") return;

        console.log("Adding Item:", this.newItem);

        fetch(`https://comp2110-portal.stevecassidy.net/lists/${this.listId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,                    
            },
            body: JSON.stringify({ content: this.newItem.trim() }),
            })
            .then(() => {
                this.newItem = "";
                this.fetchShoppingList();
            })
            .catch(error => console.error("Error Adding Item:", error));
        }

    removeItem(contentId) {
        if (!this.listId) return;

        console.log("Removing item with ID:", contentId);
        
        fetch(`${ShoppingListWidget.BASE_URL}/${contentId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            })
            .then(() => this.fetchShoppingList())
            .catch(error => console.error("Error Removing Item:", error));
        }

    render() {
        return html`
        <h3>Shopping List</h3>
        <div>
            <input type="text" .value="${this.newItem}" @input="${e => this.newItem = e.target.value}" placeholder="New item">
            <button @click="${this.addItem}">Add</button>
        </div>

        <ul>
            ${this.shoppingList.length > 0
                ? this.shoppingList.map(
                    (item) => html`
                    <li style="display: flex; align-items: center; justify-content: space-between;">
                        <div style="display: flex; align-items: center;">
                            <input type = "checkbox">
                            <label style="margin-left: 8px;">${item.content}</label>
                        </div>
                        <button @click="${() => this.removeItem(item.id)}" style="background: none; border: none; color: red; font-size: 15px;">❌</button>
                    </li>
                `
            )
            : html`<li>No items in the list</li>`}
        </ul>

        `;
    }
}

customElements.define('shopping-list-widget', ShoppingListWidget);
