
const catalogue = document.getElementById("catalogue");
const message = document.getElementById("message");

// Formatage du prix
function formatPrice(price) {
    return new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR"
    }).format(price / 100);
}

// Récupération des produits
async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Catalogue indisponible.");
        }

        const products = await response.json();

        products.forEach(product => {
            const card = document.createElement("article");
            card.className = "product";

            card.innerHTML = `
                <div class="product-icon"></div>
                <h2></h2>
                <p></p>
                <div class="price"></div>
                <button>Acheter</button>
            `;

            card.querySelector(".product-icon").textContent =
                product.icon;

            card.querySelector("h2").textContent =
                product.name;

            card.querySelector("p").textContent =
                product.description;

            card.querySelector(".price").textContent =
                formatPrice(product.price);

            const button = card.querySelector("button");

            button.addEventListener("click", () => {
                checkout(product.id, button);
            });

            catalogue.appendChild(card);
        });

    } catch (error) {
        message.textContent = "Impossible de charger le catalogue.";
        console.error(error);
    }
}

// Création du paiement
async function checkout(productId, button) {

    button.disabled = true;
    button.textContent = "Redirection...";
    message.textContent = "";

    try {
        const response = await fetch("/api/create-checkout-session", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                productId: productId
            })
        });

        if (!response.ok) {
            throw new Error("Erreur de paiement.");
        }

        const data = await response.json();

        window.location.href = data.url;

    } catch (error) {
        console.error(error);

        message.textContent = "Une erreur est survenue.";

        button.disabled = false;
        button.textContent = "Acheter";
    }
}

// Chargement au démarrage
loadProducts();
