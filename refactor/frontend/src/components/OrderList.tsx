import OrderItem from "./OrderItem";
import type { CartItem } from "../types";

interface OrderListProps {
    order: CartItem[];
    onRemove: (flavorId: number) => void;
    onQuantityChange: (flavorId: number, quantity: number) => void;
    onPlaceOrder: () => void;
    statusMessage: string;
}

function OrderList({ order, onRemove, onQuantityChange, onPlaceOrder, statusMessage }: OrderListProps) {
    const total = order.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="order-list">
            <h2>Your Order</h2>
            {order.map(item => (
                <OrderItem
                    key={item.flavorId}
                    item={item}
                    onRemove={onRemove}
                    onQuantityChange={onQuantityChange}
                />
            ))}
            <h3>Total: ${total.toFixed(2)}</h3>
            <button onClick={onPlaceOrder}>Place Order</button>
            {statusMessage && <p>{statusMessage}</p>}
        </div>
    );
}

export default OrderList;