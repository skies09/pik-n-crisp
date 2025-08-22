import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartContext } from "../context/CartContext";
import { ShippingAddress, CartItem } from "../types";
import { ordersAPI } from "../utils/api";

const CheckoutPage: React.FC = () => {
	const navigate = useNavigate();
	const { cart, customBoxes, getTotalPrice, clearCart } = useCartContext();

	const [shippingAddress, setShippingAddress] = useState<
		Omit<ShippingAddress, "id">
	>({
		first_name: "",
		last_name: "",
		email: "",
		phone: "",
		address: "",
		city: "",
		postal_code: "",
		country: "United Kingdom",
	});

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleInputChange = (
		field: keyof Omit<ShippingAddress, "id">,
		value: string
	) => {
		setShippingAddress((prev) => ({
			...prev,
			[field]: value,
		}));
	};

	const validateForm = () => {
		// Basic validation
		const requiredFields: (keyof Omit<ShippingAddress, "id">)[] = [
			"first_name",
			"last_name",
			"email",
			"phone",
			"address",
			"city",
			"postal_code",
		];

		const missingFields = requiredFields.filter(
			(field) => !shippingAddress[field]
		);

		if (missingFields.length > 0) {
			setError(
				`Please fill in all required fields: ${missingFields.join(
					", "
				)}`
			);
			return false;
		}

		// Email validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(shippingAddress.email)) {
			setError("Please enter a valid email address");
			return false;
		}

		// Phone validation - more flexible to accept common formats
		const cleanPhone = shippingAddress.phone.replace(/[\s\-()]/g, "");
		const phoneRegex = /^(\+?44|0)?[1-9]\d{8,14}$/;
		if (!phoneRegex.test(cleanPhone)) {
			setError("Please enter a valid phone number");
			return false;
		}

		return true;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		// Check if there are any items in cart or custom boxes
		const hasCartItems =
			cart && (cart.items.length > 0 || cart.custom_boxes.length > 0);
		const hasCustomBoxes = customBoxes.length > 0;

		if (!hasCartItems && !hasCustomBoxes) {
			setError("Your cart is empty");
			return;
		}

		setLoading(true);
		setError(null);

		try {
			// Calculate total amount
			const totalAmount = getTotalPrice();

			// Format the order data according to the API specification
			const orderData = {
				shipping_address: shippingAddress.address,
				shipping_city: shippingAddress.city,
				shipping_postcode: shippingAddress.postal_code,
				shipping_country: shippingAddress.country,
				contact_email: shippingAddress.email,
				contact_phone: shippingAddress.phone,
				total_amount: totalAmount,
				items:
					cart?.items?.map((item) => ({
						product_id: item.product.id,
						quantity: item.quantity,
					})) || [],
				custom_boxes: customBoxes.map((box) => ({
					box_id: box.size.id,
					items: box.items.map((item) => ({
						product_id: item.product.id,
						quantity: item.quantity,
					})),
				})),
			};

			// Use guest order endpoint since we're not authenticated
			const order = await ordersAPI.createGuest(orderData);

			// Clear local cart state after successful order
			// Note: No need to clear server cart since it doesn't exist
			clearCart();

			// Navigate to success page
			navigate("/order-success", { state: { orderId: order.id } });
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to create order"
			);
			console.error("Error creating order:", err);
		} finally {
			setLoading(false);
		}
	};

	// Check if there are any items in cart or custom boxes
	const hasCartItems =
		cart && (cart.items.length > 0 || cart.custom_boxes.length > 0);
	const hasCustomBoxes = customBoxes.length > 0;
	const hasItems = hasCartItems || hasCustomBoxes;

	if (!hasItems) {
		return (
			<div className="container mx-auto px-6 py-8">
				<div className="text-center py-12">
					<h1 className="text-3xl font-bold mb-4 text-gray-800">
						Your Cart is Empty
					</h1>
					<p className="text-gray-600 mb-8">
						You need to add items to your cart before checkout.
					</p>
					<button
						onClick={() => navigate("/products")}
						className="btn btn-primary"
					>
						Browse Products
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="container mx-auto px-6 py-8">
			<h1 className="page-title">Checkout</h1>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
				{/* Shipping Information Form */}
				<div className="lg:col-span-1">
					<div className="bg-white rounded-lg shadow-md p-6">
						<h2 className="text-2xl font-bold mb-6 text-gray-800">
							Shipping Information
						</h2>

						{error && (
							<div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
								{error}
							</div>
						)}

						<form onSubmit={handleSubmit} className="space-y-6">
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<label
										htmlFor="first_name"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										First Name *
									</label>
									<input
										type="text"
										id="first_name"
										value={shippingAddress.first_name}
										onChange={(e) =>
											handleInputChange(
												"first_name",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										required
									/>
								</div>

								<div>
									<label
										htmlFor="last_name"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										Last Name *
									</label>
									<input
										type="text"
										id="last_name"
										value={shippingAddress.last_name}
										onChange={(e) =>
											handleInputChange(
												"last_name",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										required
									/>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div>
									<label
										htmlFor="email"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										Email Address *
									</label>
									<input
										type="email"
										id="email"
										value={shippingAddress.email}
										onChange={(e) =>
											handleInputChange(
												"email",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										required
									/>
								</div>

								<div>
									<label
										htmlFor="phone"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										Phone Number *
									</label>
									<input
										type="tel"
										id="phone"
										value={shippingAddress.phone}
										onChange={(e) =>
											handleInputChange(
												"phone",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										placeholder="e.g., 07123456789 or +447123456789"
										required
									/>
								</div>
							</div>

							<div>
								<label
									htmlFor="address"
									className="block text-sm font-medium text-gray-700 mb-2"
								>
									Address *
								</label>
								<input
									type="text"
									id="address"
									value={shippingAddress.address}
									onChange={(e) =>
										handleInputChange(
											"address",
											e.target.value
										)
									}
									className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
									placeholder="Street address, apartment, suite, etc."
									required
								/>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
								<div>
									<label
										htmlFor="city"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										City *
									</label>
									<input
										type="text"
										id="city"
										value={shippingAddress.city}
										onChange={(e) =>
											handleInputChange(
												"city",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										required
									/>
								</div>

								<div>
									<label
										htmlFor="postal_code"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										Postal Code *
									</label>
									<input
										type="text"
										id="postal_code"
										value={shippingAddress.postal_code}
										onChange={(e) =>
											handleInputChange(
												"postal_code",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
										required
									/>
								</div>

								<div>
									<label
										htmlFor="country"
										className="block text-sm font-medium text-gray-700 mb-2"
									>
										Country
									</label>
									<select
										id="country"
										value={shippingAddress.country}
										onChange={(e) =>
											handleInputChange(
												"country",
												e.target.value
											)
										}
										className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-500 focus:outline-none transition-colors"
									>
										<option value="United Kingdom">
											United Kingdom
										</option>
										<option value="United States">
											United States
										</option>
										<option value="Canada">Canada</option>
										<option value="Australia">
											Australia
										</option>
										<option value="Germany">Germany</option>
										<option value="France">France</option>
										<option value="Spain">Spain</option>
										<option value="Italy">Italy</option>
									</select>
								</div>
							</div>

							<button
								type="submit"
								disabled={loading}
								className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
							>
								{loading
									? "Processing..."
									: `Place Order - £${getTotalPrice().toFixed(
											2
									  )}`}
							</button>
						</form>
					</div>
				</div>

				{/* Order Summary */}
				<div className="lg:col-span-1">
					<div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
						<h2 className="text-2xl font-bold mb-6 text-gray-800">
							Order Summary
						</h2>

						<div className="space-y-4 mb-6">
							{/* Individual Items */}
							{cart?.items && cart.items.length > 0 && (
								<div>
									<h3 className="font-semibold text-gray-800 mb-2">
										Individual Items:
									</h3>
									{cart.items.map((item: CartItem) => (
										<div
											key={item.id}
											className="flex justify-between items-start"
										>
											<div className="flex-1 mr-4">
												<span className="font-semibold text-gray-800">
													{item.product.name}
												</span>
												<span className="text-gray-600 text-sm block">
													Qty: {item.quantity}
												</span>
											</div>
											<span className="font-semibold text-gray-800">
												£{item.price.toFixed(2)}
											</span>
										</div>
									))}
								</div>
							)}

							{/* Custom Boxes */}
							{customBoxes && customBoxes.length > 0 && (
								<div>
									<h3 className="font-semibold text-gray-800 mb-2">
										Custom Boxes:
									</h3>
									{customBoxes.map((box) => (
										<div key={box.id} className="mb-3">
											<div className="flex justify-between items-start">
												<div className="flex-1 mr-4">
													<span className="font-semibold text-gray-800">
														{box.size?.name ||
															`Custom Box ${box.id}`}
													</span>
													<span className="text-gray-600 text-sm block">
														{box.size
															?.description ||
															`${
																box.size
																	?.capacity ||
																"Custom"
															} bag crisp box`}
													</span>
												</div>
												<span className="font-semibold text-gray-800">
													£
													{(
														box.total_price || 0
													).toFixed(2)}
												</span>
											</div>
										</div>
									))}
								</div>
							)}

							<hr className="border-gray-300" />

							<div className="flex justify-between items-center text-xl font-bold">
								<span>Total:</span>
								<span className="text-primary-600">
									£{getTotalPrice().toFixed(2)}
								</span>
							</div>
						</div>

						<div className="bg-gray-50 p-4 rounded-lg">
							<h3 className="font-semibold text-gray-800 mb-2">
								Shipping Information:
							</h3>
							<p className="text-sm text-gray-600">
								{shippingAddress.first_name}{" "}
								{shippingAddress.last_name}
								<br />
								{shippingAddress.address}
								<br />
								{shippingAddress.city},{" "}
								{shippingAddress.postal_code}
								<br />
								{shippingAddress.country}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default CheckoutPage;
