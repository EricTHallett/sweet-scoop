import { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FlavorCatalog from "../components/FlavorCatalog";
import OrderList from "../components/OrderList";
import { apiFetch } from "../api";
import type { Flavor, CartItem, FlavorsResponse, CartResponse, ApiResponse } from "../types";

function FlavorsPage() {
    const [flavors, setFlavors] = useState<Flavor[]>([]);
    const [order, setOrder] = useState<CartItem[]>([]);
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        apiFetch<FlavorsResponse>("/flavors")
            .then(data => {
                if (data.success) setFlavors(data.flavors);
            });

        apiFetch<CartResponse>("/cart")
            .then(data => {
                if (data.success) setOrder(data.cart);
            });
    }, []);

    const handleAdd = (flavor: Flavor) => {
        const alreadyInCart = order.find(item => item.flavorId === flavor.id);

        if (alreadyInCart) {
            apiFetch<CartResponse>("/cart", {
                method: "PUT",
                body: JSON.stringify({ flavorId: flavor.id, quantity: alreadyInCart.quantity + 1 })
            })
            .then(data => { if (data.success) setOrder(data.cart); });
        } else {
            apiFetch<CartResponse>("/cart", {
                method: "POST",
                body: JSON.stringify({ flavorId: flavor.id })
            })
            .then(data => { if (data.success) setOrder(data.cart); });
        }
    };

    const handleRemove = (flavorId: number) => {
        apiFetch<CartResponse>("/cart", {
            method: "DELETE",
            body: JSON.stringify({ flavorId })
        })
        .then(data => { if (data.success) setOrder(data.cart); });
    };

    const handleQuantityChange = (flavorId: number, quantity: number) => {
        if (quantity < 1) return;
        apiFetch<CartResponse>("/cart", {
            method: "PUT",
            body: JSON.stringify({ flavorId, quantity })
        })
        .then(data => { if (data.success) setOrder(data.cart); });
    };

    const handlePlaceOrder = () => {
        apiFetch<ApiResponse>("/orders", { method: "POST" })
        .then(data => {
            if (data.success) {
                setOrder([]);
                setStatusMessage("Order placed successfully!");
            } else {
                setStatusMessage(data.message);
            }
        })
        .catch(() => setStatusMessage("Server error. Please try again."));
    };

    return (
        <div className="flavors-grid">
            <Header />
            <div className="content">
                <FlavorCatalog flavors={flavors} onAdd={handleAdd} />
                <OrderList
                    order={order}
                    onRemove={handleRemove}
                    onQuantityChange={handleQuantityChange}
                    onPlaceOrder={handlePlaceOrder}
                    statusMessage={statusMessage}
                />
            </div>
            <Footer />
        </div>
    );
}

export default FlavorsPage;