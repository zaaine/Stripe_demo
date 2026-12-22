
import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { readFileSync } from "fs";

// Configuration
dotenv.config();

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL;

if (!process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
    throw new Error("Une clé Stripe de test est obligatoire.");
}

if (!BASE_URL) {
    throw new Error("La variable BASE_URL est obligatoire.");
}

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Chargement du catalogue
const products = JSON.parse(
    readFileSync(
        path.join(__dirname, "products.json"),
        "utf8"
    )
);

app.use(express.json());

// Distribution du frontend
app.use(express.static(
    path.join(__dirname, "../frontend")
));

// Health Check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "UP",
        service: "stripe-payment",
        environment: "test"
    });
});

// Récupération du catalogue
app.get("/api/products", (req, res) => {
    res.status(200).json(products);
});

// Création d'une session de paiement
app.post("/api/create-checkout-session", async (req, res) => {

    const { productId } = req.body ?? {};

    const product = products.find(
        item => item.id === productId
    );

    if (!product) {
        return res.status(404).json({
            error: "Produit introuvable."
        });
    }

    try {
        const session = await stripe.checkout.sessions.create({

            allowed_payment_method_types: ["card"],
            mode: "payment",

            line_items: [
                {
                    price_data: {
                        currency: "eur",
                        product_data: {
                            name: product.name,
                            description: product.description
                        },
                        unit_amount: product.price
                    },
                    quantity: 1
                }
            ],

            metadata: {
                product_id: product.id
            },

            success_url: `${BASE_URL}/success.html`,
            cancel_url: `${BASE_URL}/cancel.html`
        });

        console.log("Produit sélectionné :", product.name);
        console.log("Session Stripe créée :", session.id);

        res.status(200).json({
            url: session.url
        });

    } catch (error) {
        console.error("Erreur Stripe :", error.message);

        res.status(500).json({
            error: "Impossible de créer la session."
        });
    }
});

// Démarrage du serveur
app.listen(PORT, "127.0.0.1", () => {
    console.log(`Serveur disponible sur http://localhost:${PORT}`);
    console.log(`${products.length} produits disponibles`);
    console.log("Stripe : environnement de test");
});
