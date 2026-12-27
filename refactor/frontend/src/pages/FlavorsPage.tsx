import { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FlavorCatalog from "../components/FlavorCatalog";
import OrderList from "../components/OrderList";
import { API_URL } from "../config";
import type { Flavor, CartItem, FlavorsResponse, CartResponse, ApiResponse} from "../types";

function FlavorsPage() {
    const [flavors, setFlavors] = useState<Flavor[]>([]);
    const [order, setOrder] = useState<CartItem[]>([]);
    const [statusMessage, setStatusMessage] = useState("");
    const userId = Number(localStorage.getItem("userId"));

    useEffect(() => {
        fetch(`${API_URL}/flavors`)
            .then(res => res.json())
            .then((data: FlavorsResponse) => {
                if (data.success) setFlavors(data.flavors);
            });

        fetch(`${API_URL}/cart?userId=${userId}`)
            .then(res => res.json())
            .then((data: CartResponse) => {
                if (data.success) setOrder(data.cart);
            });
    }, [userId]);

    const handleAdd = (flavor: Flavor) => {
        const alreadyInCart = order.find(item => item.flavorId === flavor.id);

        if (alreadyInCart) {
            fetch(`${API_URL}/cart`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, flavorId: flavor.id, quantity: alreadyInCart.quantity + 1 })
            })
            .then(res => res.json())
            .then((data: CartResponse) => { if (data.success) setOrder(data.cart); });
        } else {
            fetch(`${API_URL}/cart`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, flavorId: flavor.id })
            })
            .then(res => res.json())
            .then((data: CartResponse) => { if (data.success) setOrder(data.cart); });
        }
    };

    const handleRemove = (flavorId: number) => {
        fetch(`${API_URL}/cart`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, flavorId })
        })
        .then(res => res.json())
        .then((data: CartResponse) => { if (data.success) setOrder(data.cart); });
    };

    const handleQuantityChange = (flavorId: number, quantity: number) => {
        if (quantity < 1) return;
        fetch(`${API_URL}/cart`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId, flavorId, quantity })
        })
        .then(res => res.json())
        .then((data: CartResponse) => { if (data.success) setOrder(data.cart); });
    };

    const handlePlaceOrder = () => {
        fetch(`${API_URL}/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId })
        })
        .then(res => res.json())
        .then((data: ApiResponse) => {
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