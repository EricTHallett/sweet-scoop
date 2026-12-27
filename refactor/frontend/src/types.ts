export interface Flavor {
	id: number;
	name: string;
	price: number;
	description: string;
	duration: string;
	image: string;
}

export interface Review {
	customerName: string;
	flavorName: string;
	review: string;
	rating: number;
}

export interface CartItem {
	flavorId: number;
	name: string;
	price: number;
	quantity: number;
}

export interface Order {
	orderId: number;
	items: CartItem[];
	total: number;
	timestamp: string;
}

export interface ApiResponse {
	success: boolean;
	message: string;
}

export interface FlavorsResponse extends ApiResponse {
	flavors: Flavor[];
}

export interface ReviewsResponse extends ApiResponse {
	reviews: Review[];
}

export interface CartResponse extends ApiResponse {
	cart: CartItem[];
}

export interface OrdersResponse extends ApiResponse {
	orders: Order[];
}

export interface LoginResponse extends ApiResponse {
	userId: number;
	username: string;
    token: string;
}
